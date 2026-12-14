# 🗺️ Robot Missions

Each mission ends with something that works! Tick the boxes as you go.
🧒 = kid job · 👨 = dad job · 🤝 = together

---

## Mission 0 — Design your robot ✏️
**Goal:** Draw a blueprint so we know what our LEGO tank robot looks like and who it is.

- [ ] 🧒 Draw the robot from the front and the side (wide Pixel 4 face on top, LEGO tank tracks on the bottom!)
- [ ] 🧒 Pick a name (named `Lil Timmy`!) and choose an eye colour!
- [ ] 🧒 Pick its ears/antennas for the 3D-printed Pixel 4 helmet (cat ears, space antennas, or smooth)
- [ ] 🧒 Write 3 things your robot loves (dinosaurs? rockets? futebol?)
- [x] 👨 Create a GitHub repo (`srMarquinho/lil-timmy`) and push this project

**Done when:** the drawing is on the fridge and the repo is safely backed up.

---

## Mission 1 — Wake up the face on your Pixel 4 😊
**Goal:** Bring the robot's face alive in landscape mode — no extra hardware needed!

- [x] 👨 Enable **GitHub Pages** (**Settings → Pages → Source: GitHub Actions**) so Lil Timmy publishes to `https://srmarquinho.github.io/lil-timmy/` (or run `npm run dev` locally)
- [ ] 🤝 Open `https://srmarquinho.github.io/lil-timmy/` in Chrome on the Pixel 4 (landscape!) and tap **Add to Home screen**
- [ ] 🤝 Silence Android's mic restart beep on the Pixel 4: press a **Volume button** → **`⋯`** → set **Ring & notification volume** to **0** while keeping **Media volume** up (or enable **Do Not Disturb** with **Media sounds** ON)
- [ ] 🧒 Tap the forehead & cheeks to pet it! Pet 3 times quickly for 😍 *love overload*
- [ ] 🧒 Tap **`🛑 Edge`** (or press **`E`**) to pretend the robot spotted a table edge!
- [ ] 🧒 Tap **`🇬🇧 EN` / `🇧🇷 PT`** and try `cara de surpreso`, `make a sleepy face`, `dança`

**Done when:** the Pixel 4 screen giggles when you pet it and acts surprised at the simulated table edge.

---

## Mission 2 — Silly voices in English & Portuguese 🗣️
**Goal:** Make the robot talk out loud and switch voices!

- [ ] 🧒 Open `⚙️ Settings` and test all 5 voices: `normal`, `robot`, `chipmunk`, `giant`, `whisper`
- [ ] 🧒 Try voice commands: `"use your chipmunk voice"`, `"voz de gigante"`, `"fala português"`, `"speak English"`
- [ ] 🧒 Challenge: open [`src/robot/config.ts`](../src/robot/config.ts) and invent a brand-new voice preset (adjust `pitch` and `rate`)!

**Done when:** the robot tells you a joke in a silly voice in both English and Brazilian Portuguese.

---

## Mission 3 — A kid-safe AI brain 🧠
**Goal:** Let the robot answer real questions!

- [ ] 👨 Get a free Gemini API key at https://aistudio.google.com/apikey
- [ ] 🤝 Open `⚙️ Settings` on the Pixel 4 and paste the key (it stays **only** on the phone, never in GitHub!)
- [ ] 🧒 Ask 10 fun questions in English and Brazilian Portuguese! Which answer was funniest?
- [ ] 🤝 Read `buildSystemPrompt` in [`src/robot/brain.ts`](../src/robot/brain.ts) together — see how we keep answers kid-safe!

**Done when:** the robot answers your own wild science or dinosaur question out loud.

---

## Mission 4 — Recognise family faces 👀
**Goal:** The Pixel 4 front camera spots who is talking to it.

- [ ] 🤝 Open `⚙️ Settings → Family Faces`, allow camera access, type a name, and tap **Save Face** 3–4 times from slightly different angles
- [ ] 🤝 Enrol everyone in the family!
- [ ] 🧒 Walk in front of the Pixel 4 and ask `"who am I?"` or `"quem sou eu?"`

**Done when:** the robot greets each family member by name!

> 🔒 Face data stays inside your Pixel 4's browser storage (`localStorage`) and is never sent anywhere.

---

## Mission 5 — Build the LEGO `16×16` "Sandwich Tank" & Pixel 4 Head 🧱🖨️
**Goal:** Build a rock-solid **100% LEGO Sandwich Tank** around the **`16×16` Medium Azure plate (`91405`, 128 × 128 mm)** — tracks and Red Geekservos tucked underneath, electronics under a colourful lift-off LEGO roof on top, and the Pixel 4 face up front!

