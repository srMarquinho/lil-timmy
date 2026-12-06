---
name: flash-esp32
description: >-
  Guide Dad and kid through installing Arduino IDE, adding ESP32 board support,
  uploading firmware/robot_body/robot_body.ino, testing cliff sensors over USB
  Serial, and pairing with the Pixel 4 over Bluetooth LE.
---

# Flash ESP32 & Pair with Pixel 4 (Mission 6 & 7)

Dad job 👨 for uploading the sketch, Kid job 🧒 for testing sensors & Bluetooth!

## Steps

1. **Install Arduino IDE (Dad job 👨):** Download Arduino IDE 2.x from https://www.arduino.cc/en/software.
2. **Add ESP32 board support:**
   - Open Arduino IDE → **Settings / Preferences** → **Additional Boards Manager URLs**, add:
     `https://espressif.github.io/arduino-esp32/package_esp32_index.json`
   - Open **Tools → Board → Boards Manager**, search `esp32`, and install **esp32 by Espressif Systems**.
3. **Configure & open the sketch:**
   - Open [firmware/robot_body/robot_body.ino](../../../firmware/robot_body/robot_body.ino).
   - Confirm `MOTOR_MODE` (`MOTOR_MODE_DRV8833` for Red 2-pin Geekservos, or `MOTOR_MODE_SERVO360` for 3-pin 360°).
4. **Upload over USB:**
   - Plug the ESP32 into the laptop with a data USB cable.
   - Pick your board (e.g. `ESP32 Dev Module`) and serial port under **Tools**.
   - Click **Upload** (if it pauses at `Connecting...`, hold the tiny `BOOT` button on the ESP32 for 1–2 seconds).
5. **Test before driving:**
   - Open **Tools → Serial Monitor** at **`115200`** baud.
   - Type `TEST` and slide each cliff sensor over a book edge (`table` ↔ `EDGE!`).
   - With Dad ready to catch, test `FWD` toward a table edge!
6. **Pair with Pixel 4:** Unplug USB, power the robot via its battery pack, open the web app in Chrome on the Pixel 4, tap **`📡 Body`**, and select **`HomemadeRobot`**.
