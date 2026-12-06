# 🤖 Homemade AI Robot (Pixel 4 + ESP32 + LEGO Tank)

A family robot built **step by step** by a 10-year-old and their dad, using a
**Google Pixel 4** (in landscape mode running **React + TypeScript + Vite**), a tiny
**ESP32** board, **LEGO Technic tank treads**, **Geekservo** motors, and an
**Anycubic Kobra 1** 3D printer — speaking both **English** and **Brazilian Portuguese (`pt-BR`)**!

> **Our robot's name:** `Lil Timmy` (change `robotName` anytime right in the `⚙️ Settings` drawer or [`src/robot/config.ts`](src/robot/config.ts)!)

---

## ✨ What our robot can do

| Ability | How it works | Mission |
|---|---|---|
| 😊 Facial expressions | Smooth 60 FPS animated eyes & mouth on the Pixel 4 OLED screen | 1 |
| 🫶 React to petting | Tap/pet the Pixel 4 screen (plus optional body touch sensors) | 1 & 8 |
| 🗣️ Change its voice | Voice presets: `normal`, `robot`, `chipmunk`, `giant`, `whisper` | 2 |
| 🌍 Bilingual (`EN` + `PT-BR`) | Understands & speaks English and Brazilian Portuguese | 1–7 |
| 💬 Friendly chats & Q&A | Kid-safe Gemini AI (or built-in offline jokes, facts & math) | 3 |
| 👀 Recognize faces | Pixel 4 front camera (stored privately on the phone!) | 4 |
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
        ESP["⚡ ESP32 (~$6)"]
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

## 🔒 Private GitHub + Local Setup (No Public Website Needed!)

Can you keep this GitHub repo **Private** so people on the internet can't access it? **Yes, 100%!**

- Your GitHub repository can stay **Private**.
- Your **Gemini API key** and **family face photos** are NEVER pushed to GitHub — they live strictly inside your phone/laptop browser's local storage.
- You do **not** need a public website! Serving the built `dist/` folder at `http://localhost:8000` is treated as a secure origin by Chrome, so **Camera, Microphone, Speaker, and Web Bluetooth** all work privately at home.

### 🚀 Option A — Develop tonight on your laptop (100% private)

```bash
cd homemade-ai-robot
npm install
npm run dev
```

Open **`http://localhost:5173`** in Google Chrome!

### 📱 Option B — Run privately on your Google Pixel 4

1. **Quick USB testing from your laptop:** run `npm run dev` on your laptop, plug in the Pixel 4 via USB, and run:
   ```bash
   adb reverse tcp:5173 tcp:5173
   ```
   Then open **`http://localhost:5173`** in Chrome on the Pixel 4!
2. **Standalone on the Pixel 4 (no laptop needed!):**
   Build the static app (`npm run build`), then serve `dist/` in **Termux** on the Pixel 4:
   ```bash
   python3 -m http.server --directory dist 8000
   ```
   Open **`http://localhost:8000`** in Chrome on the Pixel 4, rotate to **Landscape**, and tap Chrome menu `⋮` → **Add to Home screen**!

### 🌐 Option C — Optional GitHub Pages (only if you choose a public repo)

On a free GitHub plan, GitHub Pages requires a public repo. You can deploy the `dist/` folder via GitHub Actions if you ever decide to make it public.

---

## 🎮 Controls (Pixel 4 & Laptop Sim Mode)

- **Pet the robot:** Tap/rub the Pixel 4 forehead or left/right cheeks — or press keys **`1` `2` `3` `4`** on a laptop! Pet 3 times quickly for *love overload* 😍.
- **Test table-edge safety:** Tap **`🛑 Edge`** (or press **`E`**, or say `"table edge"` / `"beira da mesa"`).
- **Switch language:** Tap **`🇬🇧 EN` / `🇧🇷 PT`** (or press **`L`**, or say `"fala português"` / `"speak English"`).
- **Talk or type:** Tap **`🎤`** to speak, or type in the bottom bar.
- **Customize:** Tap **`⚙️`** for robot name, eye color, voice preset, Gemini API key, family face enrollment, and Bluetooth pairing with the ESP32.

---

## 🗺️ The missions

Each mission ends with something that **works and is fun**. Full checklist: [docs/missions.md](docs/missions.md).

| # | Mission | Needs new hardware? |
|---|---|---|
| 0 | Draw your robot blueprint & pick its name | ✏️ paper |
| 1 | Wake up the face on Pixel 4 / laptop (expressions, petting, edge test) | 📱 / 💻 |
| 2 | Play with voices (`EN` + `PT-BR`) & invent a custom voice | 📱 / 💻 |
| 3 | Add a kid-safe AI brain (free Gemini key or offline buddy) | 📱 + optional key |
| 4 | Teach it to recognize family faces (front camera) | 📱 |
| 5 | Build the LEGO tank chassis & 3D-print the Pixel 4 helmet | 🧱 + 🖨️ Kobra 1 |
| 6 | Flash the ESP32 sketch, wire Geekservos + 3.3 V table-edge sensors | ⚡ ~$30 parts |
| 7 | Pair Pixel 4 ↔ ESP32 over Bluetooth & give voice orders | 🤝 full robot! |
| 8 | Optional extra body petting spots & waving LEGO arms | 🚀 upgrades |

---

## 🧰 Parts (~$30 total!)

You already have the expensive stuff (**Google Pixel 4**, **LEGO**, **Anycubic Kobra 1**)!
Full list: [docs/parts-list.md](docs/parts-list.md) · Wiring: [docs/wiring.md](docs/wiring.md).

- **ESP32 dev board** (~$6)
- **2× Red 2-pin Geekservos + DRV8833 driver** (or 3-pin 360° continuous Geekservos) (~$16)
- **3× IR reflective sensors** (`TCRT5000` / `FC-51`) so it won't fall off tables (~$3)
- **4× AA battery holder with switch** + jumper wires (~$5)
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
│   │   └── SettingsDrawer.tsx   #   name, eye color, Gemini key, faces & D-pad
│   └── robot/                   # Pure TypeScript robot logic & tests
│       ├── brain.ts             #   kid-safe Gemini AI + bilingual offline buddy
│       ├── commands.ts          #   EN + PT-BR order parser
│       ├── ble.ts               #   Web Bluetooth link to ESP32 (+ sim mode)
│       ├── voice.ts             #   EN + PT-BR speech synthesis + presets
│       ├── ears.ts              #   EN + PT-BR voice recognition
│       ├── vision.ts            #   private on-device front-camera face recognition
│       ├── i18n.ts              #   English & Brazilian Portuguese phrases
│       ├── config.ts            #   default name, colors & voice presets
│       └── __tests__/           #   Vitest unit tests
├── firmware/robot_body/
│   └── robot_body.ino           # ESP32 Arduino sketch (motors + 100 Hz cliff safety)
├── hardware/3d-models/          # OpenSCAD files for Anycubic Kobra 1
├── docs/                        # Missions, parts list & ESP32 wiring
├── scripts/check.py             # Automated typecheck, Vitest, build & BLE checks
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
- *"Design a 3D-printed LEGO arm for a Gray 270° Geekservo"*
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

## 📜 License

[MIT](LICENSE) — build your own and share what you make!
