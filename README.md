# 🤖 Lil Timmy — Homemade AI Robot (Pixel 4 + ESP32 + LEGO Tank)

A family robot built **step by step** by a 10-year-old and their dad, using a
**Google Pixel 4** (in landscape mode running **React + TypeScript + Vite**), a tiny
**ESP32** board, **LEGO Technic tank treads**, **Geekservo** motors, and an
**Anycubic Kobra 1** 3D printer — speaking both **English (`en-GB`)** and **Brazilian Portuguese (`pt-BR`)**!

> **Our robot's name:** `Lil Timmy` (change `robotName` and `ownerName` anytime in `⚙️ Settings` → **Profile** or [`src/robot/config.ts`](src/robot/config.ts)!)
>
> **Live app (HTTPS for Pixel 4):** https://srmarquinho.github.io/lil-timmy/

---

## ✨ What Lil Timmy Can Do (At a Glance)

| Ability | What it does | Where it lives |
|---|---|---|
| 😊 **7 Face Styles & 100 Expressions** | Smooth 60 FPS OLED face with auto-blinking, custom eye colour, 7 art styles, 100 moods & automatic topic-aware faces | [`src/components/FaceCanvas.tsx`](src/components/FaceCanvas.tsx), [`src/components/faceStyles/`](src/components/faceStyles), [`src/robot/topicExpression.ts`](src/robot/topicExpression.ts) |
| 🫶 **Touch, Strokes & Petting** | Gentle strokes spawn sparkles & happy reactions; single taps on head/cheeks; 3× quick pets = *love overload*; double-tap = playfully annoyed; plus optional ESP32 body touch pads | [`src/robot/gestures.ts`](src/robot/gestures.ts), [`src/robot/i18n.ts`](src/robot/i18n.ts) |
| 🍩 **Quiet Doughnut Standby Mode** | After 2.5 minutes idle (or via the Remote Control), quietly munches frosted sprinkled doughnuts in 5 flavours with zero talking or motor movement | [`src/components/standbyDonuts.ts`](src/components/standbyDonuts.ts) |
| 👂 **Bilingual Ears & Wake Word** | Listens in `EN` & `PT-BR`, responds to `"Hey Lil Timmy"` / `"Ei Lil Timmy"` / `"Oi Lil Timmy"` with a 10 s follow-up window, and auto-mutes while talking | [`src/robot/ears.ts`](src/robot/ears.ts) |
| 🗣️ **22 Character Voices (Dual Engine)** | Expressive **Gemini AI TTS** with Web Audio FX + RAM/IndexedDB audio cache, plus automatic **Browser Speech** fallback | [`src/robot/voice.ts`](src/robot/voice.ts), [`src/robot/voice/`](src/robot/voice) |
| 🧠 **Kid-Safe Streaming AI + Offline Buddy** | Streams short, child-safe Gemini replies sentence-by-sentence, remembers recent chat, answers everyday life questions, and falls back to built-in bilingual jokes, science facts & maths | [`src/robot/brain.ts`](src/robot/brain.ts) |
| 🗓️ **Everyday Personal Assistant** | Tells the local **time & date**, fetches live metric **weather** (`°C`, `km/h` via keyless Open-Meteo for any city or your saved Home City), sets spoken **timers**, flips coins, and rolls dice (`d6`–`d100`) in EN & PT-BR | [`src/robot/assistant.ts`](src/robot/assistant.ts), [`src/utils/assistantLabels.ts`](src/utils/assistantLabels.ts) |
| 👀 **Private On-Device Face Recognition** | Recognises enrolled family members via the front camera (100% private in browser `localStorage`), greets them by name, and answers `"Who am I?"` | [`src/robot/vision.ts`](src/robot/vision.ts) |
| 🚗 **LEGO Tank Movement over BLE** | Wireless Bluetooth LE driving (`FWD`, `BACK`, `LEFT`, `RIGHT`, `SPIN`, `DANCE`, `STOP`) for Red 2-pin Geekservos + DRV8833 or 3-pin 360° Geekservos, plus built-in **Simulation Mode** | [`src/robot/ble.ts`](src/robot/ble.ts), [`firmware/robot_body/robot_body.ino`](firmware/robot_body/robot_body.ino) |
| 🛑 **100 Hz Table-Edge & Wall-Bump Safety** | 3× downward 3.3 V IR cliff sensors stop Lil Timmy within 10 ms at table edges, plus a front 3.3 V ultrasonic sonar (`HC-SR04P` / `RCWL-1601`) brakes 15 cm before walls | [`firmware/robot_body/robot_body.ino`](firmware/robot_body/robot_body.ino) |
| 🖨️ **3D-Printable Pixel 4 LEGO Head** | OpenSCAD `pixel4_lego_helmet.scad` (with `12×2` LEGO-stud base, optional cat ears or antennas) tuned for an Anycubic Kobra 1 | [`hardware/3d-models/`](hardware/3d-models/) |

