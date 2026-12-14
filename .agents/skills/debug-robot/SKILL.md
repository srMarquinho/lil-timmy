---
name: debug-robot
description: >-
  Troubleshoot Pixel 4 Chrome mic/camera/Web Bluetooth issues, EN/PT-BR voices,
  LEGO tank Geekservo direction, or table-edge cliff sensor calibration. Use
  when something on the robot misbehaves.
---

# Debug the Robot

Stay cheerful — every real robot builder hits bugs! Test one piece at a time.

## Quick Diagnostics

1. **Run the automated check first:**
   `python3 scripts/check.py`
2. **Open the app in the browser to debug live when necessary:**
   - Start the dev server (`npm run dev`, if not already running) and open `http://localhost:5173/` in the browser to reproduce UI, face/expression, settings, caption, or runtime issues directly and inspect on-screen messages and console errors.
   - **Built-in webview caveat:** Embedded Chromium webviews do not include Google's Speech Recognition service (`SpeechRecognition` fails with a `network` error) or Web Bluetooth hardware access. Test microphone wake-words (`"Hey, {robot name}"`) and BLE in real **Google Chrome** on Mac or Pixel 4.
3. **Check the problem area:**
   - **Camera, mic, or Bluetooth blocked on Pixel 4:** Chrome requires `https://` OR `http://localhost:...` (not `file://` and not plain `http://192.168...`). Open the live HTTPS GitHub Pages site (`https://srmarquinho.github.io/lil-timmy/`), or for local dev use `adb reverse tcp:5173 tcp:5173` with `npm run dev` / serve `dist/` in Termux on `http://localhost:8000`.
   - **Phone beeps / chimes repeatedly while the mic is listening on Pixel 4:** Android's speech service plays a system chime whenever `SpeechRecognition` restarts and websites cannot mute it. Turn **Ring & notification volume** down to **0** while keeping **Media volume** up (Lil Timmy speaks via Media volume), or turn on **Do Not Disturb** with **Settings → Sound & vibration → Do Not Disturb → Alarms & other interruptions → Media sounds** enabled.
   - **Web Bluetooth doesn't find `HomemadeRobot`:** Make sure Android **Bluetooth** and **Location** are enabled for Chrome, the ESP32 is powered, and the Serial Monitor says `Advertising BLE as 'HomemadeRobot'`.
   - **No Portuguese voice / wrong accent:** On Android Pixel 4, open **Settings → System → Languages / Text-to-speech output** and make sure Google Speech Recognition & Synthesis has **Portuguese (Brazil)** downloaded.
   - **Tank spins instead of driving straight (or drives backward):** Unplug power and swap the two wires on the backward motor (or swap its two pin numbers in `robot_body.ino`).
   - **Table-edge sensor always says `EDGE!` or never stops:**
     - Run `TEST` in Arduino Serial Monitor (`115200` baud).
     - Adjust the blue screw on the IR sensor until LED is **ON** over the table and **OFF** over thin air.
     - If `table` and `EDGE!` are inverted, flip `CLIFF_ACTIVE_HIGH` (`true` ↔ `false`) in `robot_body.ino`.
     - Remember matte black tables absorb IR light!
   - **3-pin 360° Geekservo slowly creeps on STOP:** Tune the `1500.0f` centre pulse microsecond value slightly in `setTrackSpeed()` in `robot_body.ino`.
4. **Validate:** Re-run `python3 scripts/check.py` after any code change.
