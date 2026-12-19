// Understands spoken or typed orders in BOTH English and Brazilian Portuguese!

import type { Expression, FaceStyle, RobotCommand } from "../types.ts";
import { VOICE_PRESET_NAMES } from "./i18n.ts";

const FACE_STYLE_ALIASES: Record<FaceStyle, readonly string[]> = {
  cozmo: ["cozmo", "glow", "brilho"],
  anime: ["anime", "whiskers", "bigode"],
  pixel: ["pixel", "arcade", "led", "retro"],
  visor: ["visor", "cyber", "eve"],
  cartoon: ["cartoon", "desenho"],
  mech: ["mech", "mecha", "mech ninja"],
  classic: ["classic", "classico", "original"],
};

const FACE_ALIASES: Record<Exclude<Expression, "talking">, readonly string[]> = {
  happy: ["happy", "smile", "feliz", "alegre", "sorriso", "sorria", "contente"],
  sad: ["sad", "triste", "chorando"],
  surprised: ["surprised", "shocked", "surpreso", "surpresa", "espantado", "espantada"],
  sleepy: ["sleepy", "tired", "sono", "dormindo", "soninho", "cansado", "cansada"],
  love: ["love", "hearts", "amor", "apaixonado", "apaixonada", "coracao"],
  thinking: ["thinking", "think", "pensando", "pensativo", "duvida"],
  excited: ["excited", "yay", "animado", "animada", "empolgado", "empolgada"],
  annoyed: ["annoyed", "grumpy", "irritado", "irritada", "chateado", "chateada"],
  angry: ["angry", "mad", "furious", "rage", "bravo", "brava", "furioso", "furiosa", "raiva"],
  wink: ["wink", "winking", "piscadinha", "pisca", "piscando"],
  laugh: ["laugh", "laughing", "lol", "giggle", "rindo", "risada", "gargalhada"],
  dizzy: ["dizzy", "spiral", "tonto", "tonta", "tontura", "zonzo", "zonza"],
  cool: ["cool", "sunglasses", "shades", "swag", "descolado", "descolada", "oculos", "estiloso", "maneiro"],
  starry: ["starry", "stars", "amazed", "estrelas", "estrela", "maravilhado", "maravilhada"],
  silly: ["silly", "goofy", "derpy", "crazy", "maluco", "maluca", "bobo", "boba", "doido", "careta"],
  shy: ["shy", "blush", "embarrassed", "timido", "timida", "vergonha", "envergonhado", "envergonhada"],
  scared: ["scared", "afraid", "spooked", "terrified", "medo", "assustado", "assustada", "apavorado", "susto"],
  skeptical: ["skeptical", "sceptical", "suspicious", "sus", "desconfiado", "desconfiada", "suspeito"],
  dead: ["dead", "knockout", "ko", "game over", "fainted", "desmaiado", "nocaute", "sem bateria"],
  money: ["money", "rich", "cash", "dinheiro", "rico", "rica"],
  neutral: ["neutral", "calm", "normal", "neutro", "neutra", "calmo", "calma"],
  ninja: ["ninja", "shinobi"],
  laser: ["laser", "laser eyes", "raio laser", "raios", "superpower"],
  glitch: ["glitch", "bug", "bugado", "bugada", "erro", "travou"],
  loading: ["loading", "buffering", "carregando", "espera"],
  battery_low: ["low battery", "battery", "bateria fraca", "sem pilha", "acabando bateria"],
  music: ["music", "vibing", "jamming", "musica", "som", "curtindo"],
  party: ["party", "celebrate", "confetti", "festa", "comemorar", "confete"],
  puppy: ["puppy", "puppy eyes", "please", "cute", "cachorrinho", "pidao", "fofinho"],
  mind_blown: ["mind blown", "mindblown", "boom", "mente explodida", "explodiu"],
  nerd: ["nerd", "smart", "genius", "glasses", "inteligente", "genio"],
  pirate: ["pirate", "arr", "pirata"],
  alien: ["alien", "ufo", "et", "alienigena"],
  fire: ["fire", "on fire", "flame", "fogo", "pegando fogo", "chamas"],
  cat: ["cat", "kitty", "meow", "gato", "gatinho", "miau"],
  radar: ["radar", "scan", "scanning", "scanner", "escanear"],
  frozen: ["frozen", "freezing", "cold", "icy", "congelando", "frio", "gelo", "congelado"],
  ghost: ["ghost", "spooky", "boo", "fantasma", "assombrado"],
  king: ["king", "crown", "royal", "boss", "rei", "coroa", "chefe"],
  superhero: ["superhero", "hero", "mask", "heroi", "super heroi", "mascara"],
  hypnotized: ["hypnotized", "hypno", "trance", "hipnotizado", "hipnose"],
  crying: ["crying", "cry", "waterfall cry", "waterfall", "bawling", "chorando muito", "chorao", "lagrimas", "cachoeira"],
  vampire: ["vampire", "fangs", "dracula", "vampiro", "presas"],
  devil: ["devil", "mischievous", "sneaky", "prank", "travesso", "diabinho", "sapeca"],
  angel: ["angel", "halo", "innocent", "anjo", "anjinho", "inocente"],
  gamer: ["gamer", "gaming", "headset", "pro", "jogador"],
  hungry: ["hungry", "ramen", "food", "yummy", "fome", "com fome", "lamen", "comida"],
  detective: ["detective", "sherlock", "mystery", "clues", "detetive", "lupa", "misterio"],
  lightning: ["supercharged", "lightning", "electric", "turbo", "overcharge", "eletrico", "relampago", "trovao"],
  astronaut: ["astronaut", "space", "helmet", "astronauta", "espaco"],
  wizard: ["wizard", "magic", "mage", "mago", "magico", "magia"],
  dino: ["dino", "dinosaur", "trex", "t rex", "dinossauro"],
  cowboy: ["cowboy", "yeehaw", "sheriff", "cauboi", "vaqueiro", "xerife"],
  knight: ["knight", "armor", "sword", "cavaleiro", "armadura", "espada"],
  charging: ["charging", "full battery", "recharge", "power up", "carregar", "recarregando", "bateria cheia"],
  rainbow: ["rainbow", "arco iris", "arcoiris"],
  tornado: ["tornado", "hurricane", "twister", "furacao", "ciclone"],
  dragon: ["dragon", "dragao"],
  chef: ["chef", "cook", "cooking", "cozinheiro", "cozinhando"],
  clown: ["clown", "circus", "palhaco", "circo"],
  zombie: ["zombie", "undead", "zumbi"],
  soccer: ["soccer", "football", "goal", "futebol", "gol", "bola"],
  rocket: ["rocket", "blast off", "spaceship", "foguete", "decolar", "nave"],
  karate: ["karate", "sensei", "kung fu", "martial arts", "mestre"],
  shark: ["shark", "jaws", "tubarao"],
  unicorn: ["unicorn", "unicornio"],
  dog: ["dog", "doggy", "woof", "bark", "cachorro", "auau"],
  panda: ["panda"],
  frog: ["frog", "ribbit", "sapo", "perereca"],
  bee: ["bee", "buzz", "abelha", "zumbido"],
  octopus: ["octopus", "squid", "polvo", "lula"],
  cyberpunk: ["cyborg", "cyberpunk", "terminator", "target", "ciborgue", "mira"],
  matrix: ["hacker", "matrix", "code", "codigo", "programador"],
  volcano: ["volcano", "lava", "magma", "vulcao"],
  disco: ["disco", "discoteca", "balada", "glitter"],
  snowman: ["snowman", "frosty", "boneco de neve", "neve"],
  pumpkin: ["pumpkin", "halloween", "abobora"],
  samurai: ["samurai", "shogun", "katana"],
  mermaid: ["mermaid", "ocean", "sea", "sereia", "oceano", "mar"],
  fox: ["fox", "kurama", "raposa"],
  owl: ["owl", "hoot", "coruja"],
  bunny: ["bunny", "rabbit", "coelho", "coelhinho"],
  lion: ["lion", "roar", "leao", "rugido"],
  penguin: ["penguin", "pinguim"],
  butterfly: ["butterfly", "borboleta"],
  spider: ["spider", "spidey", "aranha"],
  mummy: ["mummy", "mumia"],
  pharaoh: ["pharaoh", "egypt", "farao", "egito"],
  viking: ["viking", "vikings"],
  dj: ["dj", "remix", "beats", "batida"],
  scientist: ["scientist", "mad scientist", "science", "lab", "cientista", "ciencia", "laboratorio"],
  basketball: ["basketball", "hoops", "dunk", "basquete", "cesta"],
  skateboard: ["skateboard", "skater", "skate", "skatista"],
  birthday: ["birthday", "cake", "aniversario", "bolo", "parabens"],
  pizza: ["pizza"],
  ice_cream: ["ice cream", "icecream", "gelato", "sorvete"],
  galaxy: ["galaxy", "cosmos", "nebula", "galaxia", "universo"],
  black_hole: ["black hole", "blackhole", "vortex", "buraco negro"],
  trophy: ["trophy", "champion", "winner", "100", "trofeu", "campeao", "vencedor"],
};