**The best part:** Everything on the Pixel 4 (face, voices, AI brain, face recognition, doughnut standby, and simulated body controls) runs right now on your **laptop** or **Pixel 4** — no electronics or soldering needed to start!

---

## 📖 Full Guide to Lil Timmy's Functionalities

### 1. 😊 Animated Face, 7 Face Styles & 100 Expressions
Lil Timmy's face renders at a smooth **60 FPS** on an HTML5 Canvas designed for the Pixel 4's dark landscape OLED screen, complete with natural blinking and a customisable **eye colour**.

- **7 Switchable Face Styles:**
  1. **`cozmo`** *(default)* — Glowing expressive robot eyes
  2. **`anime`** — Anime eyes with cute whiskers
  3. **`pixel`** — Retro arcade LED pixel eyes
  4. **`visor`** — Sleek cyber visor (EVE style)
  5. **`cartoon`** — Classic Saturday-morning cartoon face
  6. **`mech`** — Mech Ninja helmet/visor look
  7. **`classic`** — Original clean geometric robot eyes
- **100 Facial Expressions:** Browse and tap any of the 100 expressions (plus the 7 Face Styles and Eye Colour) inside the Gaming Remote's **big scrollable Faces modal**, hit **Random** to surprise yourself or **Reset** to return to defaults, or ask by voice/text! Includes emotions (`happy`, `sad`, `surprised`, `sleepy`, `love`, `thinking`, `excited`, `annoyed`, `angry`, `wink`, `laugh`, `dizzy`, `cool`, `starry`, `silly`, `shy`, `scared`, `skeptical`, `crying`, `mind_blown`), tech & robot states (`glitch`, `loading`, `battery_low`, `charging`, `laser`, `radar`, `cyberpunk`, `matrix`, `dead`), characters & costumes (`ninja`, `pirate`, `alien`, `ghost`, `king`, `superhero`, `vampire`, `devil`, `angel`, `gamer`, `detective`, `astronaut`, `wizard`, `cowboy`, `knight`, `chef`, `clown`, `zombie`, `samurai`, `mermaid`, `mummy`, `pharaoh`, `viking`, `dj`, `scientist`, `nerd`), animals (`puppy`, `cat`, `dino`, `dragon`, `shark`, `unicorn`, `dog`, `panda`, `frog`, `bee`, `octopus`, `fox`, `owl`, `bunny`, `lion`, `penguin`, `butterfly`, `spider`), sports & hobbies (`soccer`, `basketball`, `skateboard`, `karate`, `music`, `party`, `disco`, `trophy`), food (`hungry`, `pizza`, `ice_cream`, `birthday`), and nature & space (`fire`, `frozen`, `lightning`, `rainbow`, `tornado`, `volcano`, `snowman`, `pumpkin`, `rocket`, `galaxy`, `black_hole`, `money`, `hypnotized`).
- **Automatic Topic-Aware Faces:** Just chat naturally in English or Portuguese and Lil Timmy automatically picks a matching expression — talk about sharks, Ancient Egypt or pyramids, black holes, dinosaurs, Minecraft/gaming, football, pizza, volcanoes, or jokes and watch his face react! He also understands `[face:NAME]` tags from Gemini.
- **Resting Mood:** After 8 seconds of finishing an action, Lil Timmy relaxes back to `happy` — or rests with a `sleepy` face **only while Gemini AI quota/rate limit is cooling down**, automatically waking back up to `happy` as soon as the timer finishes.

### 2. 🫶 Touch, Petting & Gesture Reactions
Lil Timmy's screen knows *how* you touch him:
- **Gentle stroke / swipe across his face:** Leaves a glowing particle trail and makes him super happy and affectionate!
- **Single tap** on his **forehead**, **left cheek**, or **right cheek:** Triggers cute spot-specific reactions.
- **3 quick pets in a row:** Triggers **Love Overload** 😍.
- **Quick double-tap:** Makes him **playfully annoyed** — he loves gentle strokes, not double-taps!
- **Optional Body Touch Spots (ESP32):** Supports 2× `TTP223` capacitive touch sensors (`back` and `side`) wired to the ESP32 and sent over Bluetooth LE.

### 3. 🍩 Quiet Doughnut Standby Mode & Screen Always-On Timer
- After **2.5 minutes** without interaction (or anytime you tap the **Standby** button in the **`🎮` Remote Control**), Lil Timmy enters quiet standby mode.
- On screen, he happily munches frosted, sprinkled doughnuts cycling through **5 flavours** — with **zero talking** and **zero motor movement**.
- Tap the screen, press any key, or say his wake word to wake him up instantly.
- **Automatic Screen Always-On Timeout (default 30 min):** Lil Timmy keeps the Pixel 4 screen awake while you're hanging out, then automatically stops always-on after **30 minutes** of inactivity to save battery. Change the duration anytime in `⚙️ Settings` → **Hardware** → **Screen & Battery** (`Off`, `5 min`, `15 min`, `30 min`, `1 hour`, `2 hours`, or `Always on`).