- [ ] 🧒 **Undercarriage frame:** Flip the **`16×16` plate (`91405`)** upside down. Snap a **1-brick-tall row** of standard LEGO bricks from home along the left and right edges (gives headroom for the motors!), then snap your **2× `3703` (`1×16` Technic bricks)** right onto those brick rows.
- [ ] 🤝 **Rear drive motors & sprockets (zero-binding trick!):** Slide a **Brown `59443` `2L` joiner** onto each flat **Red Geekservo's** white shaft and push a **Black `3706` `6L` axle** out through **Hole 2** of the `1×16` side rail *first* so the axle sits dead-centre and spins freely! While holding each motor in that exact spot (add a thin LEGO shim if there's a small gap), **👨 Dad** secures the flat sides of both Geekservos to the underside of the `16×16` plate with **hot glue** *(grown-up job — glue gun is hot!)*. Once cool, slide on the rear **`57519` sprockets** and lock them with **Light Bluish Grey `3713` bushes**.
- [ ] 🧒 **Front idlers & tank treads:** Count **12 holes forward (Hole 14, 96 mm)** and mount the front **`57519` sprockets** on the other **2× `3706` `6L` axles** with a **`3713` bush** on both the inside and outside of each wheel. Click **25× `57518` track links** per side (50 used, 4 spares!) and wrap them over the sprockets.
- [ ] 🧒 **Pixel 4 Head (front 4 studs):** Either build a **100% LEGO tilted phone cradle** directly onto the front studs of the `16×16` plate, **or** 3D-print [`pixel4_lego_helmet.scad`](../hardware/3d-models/pixel4_lego_helmet.scad) on the **Anycubic Kobra 1** (measure `case_extra`, pick `ears = "cat"`, `"antennas"`, or `"none"`, 0.20 mm layers, 3 walls, 20% gyroid, back flat on bed, no supports) — its `12×2` stud base snaps straight onto the `16×16` plate with **zero Technic pins**!
- [ ] 🧒 **Engine bay & colourful lift-off roof (back 12 studs):** Place the **4× AA battery pack** in the back-centre inside a 1-brick LEGO fence (counterbalances the Pixel 4!), tuck the **mini breadboard + motor driver** and **ESP32** (USB facing out the back) beside it, and build a **colourful lift-off LEGO roof** over the electronics.
- [ ] 🤝 **Cliff sensors (5–10 mm off table):** Hang **3× 2-brick-tall LEGO "legs"** under the `16×16` plate (front-left, front-right, and back-centre between the motors) and zip-tie/rubber-band the **3× `TCRT5000` IR cliff sensors** face-down so their IR LEDs hover **5–10 mm** above the table.

**Done when:** the Pixel 4 sits snugly sideways on the front of the `16×16` LEGO Sandwich Tank, the treads roll smoothly, and the colourful LEGO roof lifts off cleanly to reach the electronics!

---

## Mission 6 — Flash the ESP32 & test Table-Edge Safety ⚡🛑
**Goal:** Wake up the "spinal cord" and prove it will NEVER drive off a table.

- [ ] 👨 Install Arduino IDE + ESP32 board support and upload [`firmware/robot_body/robot_body.ino`](../firmware/robot_body/robot_body.ino)
- [ ] 👨 Unplug power! Wire the DRV8833 + Geekservos + 4× AA batteries + 3× **3.3 V** IR cliff sensors ([wiring.md](wiring.md))
- [ ] 🧒 Calibrate each IR sensor with a tiny screwdriver over the edge of a book: LED **ON** over the table, **OFF** over thin air
- [ ] 👨 Open Arduino Serial Monitor (115200 baud) and type `TEST` to verify all 3 cliff sensors read cleanly
- [ ] 🤝 **Table-edge test!** Dad stands with hands ready to catch while you type `FWD` — the tank MUST brake, back up, and turn away at the edge!

**Done when:** the tank stops itself at the table edge 5 times in a row without Dad having to catch it!

---

## Mission 7 — Connect Bluetooth & drive by voice 📡🚗
**Goal:** Pixel 4 + ESP32 become one wireless robot!

- [ ] 🤝 Power on the robot body, tap **`📡 Body`** on the Pixel 4, and choose **`HomemadeRobot`**
- [ ] 🧒 Try voice orders in English & Portuguese: `"go forward"`, `"vai pra frente"`, `"turn left"`, `"gira"`, `"dance"`, `"dança"`, `"stop"`, `"para"`!
- [ ] 🧒 Drive it toward the edge of the table (with Dad spotting!) and watch the Pixel 4 face turn 😮 `surprised` when the ESP32 catches the edge!

**Done when:** you drive and dance the robot using only your voice!

---

## Mission 8 — Wall-Bump Sonar, Extra Petting & Upgrades 🚀
Pick whatever sounds most fun next:

- [ ] 🤝 Add a **3.3 V ultrasonic wall sensor (`HC-SR04P` / `RCWL-1601`)** on the front (`GPIO 13` / `14`, see [wiring.md](wiring.md)) so Lil Timmy brakes **15 cm** before walls, backs up, and turns away! Test it first in the browser with **`Test Wall`** (or press **`W`**).
- [ ] 👨 Wire 2× TTP223 touch sensors (3.3 V) tucked right under a flat tile on the LEGO roof (`GPIO 26` & `27`) for secret petting spots!
- [ ] 🤝 Add a **Grey 270° Geekservo** on an unused GPIO pin for waving LEGO Technic arms!
- [ ] 🧒 Invent a brand-new bilingual voice trick in `src/robot/commands.ts` + `src/robot/i18n.ts`
- [ ] 🧒 Teach the robot a "Simon Says" / "O Mestre Mandou" game
- [ ] 🧒 Add a bedtime story mode in Portuguese & English
