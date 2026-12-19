# 🔌 Wiring (ESP32 + Geekservos + Table-Edge & Wall Sensors)

> ⚠️ **Always unplug BOTH power sources** (USB cable AND AA battery switch OFF) before changing any wires!

All pin numbers below match [`firmware/robot_body/robot_body.ino`](../firmware/robot_body/robot_body.ino).

> 🖼️ **Interactive Visual Wiring Diagram:** Open [`docs/wiring-diagram.html`](./wiring-diagram.html) in your browser for the colour-coded White Mini Breadboard + TB6612FNG diagram with step-by-step wire highlighting and a tickable Kid & Dad checklist (works 100% offline!).

## Overview

```mermaid
flowchart LR
    PB["5V USB Power Bank"] -- "USB" --> ESP["ESP32 Dev Board"]
    AA["4x AA Batteries"] -- "VM (+6V)" --> DRV["TB6612FNG Motor Driver"]
    AA -- "GND (shared!)" --> ESP
    ESP -- "3.3V (VCC + STBY) + GPIO 16,17,18,19,21,22" --> DRV
    DRV --> ML["Left Geekservo (Tank Track)"]
    DRV --> MR["Right Geekservo (Tank Track)"]
    ESP -- "3.3V + GPIO 32, 33, 25" --> Cliff["3x IR Table-Edge Sensors"]
    ESP -- "3.3V + GPIO 13, 14" --> Wall["Front Ultrasonic Wall Sensor (3.3V)"]
    ESP -- "3.3V + GPIO 26, 27" --> Touch["2x TTP223 Touch (optional)"]
```

🧒 *Why two power packs?* Tank tracks work hard when turning. If motors drink from the
ESP32's power, the ESP32 gets "hungry" and restarts. Keeping AA batteries just for the
motors (with a **shared GND wire** so they speak the same electrical language) makes everything rock-solid!

---

## 1. Motors — Option 1 (Default): Red 2-pin Geekservos + TB6612FNG

Uses `#define MOTOR_MODE MOTOR_MODE_TB6612` (default in `robot_body.ino`).

| TB6612FNG pin | Connect to |
|---|---|
| `VM` | 4× AA battery pack **+** (via switch) |
| `VCC` | ESP32 **`3.3V`** (logic power) |
| `STBY` | ESP32 **`3.3V`** (wakes up the driver!) |
| `GND` *(any GND pin)* | 4× AA battery pack **−** **AND** an ESP32 `GND` pin (common ground!) |
| `AIN1` | ESP32 **`GPIO 16`** (Left forward) |
| `AIN2` | ESP32 **`GPIO 17`** (Left backward) |
| `PWMA` | ESP32 **`GPIO 21`** (Left speed) |
| `BIN1` | ESP32 **`GPIO 18`** (Right forward) |
| `BIN2` | ESP32 **`GPIO 19`** (Right backward) |
| `PWMB` | ESP32 **`GPIO 22`** (Right speed) |
| `AO1` / `AO2` | Left Red Geekservo (2 wires) |
| `BO1` / `BO2` | Right Red Geekservo (2 wires) |

*If a track spins the wrong way:* unplug power and swap that motor's two wires (or swap its two direction pin numbers in `robot_body.ino`).

### Option 2 (Alternative): Red 2-pin Geekservos + DRV8833
Set `#define MOTOR_MODE MOTOR_MODE_DRV8833` at the top of `robot_body.ino`:
- `VCC`/`VM` → 4× AA **+**, `GND` → 4× AA **−** + ESP32 `GND`, `EEP`/`SLP` → ESP32 **`3.3V`**
- `IN1`/`IN2` → `GPIO 16`/`17` (Left), `IN3`/`IN4` → `GPIO 18`/`19` (Right)
- `OUT1`/`OUT2` → Left Geekservo, `OUT3`/`OUT4` → Right Geekservo