const VOICE_ALIASES: Record<string, readonly string[]> = {
  normal: ["normal", "padrao", "comum", "default"],
  gumball: ["gumball", "gambol", "watterson", "gato azul", "blue cat"],
  richard: ["richard", "richerd", "ricardo", "gumball dad", "pai do gumball", "coelho rosa"],
  robot: ["robot", "robo", "robotico", "robotica"],
  chipmunk: ["chipmunk", "squeaky", "esquilo", "fininha", "aguda"],
  giant: ["giant", "monster", "deep", "gigante", "monstro", "grossa"],
  whisper: ["whisper", "quiet", "sussurro", "baixinho", "cochicho"],
  ninja: ["ninja", "shinobi"],
  alien: ["alien", "et", "alienigena", "ufo", "espacial"],
  pirate: ["pirate", "pirata", "capitao"],
  baby: ["baby", "bebe", "nenem", "tiny"],
  dino: ["dino", "dinosaur", "dinossauro", "trex", "t rex"],
  turbo: ["turbo", "fast", "speed", "hyper", "rapido", "rapida", "veloz"],
  sloth: ["sloth", "slow", "slowmo", "preguica", "lento", "lenta", "devagar"],
  ghost: ["ghost", "spooky", "fantasma", "assombrado"],
  hero: ["hero", "superhero", "heroi", "super heroi"],
  helium: ["helium", "balloon", "helio", "balao"],
  sleepy: ["sleepy", "tired", "sono", "soninho", "cansado"],
  kitty: ["kitty", "cat", "meow", "gatinho", "gato", "miau"],
  wizard: ["wizard", "magic", "mage", "mago", "bruxo", "feiticeiro"],
  gamer: ["gamer", "pro", "jogador", "stream", "streamer"],
  king: ["king", "royal", "rei", "real", "coroa"],
};

