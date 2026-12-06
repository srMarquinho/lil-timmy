# 🤖 Homemade AI Robot (Pixel 4 + ESP32 + LEGO Tank)

A family robot built **step by step** by a 10-year-old and their dad, using a
**Google Pixel 4** (in landscape mode running **React + TypeScript + Vite**), a tiny
**ESP32** board, **LEGO Technic tank treads**, **Geekservo** motors, and an
**Anycubic Kobra 1** 3D printer — speaking both **English** and **Brazilian Portuguese (`pt-BR`)**!

> **Our robot's name:** `Lil Timmy` (change `robotName` anytime right in the `⚙️ Settings` drawer or [`src/robot/config.ts`](src/robot/config.ts)!)
>
> **Live app (HTTPS for Pixel 4):** https://srmarquinho.github.io/lil-timmy/

---

## ✨ What our robot can do

| Ability | How it works | Mission |
|---|---|---|
| 😊 Facial expressions | Smooth 60 FPS animated eyes & mouth on the Pixel 4 OLED screen | 1 |
| 🫶 React to petting | Tap/pet the Pixel 4 screen (plus optional body touch sensors) | 1 & 8 |
| 🗣️ Change its voice | Voice presets: `normal`, `robot`, `chipmunk`, `giant`, `whisper` | 2 |
| 🌍 Bilingual (`EN` + `PT-BR`) | Understands & speaks English and Brazilian Portuguese | 1–7 |
| 💬 Friendly chats & Q&A | Kid-safe Gemini AI (or built-in offline jokes, facts & maths) | 3 |
| 👀 Recognise faces | Pixel 4 front camera (stored privately on the phone!) | 4 |
| 🚗 Move around on tank treads | LEGO Technic tank tracks + 2× Geekservos over Bluetooth LE | 5–7 |
| 🛑 Won't fall off tables | 3× downward IR edge sensors on the ESP32 slam the brakes in 10 ms | 6–7 |
| 🫡 Follow orders | `"go forward"`, `"dance"`, `"vai pra frente"`, `"cara de surpreso"` | 7 |

**The best part:** Missions 1–4 run tonight on your **laptop** or **Pixel 4** —
no electronics or soldering needed to start!

---

## 🧠 How it works ("Brain + Reflexes")

```mermaid
flowchart LR
    subgraph Head["📱 Google Pixel 4 (Landscape React + TS PWA)"]
        Face["😊 Animated Face + Touchscreen Petting"]
        Cam["👀 Front Camera (Face Recognition)"]
        Mic["👂 Mic & 🗣️ Voice Presets (EN / PT-BR)"]
        Brain["🧠 Kid-Safe AI (Gemini / Offline)"]
    end
    subgraph Body["🧱 LEGO Tank Chassis + ESP32"]
        ESP["⚡ ESP32 (~£5)"]
        Cliff["🛑 3x IR Table-Edge Sensors"]
        Motors["🚗 2x Geekservos + Tank Treads"]
        Touch["🫶 Optional Body Touch Spots"]
    end
    Head <-- "Bluetooth LE (zero wires!)" --> ESP
    Cliff -- "10 ms reflex brake!" --> ESP
    ESP --> Motors
    Touch --> ESP
```

---

## 🌐 Run on Pixel 4 via GitHub Pages (or Locally!)

Every push to `main` automatically tests, builds, and publishes Lil Timmy to **GitHub Pages** via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)!

- **Live HTTPS URL:** `https://srmarquinho.github.io/lil-timmy/`
- **Privacy stays 100% on your device:** Your **Gemini API key** and **family face photos** are NEVER pushed to GitHub or baked into the website — they live strictly inside your Pixel 4's browser `localStorage`.
- **HTTPS unlocks everything:** Chrome on the Pixel 4 automatically enables **Camera, Microphone, Speaker, Web Bluetooth, and fullscreen Home Screen install** with zero laptop or USB cables!

### 📱 Option A — GitHub Pages on your Google Pixel 4 (easiest!)

1. In GitHub repo **Settings → Pages → Source**, choose **GitHub Actions** (on GitHub Free, the repo must be **Public**; on GitHub Pro it can stay **Private**).
2. Open **`https://srmarquinho.github.io/lil-timmy/`** in Chrome on the Pixel 4.
3. Rotate to **Landscape** and tap Chrome menu `⋮` → **Add to Home screen**!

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

## 🎮 Controls (Pixel 4 & Laptop Sim Mode)

- **Pet the robot:** Tap/rub the Pixel 4 forehead or left/right cheeks — or press keys **`1` `2` `3` `4`** on a laptop! Pet 3 times quickly for *love overload* 😍.
- **Test table-edge safety:** Tap **`🛑 Edge`** (or press **`E`**, or say `"table edge"` / `"beira da mesa"`).
- **Switch language:** Tap **`🇬🇧 EN` / `🇧🇷 PT`** (or press **`L`**, or say `"fala português"` / `"speak English"`).
- **Talk or type:** Tap **`🎤`** to speak, or type in the bottom bar.
- **Customise:** Tap **`⚙️`** for robot name, eye colour, voice preset, Gemini API key, family face enrolment, and Bluetooth pairing with the ESP32.

---

## 🗺️ The missions

Each mission ends with something that **works and is fun**. Full checklist: [docs/missions.md](docs/missions.md).