### 4. 👂 Bilingual Ears & Hands-Free Wake Word (`EN` + `PT-BR`)
- Uses browser **Web Speech Recognition** tuned for both **English (`en-GB`)** and **Brazilian Portuguese (`pt-BR`)**, with Android Chrome auto-restart handling.
- **Wake word:** Say **`"Hey Lil Timmy ..."`** (or **`"Ei Lil Timmy ..."`** / **`"Oi Lil Timmy ..."`**) — automatically adapts if you rename him in Settings!
- **Follow-up window:** If you say *only* `"Hey Lil Timmy"`, he perks up and keeps a **10-second follow-up window** open so you can say your question or order right away.
- **Echo protection:** Automatically mutes his microphone while speaking so he never hears his own voice.

### 5. 🗣️ Dual-Engine Voice System & 22 Character Presets
Lil Timmy has **two completely separate voice engines** that never talk over each other, plus clear per-card status badges in `⚙️ Settings` → **Voice** showing each engine's own state (**Active**, **Cached**, **Standby**, **Off**, or a specific pause reason like **Paused (Quota)**):

- **22 Built-in Character Voice Presets:**
  `normal` *(Naruto-style energetic boy hero)*, `gumball`, `richard`, `robot`, `chipmunk`, `giant`, `whisper`, `ninja`, `alien`, `pirate`, `baby`, `dino`, `turbo`, `sloth`, `ghost`, `hero`, `helium`, `sleepy`, `kitty`, `wizard`, `gamer`, and `king`.
- **Engine 1 — Gemini AI Character Voices (when a Gemini API key is set & AI Voice is enabled):**
  - Uses Gemini TTS with automatic model failover (`gemini-3.8-flash-tts` → `gemini-3.8-flash-lite-tts` → `gemini-3.1-flash-tts-preview` → `gemini-2.5-flash-preview-tts`) and custom character director's notes.
  - Real-time **Web Audio FX pipeline:** WSOLA pitch-shifting at natural speed, metallic robot filter, alien wobble, echo/reverb, bright/warm EQ, plus an **AI Pitch Boost** slider (`0.75×`–`1.35×`).
  - **Two-Tier Audio Cache:** Stores generated clips in RAM (up to 32 entries / 6 MB) and persistent **IndexedDB** so repeated phrases play instantly and conserve API quota (view cache stats or clear cache in Settings).
- **Engine 2 — Browser Speech Synthesis (Automatic Fallback & Offline Mode):**
  - Automatically kicks in when offline, when AI Voice is switched off, or during a 45-second rate-limit cooldown.
  - Includes a per-language **System Voice** selector, a separate **Offline Voice Pitch** slider, a **Test Offline Voice** preview button, and a **Retry AI Voice** button after cooldowns.

### 6. 🧠 Kid-Safe Streaming AI Brain + Offline Buddy
- **Streaming Gemini AI (`gemini-3.5-flash-lite` by default):**
  - Streams replies sentence-by-sentence so Lil Timmy starts speaking right away instead of waiting for a full response.
  - Remembers the last **10 conversation turns**, knows his **robot name**, his **owner's name**, the **current local date & time**, your optional **Home City**, who he is currently looking at, and speaks in the style of his active **voice preset**.
  - Acts as a helpful **everyday personal assistant** (general knowledge, homework explanations, science, history, geography, spelling, cooking ideas, metric conversions) while keeping **hardwired child-safety guardrails**: always 100% kid-safe, kind, upbeat, short (1–3 sentences), never asks for personal info (address, school, phone, passwords), and gently steers away from anything unsafe.
- **Live AI Status Icon, Source Tag & Key Tester:**
  - A clean, frameless **AI Status Icon** in the top bar (hidden during doughnut standby and Gaming Remote) shows Lil Timmy's combined **AI Brain + AI Voice** state at a glance — tap it to reveal a compact status card with the full explanation and live countdown (persisted in `localStorage` so reloads keep counting down without making wasted `429` calls), while the **Settings cog** always opens `⚙️ Settings` on the first tab (**Hardware**).
  - Every chat reply shows a tiny matching **source tag** above the subtitle and tailors what Lil Timmy says out loud in EN & PT-BR so you always know *which* brain answered and *why*.
  - Includes a **Test Key** button right beside the API key input in `⚙️ Settings` → **Brain** that pings Gemini and immediately reports whether the key works, is invalid, hit quota, or has no internet.