export function normalizeText(text: string): string {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parses a spoken timer duration (e.g. "5 minutes", "1m 30s", "2 minutos e 10 segundos"). */
export function parseTimerDurationMs(low: string): number | null {
  if (/\b(half a minute|meio minuto)\b/.test(low)) {
    return 30_000;
  }

  let totalSec = 0;
  let matched = false;

  const unitRe =
    /\b(\d+|a|an|one|um|uma)\s*(hours?|hrs?|h|horas?|minutes?|mins?|m|minutos?|seconds?|secs?|segs?|s|segundos?)\b/g;
  for (const match of low.matchAll(unitRe)) {
    const rawNum = match[1];
    const unit = match[2];
    const value =
      rawNum === "a" || rawNum === "an" || rawNum === "one" || rawNum === "um" || rawNum === "uma"
        ? 1
        : Number(rawNum);
    if (!Number.isFinite(value) || value <= 0) continue;

    if (unit.startsWith("h")) {
      totalSec += value * 3600;
      matched = true;
    } else if (unit.startsWith("m")) {
      totalSec += value * 60;
      matched = true;
    } else if (unit.startsWith("s")) {
      totalSec += value;
      matched = true;
    }
  }

  if (!matched || totalSec <= 0) return null;
  return totalSec * 1000;
}

const WEATHER_CITY_TRAILING_RE =
  /\b(today|tomorrow|now|right now|tonight|please|hoje|amanha|amanhã|agora|por favor)\b/gi;

function extractWeatherCity(rawText: string): string {
  // Look for "in <City>" / "for <City>" (EN) or "em/na/no/de <Cidade>" (PT-BR)
  const cleaned = String(rawText || "")
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const match = /\b(?:in|for|em|na|no)\s+([a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s'-]{1,40})$/i.exec(cleaned);
  if (!match) return "";
  const candidate = match[1]
    .replace(WEATHER_CITY_TRAILING_RE, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Ignore generic words or time-of-day phrases that aren't city names
  const norm = normalizeText(candidate);
  if (
    !norm ||
    /^(the|my|a|o|esta|essa|area|city|town|cidade|regiao|morning|afternoon|evening|night|the morning|the afternoon|the evening|manha|tarde|noite|de manha|a tarde|a noite)$/.test(
      norm
    )
  ) {
    return "";
  }
  return candidate;
}

export function parseCommand(
  text: string,
  voicePresets: readonly string[] = VOICE_PRESET_NAMES
): RobotCommand | null {
  const low = normalizeText(text);
  if (!low) return null;

  // Language switch (EN <-> PT-BR)
  if (
    /\b(portuguese|portugues|fala portugues|falar portugues|modo portugues|em portugues)\b/.test(low)
  ) {
    return { action: "lang", arg: "pt" };
  }
  if (
    /\b(speak english|in english|fala ingles|falar ingles|modo ingles|em ingles)\b/.test(low) ||
    low === "english" ||
    low === "ingles"
  ) {
    return { action: "lang", arg: "en" };
  }

  // Help
  if (
    /^(help|ajuda|comandos|commands)$/.test(low) ||
    low.includes("what can you do") ||
    low.includes("o que voce faz") ||
    low.includes("o que voce sabe fazer")
  ) {
    return { action: "help", arg: "" };
  }

  // Identity / face recognition check
  if (
    low.includes("who am i") ||
    low.includes("do you know me") ||
    low.includes("quem sou eu") ||
    low.includes("voce me conhece") ||
    low.includes("qual meu nome")
  ) {
    return { action: "who_am_i", arg: "" };
  }

  // Table-edge / cliff safety simulation test
  if (
    low.includes("table edge") ||
    low.includes("test cliff") ||
    low.includes("beira da mesa") ||
    low.includes("borda da mesa") ||
    low.includes("testar queda") ||
    low === "cliff" ||
    low === "edge"
  ) {
    return { action: "sim_cliff", arg: "" };
  }

  // Front wall / bump prevention simulation test
  if (
    low.includes("test wall") ||
    low.includes("wall bump") ||
    low.includes("test bump") ||
    low.includes("bump test") ||
    low.includes("testar parede") ||
    low.includes("teste de parede") ||
    low.includes("testar obstaculo") ||
    low === "wall" ||
    low === "obstacle" ||
    low === "parede" ||
    low === "obstaculo"
  ) {
    return { action: "sim_bump", arg: "" };
  }

  // Stop immediately
  if (/^(stop|freeze|halt|brake|para|pare|parar|freia|chega)$/.test(low)) {
    return { action: "stop", arg: "" };
  }

  // Personal assistant: timers (cancel / status / set)
  if (
    /\b(cancel|stop|clear|delete|remove|cancela|cancelar|para|parar|apaga|apagar)\b/.test(low) &&
    /\b(timer|alarm|countdown|cronometro|temporizador|despertador)\b/.test(low)
  ) {
    return { action: "timer_cancel", arg: "" };
  }
  if (
    /\b(how much time|time left|timer status|check timer|quanto tempo falta|quanto falta no timer|como esta o timer)\b/.test(
      low
    )
  ) {
    return { action: "timer_status", arg: "" };
  }
  if (
    /\b(timer|countdown|alarm|temporizador|cronometro|despertador|remind me in|me avisa em|me lembra em)\b/.test(
      low
    )
  ) {
    const durationMs = parseTimerDurationMs(low);
    if (durationMs !== null) {
      return { action: "timer_set", arg: { durationMs } };
    }
  }

  // Personal assistant: current time
  if (
    /\b(what time is it|what s the time|whats the time|tell me the time|current time|got the time|have the time|time please|time now|que horas sao|que hora e|que horas e|me diz as horas|qual e a hora|qual a hora|que horas tem|horas por favor)\b/.test(
      low
    ) ||
    /^(time|horas)$/.test(low)
  ) {
    return { action: "time", arg: "" };
  }

  // Personal assistant: today's date & day of week
  if (
    /\b(what day is it|what day is today|what s the date|whats the date|what date is it|today s date|todays date|what day of the week|what month is it|what year is it|que dia e hoje|qual e a data|qual a data|que dia da semana|em que mes estamos|em que ano estamos|data de hoje)\b/.test(
      low
    )
  ) {
    return { action: "date", arg: "" };
  }

  // Personal assistant: live weather (current or tomorrow, optional city)
  if (
    /\b(weather|forecast|temperature outside|is it raining|will it rain|going to rain|how hot is it|how cold is it|previsao do tempo|como esta o tempo|qual o tempo|qual e o tempo|vai chover|esta chovendo|ta chovendo|qual a temperatura|temperatura hoje|temperatura amanha|tempo hoje|tempo amanha|tempo em|tempo na|tempo no|clima)\b/.test(
      low
    )
  ) {
    const forecast: "now" | "tomorrow" = /\b(tomorrow|amanha)\b/.test(low) ? "tomorrow" : "now";
    const city = extractWeatherCity(text);
    return { action: "weather", arg: { city, forecast } };
  }

  // Personal assistant: coin flip & dice roll
  if (
    /\b(flip a coin|toss a coin|coin flip|heads or tails|joga uma moeda|jogar moeda|jogar uma moeda|lanca uma moeda|cara ou coroa)\b/.test(
      low
    )
  ) {
    return { action: "coin_flip", arg: "" };
  }
  if (
    /\b(roll a dice|roll a die|roll dice|roll the dice|throw a dice|joga um dado|jogar dado|jogar um dado|rola um dado|rolar dado|rolar um dado)\b/.test(
      low
    ) ||
    /\b(roll|joga|rola)\s+(a\s+|um\s+)?d(\d{1,3})\b/.test(low)
  ) {
    const dMatch = /\bd(\d{1,3})\b/.exec(low);
    const sides = dMatch ? Math.min(100, Math.max(2, Number(dMatch[1]))) : 6;
    return { action: "dice_roll", arg: { sides } };
  }

  // Movement orders (EN + PT-BR)
  if (
    /\b(go forward|move forward|drive forward|forward|vai pra frente|anda pra frente|para frente|avanca|frente)\b/.test(low)
  ) {
    return { action: "forward", arg: "" };
  }
  if (
    /\b(go back|go backward|move backward|back up|backward|reverse|vai pra tras|para tras|da re|dar re|volta)\b/.test(low)
  ) {
    return { action: "backward", arg: "" };
  }
  if (/\b(turn left|go left|vira pra esquerda|vira a esquerda|esquerda)\b/.test(low) || low === "left") {
    return { action: "left", arg: "" };
  }
  if (/\b(turn right|go right|vira pra direita|vira a direita|direita)\b/.test(low) || low === "right") {
    return { action: "right", arg: "" };
  }
  if (/\b(spin|twirl|gira|girar|rodopia|da uma voltinha|voltinha)\b/.test(low)) {
    return { action: "spin", arg: "" };
  }
  if (/\b(dance|boogie|danca|dancar|dancinha|faz uma dancinha)\b/.test(low)) {
    return { action: "dance", arg: "" };
  }

  // List voices
  if (
    low.includes("list voices") ||
    low.includes("what voices") ||
    low.includes("quais vozes") ||
    low.includes("listar vozes")
  ) {
    return { action: "list_voices", arg: "" };
  }

  // Switch voice preset (EN + PT-BR, plus any custom preset names in config.ts!)
  if (/^(gumball|gambol)$/.test(low) && voicePresets.includes("gumball")) {
    return { action: "voice", arg: "gumball" };
  }
  if (/^(richard|richerd|pai do gumball|gumball dad)$/.test(low) && voicePresets.includes("richard")) {
    return { action: "voice", arg: "richard" };
  }
  if (/\b(voice|voz|fala como|talk like|sound like|som de)\b/.test(low)) {
    for (const preset of voicePresets) {
      const pNorm = normalizeText(preset);
      const aliases = VOICE_ALIASES[pNorm] ?? [pNorm];
      for (const alias of aliases) {
        if (new RegExp(`\\b${alias}\\b`).test(low)) {
          return { action: "voice", arg: preset };
        }
      }
    }
  }

  // Keep "estilo ninja" / "ninja style" / "modo ninja" switching to Mech Ninja style,
  // while "ninja" / "ninja face" / "cara de ninja" switches to the ninja expression!
  if (/\b(style|estilo|mode|modo|switch|troca|muda)\b/.test(low) && /\bninja\b/.test(low)) {
    return { action: "face_style", arg: "mech" };
  }

  // Face styles ("pixel face", "rosto cozmo")
  const wantsStyle = /\b(style|estilo|face|cara|rosto|mode|modo|switch|troca|muda|use|usa)\b/.test(low);
  for (const [style, aliases] of Object.entries(FACE_STYLE_ALIASES) as Array<
    [FaceStyle, readonly string[]]
  >) {
    for (const alias of aliases) {
      if (low === alias || (wantsStyle && new RegExp(`\\b${alias}\\b`).test(low))) {
        return { action: "face_style", arg: style };
      }
    }
  }

  // Facial expressions ("make a surprised face", "cara de surpreso", or single mood word)
  const wantsFace = /\b(face|cara|rosto|expressao|look|fica|fique)\b/.test(low);
  for (const [mood, aliases] of Object.entries(FACE_ALIASES) as Array<
    [Exclude<Expression, "talking">, readonly string[]]
  >) {
    for (const alias of aliases) {
      if (low === alias || (wantsFace && new RegExp(`\\b${alias}\\b`).test(low))) {
        return { action: "face", arg: mood };
      }
    }
  }

  return null;
}
