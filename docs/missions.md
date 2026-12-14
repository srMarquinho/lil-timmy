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

## Mission 5 — Build the LEGO Technic Tank, LEGO Roof & 3D-Printed Head 🧱🖨️
**Goal:** Build a sturdy **100% LEGO Technic tank body** with a **colourful lift-off LEGO roof** covering the electronics, topped by a **3D-printed Pixel 4 helmet**! *(You can always upgrade to the full 3D-printed chassis later in Mission 8.)*

- [ ] 🧒 Build the **LEGO Technic tank frame** using the `1×16` Technic bricks (`3703`), `1×4` cross-braces (`3701`), black pins (`2780`), `6L` cross axles (`3706`), and bushes (`3713`) — clip in the **2× Red Geekservos**, slide on the **4× `57519` sprockets**, and wrap the **`57518` tank treads**!
- [ ] 🖨️ Measure the Pixel 4 (with or without case!), check `case_extra` and pick `ears = "cat"`, `"antennas"`, or `"none"` in [`pixel4_lego_helmet.scad`](../hardware/3d-models/pixel4_lego_helmet.scad), then print the helmet on the **Anycubic Kobra 1** (0.20 mm layers, 3 walls, 20% gyroid, back flat on the bed, no supports).
- [ ] 🧒 Snap the **3D-printed Pixel 4 helmet** onto the front of the LEGO Technic frame with black Technic pins (`2780`).
- [ ] 🧒 Build the **colourful lift-off LEGO roof** over the back deck (using your standard LEGO bricks, plates & tiles) to neatly hide the mini breadboard, ESP32, jumper wires, and 4× AA battery pack — leaving a small back slot for the USB cable!
- [ ] 🤝 Attach the **3× `TCRT5000` IR cliff sensors** face-down on the front `1×9` Technic arms (`40490`) and rear cross-bar using cable ties so their IR LEDs point straight down **5–10 mm** above the table.

**Done when:** the Pixel 4 sits snugly sideways in its 3D-printed helmet on top of the LEGO tank, and the colourful LEGO roof lifts off cleanly to reach the electronics!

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

## Mission 8 — Extra body petting & Upgrades 🚀
Pick whatever sounds most fun next:

- [ ] 👨 Wire 2× TTP223 touch sensors (3.3 V) tucked right under a flat tile on the LEGO roof (`GPIO 26` & `27`) for secret petting spots!
- [ ] 🖨️ **Full 3D-Printed Chassis Upgrade:** Print [`tank_chassis.scad`](../hardware/3d-models/tank_chassis.scad) (`fit_test` first, then `all`) on the Anycubic Kobra 1 whenever you want a sleek one-piece 3D-printed tub!
- [ ] 🤝 Add a **Grey 270° Geekservo** on an unused GPIO pin for waving LEGO Technic arms!
- [ ] 🧒 Invent a brand-new bilingual voice trick in `src/robot/commands.ts` + `src/robot/i18n.ts`
- [ ] 🧒 Teach the robot a "Simon Says" / "O Mestre Mandou" game
- [ ] 🧒 Add a bedtime story mode in Portuguese & English