| AI State | Top-Bar Icon & Colour | Resting Face | Tap Popover & Settings Detail | Spoken Fallback Behaviour (EN & PT-BR) |
| :--- | :--- | :--- | :--- | :--- |
| **AI Active** | ✨ Sparkle · **Cyan** (`#50d2ff`) | `happy` | **AI Brain Active** — Gemini AI Brain is active and ready | Gemini answers normally |
| **Offline Mode** *(no key / AI off)* | 🧠 Brain · **Grey** (`#8f9bb8`) | `happy` | **Offline Mode** — AI Brain is off or has no API key | Offline buddy replies + suggests adding a free Gemini key in Settings |
| **Quota / Rate Limit (`429`)** *(Brain or Voice)* | **`15h 16m 39s`** + ✨ Sparkle · **Dark red** (`#c93b3b`) | **`sleepy`** *(auto-wakes to `happy` at 0)* | **Fallback (Quota …)** / **AI Voice Quota (…)** — live countdown parsed from Gemini's `Retry-After` / `RetryInfo` | Tells you how long until AI recharges & skips API calls while counting down |
| **Bad API Key (`401`/`403`/`400`)** | 🔑 Key · **Coral** (`#ff8e80`) | `happy` | **Fallback (Check API Key)** — Gemini rejected the API key | Tells you to check the Gemini key in Settings |
| **No Internet** | 📡 Wi-Fi Off · **Amber** (`#ffd37a`) | `happy` | **Fallback (Offline)** — no internet connection (auto-recovers when Wi-Fi returns) | Tells you there is no internet right now and offers offline jokes/maths |
| **Temporary Error (`5xx` / timeout)** | ⚠️ Shield Alert · **Amber** (`#ffd37a`) | `happy` | **Fallback (Temporary Error)** — temporary Gemini hiccup | Tells you AI had a tiny hiccup and the backup brain jumped in |

- **Built-in Everyday Personal Assistant & Offline Buddy (no API key needed):**
  - **100% offline in EN & PT-BR:** current local **time**, **date & day of the week**, spoken **countdown timers** (`set`, `status`, `cancel`), **coin flips**, **dice rolls** (`d6` or custom `dN`), greetings, `"Who are you?"` / `"Who is your owner?"`, random kid-friendly **jokes**, **space & dinosaur science facts**, and a **spoken maths helper** (`+`, `-`, `*`/`x`, `/`, plus `mais`, `menos`, `vezes`, `dividido por`).
  - **Live metric weather (no API key needed):** asks Open-Meteo for current weather or tomorrow's forecast (`°C`, `km/h`) with matching robot faces (`cool`, `rainbow`, `lightning`, `snowman`, `frozen`, `fire`) — name any city, save an optional **Home City** (city name only, never a street address) in `⚙️ Settings` → **Profile**, or let the browser share your approximate area.

### 7. 👀 Private On-Device Family Face Recognition
- Uses the Pixel 4 front camera (`FaceDetector` API when available, with centre-crop fallback) and lightweight on-device 24×24 greyscale cosine matching — **zero external servers or CDNs**.
- **Enrol family members** in `⚙️ Settings` (stores up to 8 samples per person strictly in browser `localStorage`) and delete profiles anytime.
- When the camera is active, Lil Timmy checks every 1.5 seconds, shows the recognised person's name badge in the top HUD, greets them by name (with a 60-second cooldown so he doesn't repeat himself), and answers **`"Who am I?"`** / **`"Quem sou eu?"`**.

### 8. 🫡 Bilingual Voice & Command Reference

All commands are accent-insensitive and work in both **English** and **Brazilian Portuguese**:

| Category | English Examples | Português (BR) Examples |
|---|---|---|
| **Move Body** | `"go forward"`, `"go back"`, `"turn left"`, `"turn right"`, `"spin"`, `"dance"`, `"stop"` | `"vai pra frente"`, `"vai pra trás"` / `"dá ré"`, `"vira pra esquerda"`, `"vira pra direita"`, `"gira"`, `"dança"`, `"para"` |
| **Switch Language** | `"speak English"`, `"in English"` | `"fala português"`, `"modo português"` |
| **Switch Voice** | `"pirate voice"`, `"talk like a robot"`, `"gumball"`, `"richard"`, `"list voices"` | `"voz de pirata"`, `"fala como robô"`, `"gumball"`, `"richard"`, `"quais vozes"` |
| **Face Style** | `"pixel face"`, `"visor mode"`, `"ninja style"`, `"cozmo style"` | `"rosto pixel"`, `"modo visor"`, `"estilo ninja"`, `"rosto cozmo"` |
| **100 Expressions** | `"surprised face"`, `"make a pirate face"`, `"ninja"`, `"dragon"` | `"cara de surpreso"`, `"rosto de pirata"`, `"ninja"`, `"dragão"` |
| **Time & Date** | `"what time is it?"`, `"what day is it?"`, `"what's the date?"` | `"que horas são?"`, `"que dia é hoje?"`, `"qual é a data?"` |
| **Live Weather** | `"what's the weather?"`, `"weather in London"`, `"will it rain tomorrow?"` | `"como está o tempo?"`, `"tempo em São Paulo"`, `"vai chover amanhã?"` |
| **Timers** | `"set a timer for 5 minutes"`, `"how much time left?"`, `"cancel timer"` | `"coloca um timer de 5 minutos"`, `"quanto tempo falta?"`, `"cancela o timer"` |
| **Coin & Dice** | `"flip a coin"`, `"roll a dice"`, `"roll a d20"` | `"cara ou coroa"`, `"joga um dado"`, `"rola um d20"` |
| **Face Recognition** | `"who am I?"`, `"do you know me?"` | `"quem sou eu?"`, `"você me conhece?"` |
| **Table-Edge Test** | `"table edge"`, `"test cliff"` | `"beira da mesa"`, `"testar queda"` |
| **Wall-Bump Test** | `"test wall"`, `"wall bump"`, `"obstacle"` | `"testar parede"`, `"obstáculo"` |
| **Help** | `"help"`, `"what can you do?"` | `"ajuda"`, `"o que você sabe fazer?"` |

