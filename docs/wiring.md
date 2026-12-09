# 🔌 Wiring (ESP32 + Geekservos + Table-Edge Sensors)

> ⚠️ **Always unplug BOTH power sources** (USB cable AND AA battery switch OFF) before changing any wires!

All pin numbers below match [`firmware/robot_body/robot_body.ino`](../firmware/robot_body/robot_body.ino).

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
- Drop the 3 `TCRT5000` sensors face-down into the built-in under-chassis bays in `tank_chassis.scad` (front-left, front-right, and rear-centre — flush with the tracks and ~6–9 mm above the table, or use the optional `cliff_sensor_lego_mount.scad` arms for extra reach).
- Turn the tiny blue screw (potentiometer) on each board until its indicator LED stays **ON** over the table and snaps **OFF** over thin air.
- Open Arduino Serial Monitor (`115200` baud) and type **`TEST`** to watch live readings. If `table` and `EDGE` are swapped, flip `#define CLIFF_ACTIVE_HIGH` (`true` ↔ `false`) in `robot_body.ino`.
- **Heads-up:** Very dark matte black tables absorb IR light and look like a cliff to IR sensors!

---

## 3. Optional Extra Body Touch Spots (`TTP223`) — **3.3 V ONLY!**

Your Pixel 4 touchscreen already gives you head & cheek petting! To add petting spots on the LEGO body:

| Spot | TTP223 `I/O` → | `VCC` | `GND` |
|---|---|---|---|
| `back` | ESP32 **`GPIO 26`** | **`3.3V`** | `GND` |
| `side` | ESP32 **`GPIO 27`** | **`3.3V`** | `GND` |