| # | Mission | Needs new hardware? |
|---|---|---|
| 0 | Draw your robot blueprint & pick its name | ✏️ paper |
| 1 | Wake up the face on Pixel 4 / laptop (expressions, petting, edge test) | 📱 / 💻 |
| 2 | Play with voices (`EN` + `PT-BR`) & invent a custom voice | 📱 / 💻 |
| 3 | Add a kid-safe AI brain (free Gemini key or offline buddy) | 📱 + optional key |
| 4 | Teach it to recognise family faces (front camera) | 📱 |
| 5 | Build the LEGO tank chassis & 3D-print the Pixel 4 helmet | 🧱 + 🖨️ Kobra 1 |
| 6 | Flash the ESP32 sketch, wire Geekservos + 3.3 V table-edge sensors | ⚡ ~£25 parts |
| 7 | Pair Pixel 4 ↔ ESP32 over Bluetooth & give voice orders | 🤝 full robot! |
| 8 | Optional extra body petting spots & waving LEGO arms | 🚀 upgrades |

---

## 🧰 Parts (~£25 total!)

You already have the expensive stuff (**Google Pixel 4**, **LEGO**, **Anycubic Kobra 1**)!
Full list: [docs/parts-list.md](docs/parts-list.md) · Wiring: [docs/wiring.md](docs/wiring.md).

- **ESP32 dev board** (~£5)
- **2× Red 2-pin Geekservos + DRV8833 driver** (or 3-pin 360° continuous Geekservos) (~£13)
- **3× IR reflective sensors** (`TCRT5000` / `FC-51`) so it won't fall off tables (~£2.50)
- **4× AA battery holder with switch** + jumper wires (~£5)
- **LEGO Technic tank tracks + sprockets**

---

## 📁 Project structure

```
homemade-ai-robot/
├── index.html                   # Vite HTML entry
├── package.json                 # React + TypeScript + Vite + Vitest scripts
├── tsconfig.json                # Strict TypeScript settings
├── vite.config.ts               # Vite bundler config (base: "./")
├── public/                      # PWA manifest, icon & service worker
├── src/
│   ├── main.tsx                 # React entry point
│   ├── App.tsx                  # Main robot UI & controller
│   ├── types.ts                 # Shared TypeScript types
│   ├── style.css                # Landscape-first dark UI
│   ├── components/              # React UI components
│   │   ├── FaceCanvas.tsx       #   60 FPS animated eyes, mouth & screen petting
│   │   ├── TopHud.tsx           #   status pill, EN/PT, mic, BLE & edge buttons
│   │   ├── ChatBar.tsx          #   speech bubble, chat input & quick chips
│   │   └── SettingsDrawer.tsx   #   name, eye colour, Gemini key, faces & D-pad
│   └── robot/                   # Pure TypeScript robot logic & tests
│       ├── brain.ts             #   kid-safe Gemini AI + bilingual offline buddy
│       ├── commands.ts          #   EN + PT-BR order parser
│       ├── ble.ts               #   Web Bluetooth link to ESP32 (+ sim mode)
│       ├── voice.ts             #   EN + PT-BR speech synthesis + presets
│       ├── ears.ts              #   EN + PT-BR voice recognition
│       ├── vision.ts            #   private on-device front-camera face recognition
│       ├── i18n.ts              #   English & Brazilian Portuguese phrases
│       ├── config.ts            #   default name, colours & voice presets
│       └── __tests__/           #   Vitest unit tests
├── firmware/robot_body/
│   └── robot_body.ino           # ESP32 Arduino sketch (motors + 100 Hz cliff safety)
├── hardware/3d-models/          # OpenSCAD files for Anycubic Kobra 1
├── docs/                        # Missions, parts list & ESP32 wiring
├── scripts/check.py             # Automated typecheck, Vitest, build & BLE checks
├── .github/workflows/
│   └── deploy-pages.yml         # Auto lint, unit tests, build & GitHub Pages deploy
├── .agents/skills/              # AI-assistant skills to help us build
└── AGENTS.md                    # Rules for AI coding assistants
```

---

## 🤝 Building with an AI assistant

This repo includes **skills** in [`.agents/skills/`](.agents/skills) and rules in
[`AGENTS.md`](AGENTS.md). Try asking:

- *"What's our next mission?"*
- *"Teach the robot a new Portuguese and English trick when I say..."*
- *"Help me flash the ESP32 sketch"*
- *"Design a 3D-printed LEGO arm for a Grey 270° Geekservo"*
- *"Help me wire the table-edge sensors"*

---

## ⚠️ Safety & privacy rules

1. 🔌 **Unplug power** (both the USB cable and the AA battery pack) before changing any wires.
2. 🔥 Soldering iron and the 3D printer nozzle/bed are **hot** — grown-up handles hot tools; kid checks pin numbers & tests!
3. 🔋 Use a **4× AA battery pack** (or USB power bank) — **no bare LiPo batteries**.
4. ⚡ Always power ESP32 sensors (`TCRT5000`/`FC-51` & `TTP223`) from **3.3 V**, never 5 V.
5. 🔒 Never put API keys in code or commit `.env`. Keep Gemini keys and family face photos in browser `localStorage` only.
6. 🤖 The AI prompt stays **kind and child-safe** at all times.

---

## 📜 Licence

[MIT](LICENSE) — build your own and share what you make!