### 9. 🚗 LEGO Tank Body, Bluetooth LE, Cliff & Wall-Bump Safety
- **Zero-wire Bluetooth LE (`HomemadeRobot`):** Pairs the Pixel 4 Chrome app with the ESP32 body using matching GATT Service/Characteristic UUIDs ([`src/robot/ble.ts`](src/robot/ble.ts) ↔ [`firmware/robot_body/robot_body.ino`](firmware/robot_body/robot_body.ino)).
- **Three Geekservo Motor Modes:**
  - `MOTOR_MODE_TB6612` *(default)* — 2× Red 2-pin Geekservos + TB6612FNG dual motor driver
  - `MOTOR_MODE_DRV8833` — 2× Red 2-pin Geekservos + DRV8833 motor driver
  - `MOTOR_MODE_SERVO360` — 2× 3-pin 360° continuous Geekservos
- **100 Hz Cliff-Edge Reflex:** 3× downward 3.3 V IR sensors (front-left, front-right, back) are polled every **10 ms** inside a non-blocking state machine. The instant a sensor sees thin air over a table edge, the ESP32 slams the brakes and sends `CLIFF:<side>` to the Pixel 4 so Lil Timmy reacts!
- **20 Hz Front Ultrasonic Wall-Bump Prevention:** An optional front-facing 3.3 V ultrasonic sensor (`HC-SR04P` / `RCWL-1601` on `GPIO 13` & `14`) checks for walls and obstacles ahead. If anything is closer than **15 cm** (`WALL_STOP_CM`), the ESP32 slams the brakes, gently backs up and turns away (still polling the cliff sensors every 10 ms!), and sends `BUMP:front:<cm>` to the Pixel 4 so Lil Timmy pulls a `dizzy` face and reacts in EN or PT-BR.
- **Simulation Mode:** When no ESP32 is connected, every movement, virtual joystick hold, table-edge test, and wall-bump test works right in the browser on any laptop or phone.

### 10. 🎮 Child Controls (Gaming Remote) vs ⚙️ Dad / Setup Controls (Settings)
Every control in Lil Timmy is cleanly separated into **🧒 Child Controls** (play, driving, faces & voices) and **👨 Dad / Setup Controls** (hardware, profile, family face enrolment, brain & voice):

- **🧒 🎮 Gaming Remote Control** (top-left gamepad button, press **Escape** or **✕** to close): A **see-through overlay** around Lil Timmy's live face for all fun play controls!
  - **Top shoulder bar:** **✕** close.
  - **Left thumb — Virtual Joystick:** Hold and drag in any direction (`Forward`, `Back`, `Left`, `Right`) with a centre dead-zone; repeats commands while held and immediately sends `STOP` when you lift your thumb.
  - **Right thumb — Action Pad:** **Dance**, **Joke**, **Faces**, **Voices**, **Standby** (quiet doughnut mode), and **Chat** (speech bubble button to type messages or commands instead of using voice).
  - **Big Scrollable Picker Modal (Faces & Voices):** Tapping **Faces** or **Voices** opens a large, landscape-friendly scrollable grid/table that **stays open while you tap items** so you can try different looks and voices back-to-back until you tap **✕** (or click the backdrop / press **Escape**):
    - **Faces modal:** **Random** (picks a random face style, vibrant eye colour, and expression) and **Reset** (returns face style, eye colour, and expression to defaults) buttons in the header, live **7 Face Style snapshot cards** (showing a real preview of each face in your chosen eye colour) + **Eye Colour** picker, and a scrollable grid of all **100 expressions**.
    - **Voices modal:** **Random** and **Reset** (back to `normal` voice) buttons in the header and a scrollable grid of all **22 character voices**.
- **👨 ⚙️ Settings Sheet** (top-right gear button, press **Escape** or **✕** to close): Full-screen bilingual setup sheet organised into **5 landscape-friendly tabs**:
  - **Hardware** *(default)*: Two-column view with **Body, Mic, Camera & Safety** (**Connect/Disconnect Body** over Bluetooth LE, **Mic On/Off**, **Camera On/Off**, **Test Edge** cliff-sensor simulation, and **Test Wall** ultrasonic wall-bump simulation) beside **Screen & Battery** (**Keep Screen Awake** inactivity timeout picker: `Off`, `5 min`, `15 min`, `30 min` default, `1 hour`, `2 hours`, or `Always on`).
  - **Profile:** Robot Name, Owner Name, and an `English` / `Português (BR)` segmented language switcher.
  - **Familiar Faces:** Private on-device **Familiar Face Recognition** — live camera preview + Start/Stop Camera on the left, and face enrolment + saved faces list on the right.
  - **Brain**: Two-column view with **AI Brain (Gemini)** (private Gemini API Key stored only in `localStorage`, **Test Key**, **Use AI Brain (Gemini)** toggle, live Brain status, and Retry AI Brain) beside **Offline Brain** (clear **Active** / **Standby** badge, offline abilities summary, and **Test Offline Brain** button).
  - **Voice**: Two-column view with **AI Voice (Gemini)** (per-card **Active** / **Cached** / **Off** / **Paused** badge, **Use AI Natural Voices (Gemini)** toggle, AI Pitch Boost slider, Retry AI Voice, and Saved Voice Audio Cache summary + Clear Cache) beside **Offline Voice** (clear **Active** / **Standby** badge, per-language System Voice picker, Offline Voice Pitch slider, and **Test Offline Voice** button).