### Option 3 (Alternative): 3-pin 360° Continuous Geekservos (no driver board)
Set `#define MOTOR_MODE MOTOR_MODE_SERVO360` at the top of `robot_body.ino`:
- Left servo signal (orange/yellow) → **`GPIO 16`**, Right servo signal → **`GPIO 18`**
- Servo `+` (red) → **4× AA battery pack +**, Servo `−` (brown/black) → **4× AA − AND ESP32 `GND`**

---

## 2. Table-Edge (Cliff) IR Sensors (`TCRT5000` / `FC-51`) — **3.3 V ONLY!**

Think of IR edge sensors as **tiny invisible torches pointing down at the table**.
When the table is underneath, the light bounces back! When a corner reaches empty air,
the bounce disappears — and the ESP32 hits the brakes in **10 milliseconds**.

| Sensor position | Module `OUT` / `D0` → | `VCC` | `GND` |
|---|---|---|---|
| `front_left` | ESP32 **`GPIO 32`** | **`3.3V`** | `GND` |
| `front_right` | ESP32 **`GPIO 33`** | **`3.3V`** | `GND` |
| `back` *(recommended for tanks!)* | ESP32 **`GPIO 25`** | **`3.3V`** | `GND` |

### Tank calibration tips 🛑
- Mount the 3 `TCRT5000` sensors face-down on 3 short 2-brick LEGO legs hanging under the `16×16` plate (front-left, front-right, and rear-centre between the Geekservos) so their IR LEDs hover **5–10 mm** above the table.
- Turn the tiny blue screw (potentiometer) on each board until its indicator LED stays **ON** over the table and snaps **OFF** over thin air.
- Open Arduino Serial Monitor (`115200` baud) and type **`TEST`** to watch live readings. If `table` and `EDGE` are swapped, flip `#define CLIFF_ACTIVE_HIGH` (`true` ↔ `false`) in `robot_body.ino`.
- **Heads-up:** Very dark matte black tables absorb IR light and look like a cliff to IR sensors!

---

## 3. Front Ultrasonic Wall Sensor (`HC-SR04P` / `RCWL-1601`) — **3.3 V ONLY!**

Think of the ultrasonic sensor like a **bat's echolocation**: one round "eye" sends out a tiny
invisible sound ping, and the other listens for the echo bouncing off a wall, chair, or LEGO tower!
When a wall is closer than **15 cm** (`WALL_STOP_CM`), the ESP32 slams the brakes, backs up gently
(while still checking the back cliff sensor!), turns away, and sends `BUMP:front:<cm>` to the Pixel 4.

> ⚠️ **Important 3.3 V check:** Use a **3.3 V-compatible** ultrasonic module (`HC-SR04P` or `RCWL-1601`) powered from the ESP32's **`3.3V`** pin. Never wire an old **5 V-only** `HC-SR04` `ECHO` pin directly to an ESP32 GPIO (5 V can damage the ESP32!).

| Ultrasonic pin | Connect to |
|---|---|
| `VCC` | ESP32 **`3.3V`** |
| `GND` | ESP32 **`GND`** |
| `TRIG` | ESP32 **`GPIO 13`** |
| `ECHO` | ESP32 **`GPIO 14`** |

### Wall sensor mounting & test tips 🧱
- Mount the two round "eyes" facing straight forward on the front of the LEGO tank deck (just below the Pixel 4 chin, with nothing blocking the front).
- Don't have the sensor plugged in yet? No problem — the ESP32 uses `INPUT_PULLDOWN` on `GPIO 14` so everything else keeps working normally!
- Open Arduino Serial Monitor (`115200` baud) and type **`TEST`**, then hold your hand in front of the sensor to watch the live centimetre readout switch from `(clear)` to `(WALL!)` below **15 cm**.

---

## 4. Optional Extra Body Touch Spots (`TTP223`) — **3.3 V ONLY!**

Your Pixel 4 touchscreen already gives you head & cheek petting! To add petting spots on the LEGO body:

| Spot | TTP223 `I/O` → | `VCC` | `GND` |
|---|---|---|---|
| `back` | ESP32 **`GPIO 26`** | **`3.3V`** | `GND` |
| `side` | ESP32 **`GPIO 27`** | **`3.3V`** | `GND` |
