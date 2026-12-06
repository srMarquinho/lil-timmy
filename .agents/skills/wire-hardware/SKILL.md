---
name: wire-hardware
description: >-
  Guide safe wiring of ESP32, Red 2-pin Geekservos + DRV8833 (or 3-pin 360°
  Geekservos), 3.3 V IR table-edge cliff sensors, and optional TTP223 touch
  sensors. Use when connecting electronics or changing ESP32 GPIO pins.
---

# Safe Hardware Wiring Guide (ESP32 + Geekservos + Cliff Sensors)

Always put safety first — explain *why* each wire goes where it does using simple analogies.

## Mandatory Safety Checks

1. **Unplug ALL power** (USB cable AND 4× AA battery switch OFF) before touching any wire.
2. **Never power motors from the ESP32's 3.3 V or VIN pins.** Motors get their own 4× AA battery pack with a **shared GND wire** to the ESP32.
3. **Use 3.3 V (never 5 V)** for all ESP32 sensors (`TCRT5000`/`FC-51` cliff sensors and `TTP223` touch sensors).
4. **Soldering is a Dad job 👨** (hot iron); the kid 🧒 checks GPIO numbers against `docs/wiring.md` and `firmware/robot_body/robot_body.ino`.

## Steps

1. Read [docs/wiring.md](../../../docs/wiring.md) and [firmware/robot_body/robot_body.ino](../../../firmware/robot_body/robot_body.ino) to confirm pins and motor mode (`MOTOR_MODE_DRV8833` vs `MOTOR_MODE_SERVO360`).
2. Remind not to buy Grey 270° Geekservos for tank wheels (those are for waving arms only).
3. Double-check **shared GND** between AA battery pack (−), DRV8833, and ESP32.
4. **Validate:** After plugging in USB only (motors still switched off!), open Serial Monitor at `115200` baud and type `TEST` to verify all 3 cliff sensors over a book edge before doing a table-edge drive test with Dad ready to catch.