---

## 🧠 How It Works ("Brain + Reflexes")

```mermaid
flowchart LR
    subgraph Head["📱 Google Pixel 4 (Landscape React + TS PWA)"]
        Face["😊 7 Face Styles, 100 Moods & Doughnut Standby"]
        Touch["🫶 Touch & Stroke Gesture Detector"]
        Cam["👀 Front Camera (Private Face Recognition)"]
        Mic["👂 Bilingual Ears + Wake Word (EN / PT-BR)"]
        Brain["🧠 Streaming Kid-Safe AI (Gemini / Offline)"]
        Voice["🗣️ 22 Voices (Gemini TTS + Audio FX + Cache / Browser)"]
    end
    subgraph Body["🧱 LEGO Tank Chassis + ESP32"]
        ESP["⚡ ESP32 (~£5)"]
        Cliff["🛑 3x IR Table-Edge Sensors (100 Hz)"]
        Wall["🦇 Front Ultrasonic Wall Sensor (3.3V)"]
        Motors["🚗 2x Geekservos + Tank Treads"]
        BodyTouch["🫶 Optional TTP223 Body Touch Spots"]
    end
    Head <-- "Bluetooth LE (zero wires!)" --> ESP
    Cliff -- "10 ms reflex brake!" --> ESP
    Wall -- "15 cm wall brake!" --> ESP
    ESP --> Motors
    BodyTouch --> ESP
```

---

## 🎮 Controls (Pixel 4 & Laptop Sim Mode)

- **Pet or stroke Lil Timmy:** Gently swipe across his face for sparkles & happy reactions, tap his forehead or left/right cheeks, pet 3× quickly for *love overload* 😍, or double-tap to playfully annoy him!
- **Laptop keyboard shortcuts:**
  - **`1`** — Pet forehead · **`2`** — Left cheek · **`3`** — Right cheek · **`4`** — Back touch sensor
  - **`5`** — Gentle stroke · **`6`** — Double-tap (annoyed)
  - **`E`** — Test table-edge safety (`CLIFF` simulation)
  - **`W`** — Test wall-bump safety (`BUMP` simulation)
  - **`L`** — Switch language (`EN` ↔ `PT-BR`)
- **Talk hands-free or type:** Say `"Hey Lil Timmy ..."` / `"Ei Lil Timmy ..."` (or open **`🎮` Remote Control** and tap the **Chat** speech bubble button to type a message or command instead of using voice).
- **Drive & play:** Tap **`🎮`** in the top-right corner for the see-through Gaming Remote (virtual hold-to-drive joystick, Dance, Joke, 100 faces, 22 voices, Bluetooth pairing & table-edge test).
- **Customise setup:** Tap **`⚙️`** in the top-right corner for Hardware, Profile, Familiar Faces, Brain, and Voice settings.

---

## 🌐 Run on Pixel 4 via GitHub Pages (or Locally!)

Every push to `main` automatically lints, runs unit tests, builds, and publishes Lil Timmy to **GitHub Pages** via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)!

- **Live HTTPS URL:** `https://srmarquinho.github.io/lil-timmy/`
- **Privacy stays 100% on your device:** Your **Gemini API key** and **family face profiles** are NEVER pushed to GitHub or baked into the website — they live strictly inside your Pixel 4's browser `localStorage`.
- **HTTPS unlocks everything:** Chrome on the Pixel 4 automatically enables **Camera, Microphone, Speaker, Web Bluetooth, Screen Wake Lock (keeps the screen awake while installed!), and fullscreen Home Screen install** with zero laptop or USB cables!

### 📱 Option A — GitHub Pages on your Google Pixel 4 (easiest!)

1. In GitHub repo **Settings → Pages → Source**, choose **GitHub Actions**.
2. Open **`https://srmarquinho.github.io/lil-timmy/`** in Chrome on the Pixel 4.
3. Rotate to **Landscape** and tap Chrome menu `⋮` → **Add to Home screen**!

