// Persistent IndexedDB audio cache for Gemini TTS clips so favorite lines
// replay instantly offline with zero extra API calls across reloads!

export interface CachedPcmAudio {
  samples: Float32Array;
  sampleRate: number;
}

export interface CacheEntryMeta {
  key: string;
  bytes: number;
  updatedAt: number;
}

export interface VoiceCacheStats {
  count: number;
  bytes: number;
  maxEntries: number;
  maxBytes: number;
}

export interface VoiceAudioStore {
  isAvailable?(): boolean;
  get(key: string): Promise<CachedPcmAudio | null>;
  set(key: string, audio: CachedPcmAudio): Promise<void>;
  clear?(): Promise<void>;
  stats?(): Promise<VoiceCacheStats>;
}

const DB_NAME = "homemade_robot_voice_cache_v1";
const DB_VERSION = 1;
const STORE_NAME = "clips";

export const DEFAULT_MAX_CACHE_ENTRIES = 60;
export const DEFAULT_MAX_CACHE_BYTES = 8 * 1024 * 1024;
export const MAX_SINGLE_CLIP_BYTES = 1 * 1024 * 1024;

interface StoredVoiceClip {
  key: string;
  pcm: ArrayBuffer;
  bytes?: number;
  sampleRate: number;
  updatedAt: number;
}

export function encodeFloat32ToPcm16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    out[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
  }
  return out;
}

export function decodeInt16ToFloat32(pcm: Int16Array): Float32Array {
  const out = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) {
    out[i] = pcm[i] / 32768;
  }
  return out;
}

export function selectKeysToEvict(
  entries: readonly CacheEntryMeta[],
  maxEntries: number,
  maxBytes: number
): string[] {
  const sorted = [...entries].sort((a, b) => a.updatedAt - b.updatedAt);
  let count = sorted.length;
  let totalBytes = 0;
  for (const entry of sorted) {
    totalBytes += Math.max(0, entry.bytes);
  }

  const evict: string[] = [];
  for (const entry of sorted) {
    if (count <= maxEntries && totalBytes <= maxBytes) break;
    evict.push(entry.key);
    count -= 1;
    totalBytes -= Math.max(0, entry.bytes);
  }
  return evict;
}

export class PersistentVoiceCache implements VoiceAudioStore {
  private maxEntries: number;
  private maxBytes: number;
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  constructor(maxEntries = DEFAULT_MAX_CACHE_ENTRIES, maxBytes = DEFAULT_MAX_CACHE_BYTES) {
    this.maxEntries = Math.max(1, maxEntries);
    this.maxBytes = Math.max(1, maxBytes);
  }

  isAvailable(): boolean {
    return typeof indexedDB !== "undefined";
  }

  private _openDb(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === "undefined") {
      return Promise.resolve(null);
    }

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: "key" });
            store.createIndex("updatedAt", "updatedAt", { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  async get(key: string): Promise<CachedPcmAudio | null> {
    try {
      const db = await this._openDb();
      if (!db) return null;

      return await new Promise<CachedPcmAudio | null>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, "readwrite");
          const store = tx.objectStore(STORE_NAME);
          const req = store.get(key);
          req.onsuccess = () => {
            const record = req.result as StoredVoiceClip | undefined;
            if (!record || !(record.pcm instanceof ArrayBuffer) || !record.sampleRate) {
              resolve(null);
              return;
            }
            record.updatedAt = Date.now();
            if (typeof record.bytes !== "number") {
              record.bytes = record.pcm.byteLength;
            }
            try {
              store.put(record);
            } catch {
              // Ignore LRU timestamp refresh failures.
            }
            const pcm16 = new Int16Array(record.pcm);
            resolve({
              samples: decodeInt16ToFloat32(pcm16),
              sampleRate: record.sampleRate,
            });
          };
          req.onerror = () => resolve(null);
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    } catch {
      return null;
    }
  }

  async set(key: string, audio: CachedPcmAudio): Promise<void> {
    try {
      const pcm16 = encodeFloat32ToPcm16(audio.samples);
      const pcmBuffer = pcm16.buffer.slice(
        pcm16.byteOffset,
        pcm16.byteOffset + pcm16.byteLength
      ) as ArrayBuffer;
      const bytes = pcmBuffer.byteLength;
      if (bytes > Math.min(this.maxBytes, MAX_SINGLE_CLIP_BYTES)) {
        return;
      }

      const db = await this._openDb();
      if (!db) return;

      const record: StoredVoiceClip = {
        key,
        pcm: pcmBuffer,
        bytes,
        sampleRate: audio.sampleRate,
        updatedAt: Date.now(),
      };

      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, "readwrite");
          const store = tx.objectStore(STORE_NAME);
          store.put(record);

          const metas: CacheEntryMeta[] = [];
          const cursorReq = store.indexNames.contains("updatedAt")
            ? store.index("updatedAt").openCursor(null, "next")
            : store.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor) {
              const val = cursor.value as StoredVoiceClip;
              const entryBytes =
                typeof val.bytes === "number"
                  ? val.bytes
                  : val.pcm instanceof ArrayBuffer
                    ? val.pcm.byteLength
                    : 0;
              metas.push({
                key: val.key,
                bytes: entryBytes,
                updatedAt: typeof val.updatedAt === "number" ? val.updatedAt : 0,
              });
              cursor.continue();
              return;
            }
            const toEvict = selectKeysToEvict(metas, this.maxEntries, this.maxBytes);
            for (const evictKey of toEvict) {
              store.delete(evictKey);
            }
          };

          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Ignore storage errors (private browsing, quota exceeded, etc.).
    }
  }

  async stats(): Promise<VoiceCacheStats> {
    const empty: VoiceCacheStats = {
      count: 0,
      bytes: 0,
      maxEntries: this.maxEntries,
      maxBytes: this.maxBytes,
    };
    try {
      const db = await this._openDb();
      if (!db) return empty;

      return await new Promise<VoiceCacheStats>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          const store = tx.objectStore(STORE_NAME);
          let count = 0;
          let bytes = 0;
          const cursorReq = store.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor) {
              const val = cursor.value as StoredVoiceClip;
              count += 1;
              bytes +=
                typeof val.bytes === "number"
                  ? val.bytes
                  : val.pcm instanceof ArrayBuffer
                    ? val.pcm.byteLength
                    : 0;
              cursor.continue();
              return;
            }
            resolve({
              count,
              bytes,
              maxEntries: this.maxEntries,
              maxBytes: this.maxBytes,
            });
          };
          cursorReq.onerror = () => resolve(empty);
          tx.onerror = () => resolve(empty);
          tx.onabort = () => resolve(empty);
        } catch {
          resolve(empty);
        }
      });
    } catch {
      return empty;
    }
  }

  async clear(): Promise<void> {
    try {
      const db = await this._openDb();
      if (!db) return;

      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    } catch {
      // Ignore storage errors.
    }
  }
}