> **🔇 Pixel 4 tip — Stop the Android mic beep:** Android plays a built-in chime every time Chrome's speech listener restarts, and websites can't mute it directly. To silence the beep while keeping Lil Timmy's voice loud:
> - Press a **Volume button** → tap **`⋯`** → turn **Ring & notification volume** down to **0**, and keep **Media volume** turned **up** (Lil Timmy speaks through Media volume).
> - Or turn on **Do Not Disturb** and make sure **Settings → Sound & vibration → Do Not Disturb → Alarms & other interruptions → Media sounds** is **ON**.

### 🚀 Option B — Develop locally on your laptop

```bash
npm install
npm run dev
```

Open **`http://localhost:5173`** in Google Chrome!

### 🔌 Option C — Local USB or Termux testing on Pixel 4

1. **Quick USB testing from your laptop:** run `npm run dev`, plug in the Pixel 4 via USB, and run:
   ```bash
   adb reverse tcp:5173 tcp:5173
   ```
   Then open **`http://localhost:5173`** in Chrome on the Pixel 4!
2. **Offline standalone via Termux:** build (`npm run build`), then serve `dist/` in **Termux**:
   ```bash
   python3 -m http.server --directory dist 8000
   ```
   Open **`http://localhost:8000`** in Chrome on the Pixel 4.

---

## 🗺️ The Missions

Each mission ends with something that **works and is fun**. Full checklist: [docs/missions.md](docs/missions.md).

| # | Mission | Needs new hardware? |
|---|---|---|
| 0 | Draw your robot blueprint & pick its name | ✏️ paper |
| 1 | Wake up the face on Pixel 4 / laptop (expressions, petting, edge test) | 📱 / 💻 |
| 2 | Play with voices (`EN` + `PT-BR`) & invent a custom voice | 📱 / 💻 |
| 3 | Add a kid-safe AI brain (free Gemini key or offline buddy) | 📱 + optional key |
| 4 | Teach it to recognise family faces (front camera) | 📱 |
| 5 | Build the LEGO Technic tank, `16×16` deck + LEGO roof & 3D-print the Pixel 4 helmet | 🧱 LEGO treads (`57518`/`57519`) + Technic frame & `16×16` plate (~£31) + 🖨️ Kobra 1 |
| 6 | Flash the ESP32 sketch, wire Geekservos + 3.3 V table-edge sensors | ⚡ ~£34 electronics (The Pi Hut + eBay UK) |
| 7 | Pair Pixel 4 ↔ ESP32 over Bluetooth & give voice orders | 🤝 full robot! |
| 8 | Optional extra body petting spots & waving LEGO arms | 🚀 upgrades |

---

## 🧰 Parts (~£65.10 + ~£6 UK postage) & 3D-Printed Hardware

You already have the expensive stuff (**Google Pixel 4**, **basic LEGO bricks**, **Anycubic Kobra 1**)!
Full verified UK shopping basket with links: [docs/parts-list.md](docs/parts-list.md) · Wiring: [docs/wiring.md](docs/wiring.md) · 3D models: [hardware/3d-models/README.md](hardware/3d-models/README.md).

- **LEGO Technic `57518` smooth tank tracks (×54) + `57519` large sprockets (×4)** (£16.23 on eBay UK)
- **LEGO Technic tank frame + `16×16` LEGO plate (`91405`) deck** (£14.59 on eBay UK, free UK delivery)
- **ESP32 NodeMCU WROOM-32 (30-pin)** (£5.49 on eBay UK)
- **2× Red 2-pin Geekservos + 2× TB6612FNG drivers** (£12.00 on The Pi Hut + £4.49 on eBay UK)
- **3× `TCRT5000` IR reflective cliff sensors** so it won't fall off tables (£6.00 on The Pi Hut)
- **4× AA battery holder with switch + mini breadboard + F/M jumper wires** (£6.30 on The Pi Hut)
- **3D-printed Pixel 4 Head (optional)** (PLA, 0.20 mm layers, 3 walls, 20% gyroid, back flat on bed, no supports): [`pixel4_lego_helmet.scad`](hardware/3d-models/pixel4_lego_helmet.scad) (snaps straight onto the `16×16` plate's studs using shared `lego.scad` — or build a 100% LEGO phone cradle!)

---

## 📁 Project Structure

```
lil-timmy/
├── index.html                   # Vite HTML entry
├── package.json                 # React 19 + TypeScript + Vite + Zustand + Vitest scripts
├── tsconfig.json                # Strict TypeScript settings
├── eslint.config.js             # ESLint rules
├── vite.config.ts               # Vite bundler config (base: "./")
├── public/                      # PWA manifest, icon & service worker
├── src/
│   ├── main.tsx                 # React entry point
│   ├── App.tsx                  # Main robot UI shell (+ App.presenter.ts)
│   ├── types.ts / src/types/    # Shared TypeScript types (face, voice, commands, hardware, vision)
│   ├── style.css                # Landscape-first dark OLED UI
│   ├── store/                   # Zustand store & slices (ui, speech, settings, command, hardware)
│   ├── hooks/                   # Focused React hooks (Screen Wake Lock, hold-to-drive, draft text fields, Escape key, focus scroll)
│   ├── utils/                   # Typed lookup tables (shortcuts, UI/remote/settings labels, tabs, joystick maths, voice display)
│   ├── components/              # View + sibling *.presenter.ts components
│   │   ├── FaceCanvas.tsx       #   60 FPS canvas face, 7 styles, 100 expressions & gestures
│   │   ├── faceDrawing.ts       #   Shared face colours & canvas drawing helpers
│   │   ├── faceStyles.ts        #   Picks the right face style
│   │   ├── faceStyles/          #   One file per face style (cozmo + themed cozmoExtras/, anime, pixel, visor, cartoon, mech, classic) & mood badges
│   │   ├── standbyDonuts.ts     #   Quiet doughnut-munching standby animation
│   │   ├── TopHud.tsx           #   Recognised person badge, Remote Control & Settings triggers
│   │   ├── ChatBar.tsx          #   Live speech bubble
│   │   ├── RemoteControl.tsx    #   See-through Gaming Remote overlay (+ RemoteControl.presenter.ts)
│   │   ├── SettingsSheet.tsx    #   Full-screen tabbed Settings sheet (+ SettingsSheet.presenter.ts)
│   │   ├── settings/            #   Settings tab cards (view + presenter each) & tab icon/panel lookups
│   │   └── icons/               #   Custom inline SVG icon library
│   └── robot/                   # Pure TypeScript robot logic & Vitest unit tests
│       ├── brain.ts             #   Kid-safe streaming Gemini AI + bilingual offline buddy
│       ├── commands.ts          #   Accent-insensitive EN + PT-BR order parser
│       ├── topicExpression.ts   #   Auto topic-to-expression matcher + [face:NAME] parser
│       ├── gestures.ts          #   Touch stroke, single-tap, love-overload & double-tap detector
│       ├── ble.ts               #   Web Bluetooth link to ESP32 (+ simulation mode)
│       ├── voice.ts             #   Dual-engine voice router (AI TTS + Browser fallback)
│       ├── voice/               #   geminiEngine.ts, browserEngine.ts & Web Audio FX (audioFx.ts)
│       ├── voiceCache.ts        #   Persistent IndexedDB voice audio cache
│       ├── ears.ts              #   EN + PT-BR speech recognition & wake word ("Hey Lil Timmy")
│       ├── vision.ts            #   Private on-device front-camera face recognition
│       ├── wakeLock.ts          #   Screen Wake Lock controller so the Pixel 4 stays awake
│       ├── i18n.ts              #   Bilingual EN + PT-BR entry barrel
│       ├── i18n/                #   Faces, voice presets, reactions, offline jokes/facts & UI strings
│       ├── config.ts            #   Default name, colours, personality & 22 voice presets
│       └── __tests__/           #   Vitest unit tests
├── firmware/robot_body/
│   └── robot_body.ino           # ESP32 Arduino sketch (motors + 100 Hz cliff safety + BLE)
├── hardware/3d-models/          # OpenSCAD files for Anycubic Kobra 1
├── docs/                        # Missions, parts list & ESP32 wiring guide
├── scripts/check.py             # Automated BLE parity, ESLint, tsc, Vitest & Vite build check
├── .github/workflows/
│   └── deploy-pages.yml         # Auto lint, unit tests, build & GitHub Pages deploy
├── .agents/skills/              # AI-assistant skills to help us build
└── AGENTS.md                    # Rules for AI coding assistants (including keeping README up to date)
```

---

## 🧪 Testing & Health Check

Run the full automated check suite anytime (file hygiene, BLE UUID parity between TypeScript and Arduino, ESLint, TypeScript typecheck, Vitest unit tests, and production Vite build):

```bash
python3 scripts/check.py
```

---

## 🤝 Building with an AI Assistant

This repo includes **skills** in [`.agents/skills/`](.agents/skills) and rules in [`AGENTS.md`](AGENTS.md) — including a rule to **keep this `README.md` automatically up to date** whenever Lil Timmy's features change! Try asking:

- *"What's our next mission?"*
- *"Teach the robot a new Portuguese and English trick when I say..."*
- *"Help me flash the ESP32 sketch"*
- *"Design a 3D-printed LEGO arm for a Grey 270° Geekservo"*
- *"Help me wire the table-edge sensors"*

---

## ⚠️ Safety & Privacy Rules

1. 🔌 **Unplug power** (both the USB cable and the AA battery pack) before changing any wires.
2. 🔥 Soldering iron and the 3D printer nozzle/bed are **hot** — grown-up handles hot tools; kid checks pin numbers & tests!
3. 🔋 Use a **4× AA battery pack** (or USB power bank) — **no bare LiPo batteries**.
4. ⚡ Always power ESP32 sensors (`TCRT5000`/`FC-51` & `TTP223`) from **3.3 V**, never 5 V.
5. 🔒 Never put API keys in code or commit `.env`. Keep Gemini keys and family face profiles in browser `localStorage` only.
6. 🤖 The AI prompt stays **kind and child-safe** at all times.

---

## 📜 Licence

[MIT](LICENSE) — build your own and share what you make!
