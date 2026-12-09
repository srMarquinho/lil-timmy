/*
 * Homemade AI Robot — ESP32 "Spinal Cord" Firmware
 * Controls: LEGO Tank Geekservos + 3x IR Table-Edge Cliff Sensors + Optional TTP223 Touch + BLE!
 *
 * Uses built-in ESP32 Arduino Core BLE libraries (no extra BLE library install needed).
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// ============================================================
// 1. CHOOSE YOUR GEEKSERVO MOTOR DRIVER TYPE
// ============================================================
#define MOTOR_MODE_TB6612   1   // Default: 2x Red 2-pin Geekservos + TB6612FNG driver
#define MOTOR_MODE_DRV8833  2   // Alternative: 2x Red 2-pin Geekservos + DRV8833 driver
#define MOTOR_MODE_SERVO360 3   // Alternative: 2x 3-pin 360-degree continuous Geekservos
#define MOTOR_MODE MOTOR_MODE_TB6612

// Motor pins (ESP32 GPIO)
const int PIN_L_FWD = 16;   // TB6612 AIN1 / DRV8833 IN1 / Left SERVO360 signal
const int PIN_L_BWD = 17;   // TB6612 AIN2 / DRV8833 IN2
const int PIN_R_FWD = 18;   // TB6612 BIN1 / DRV8833 IN3 / Right SERVO360 signal
const int PIN_R_BWD = 19;   // TB6612 BIN2 / DRV8833 IN4
const int PIN_L_PWM = 21;   // TB6612 PWMA (speed PWM for left track)
const int PIN_R_PWM = 22;   // TB6612 PWMB (speed PWM for right track)

// Speed for TB6612FNG / DRV8833 (0 to 255)
const int DRIVE_SPEED = 190;

// ============================================================
// 2. TABLE-EDGE (CLIFF) IR SENSORS (3.3 V ONLY!)
// ============================================================
const int PIN_CLIFF_FL   = 32;  // Front-left IR sensor
const int PIN_CLIFF_FR   = 33;  // Front-right IR sensor
const int PIN_CLIFF_BACK = 25;  // Back IR sensor

// Set true if sensor outputs HIGH (1) over thin air (most TCRT5000 / FC-51 modules).
// If yours reads EDGE! on the table and table over thin air, change this to false.
#define CLIFF_ACTIVE_HIGH true

// ============================================================
// 3. OPTIONAL EXTRA BODY TOUCH SPOTS (TTP223, 3.3 V ONLY!)
// ============================================================
const int PIN_TOUCH_BACK = 26;
const int PIN_TOUCH_SIDE = 27;

// ============================================================
// 4. BLUETOOTH LE (MUST MATCH app/ble.js!)
// ============================================================
#define BLE_DEVICE_NAME "HomemadeRobot"
#define SERVICE_UUID    "19b10000-e8f2-537e-4f6c-d104768a1214"
#define CMD_CHAR_UUID   "19b10001-e8f2-537e-4f6c-d104768a1214"
#define EVT_CHAR_UUID   "19b10002-e8f2-537e-4f6c-d104768a1214"

BLECharacteristic* pCmdChar = nullptr;
BLECharacteristic* pEvtChar = nullptr;
bool bleConnected = false;

// Movement state machine (non-blocking so 100 Hz cliff checks NEVER pause!)
enum MoveDir { DIR_NONE, DIR_FWD, DIR_BACK, DIR_TURN };
MoveDir currentDir = DIR_NONE;
unsigned long moveUntilMs = 0;

// Dance sequence steps
bool dancing = false;
int danceStep = 0;

// Debounce / cooldown timers
unsigned long lastCliffNotifyMs = 0;
unsigned long lastTouchBackMs   = 0;
unsigned long lastTouchSideMs   = 0;

// Forward declarations
void stopMotors();
void handleCommand(String cmd);

void notifyBrain(const String& msg) {
  Serial.println("[BLE -> Brain] " + msg);
  if (bleConnected && pEvtChar != nullptr) {
    pEvtChar->setValue(msg.c_str());
    pEvtChar->notify();
  }
}

// --- Motor helpers ---
void setupMotors() {
#if MOTOR_MODE == MOTOR_MODE_TB6612
  pinMode(PIN_L_FWD, OUTPUT);
  pinMode(PIN_L_BWD, OUTPUT);
  pinMode(PIN_R_FWD, OUTPUT);
  pinMode(PIN_R_BWD, OUTPUT);
  pinMode(PIN_L_PWM, OUTPUT);
  pinMode(PIN_R_PWM, OUTPUT);
#elif MOTOR_MODE == MOTOR_MODE_DRV8833
  pinMode(PIN_L_FWD, OUTPUT);
  pinMode(PIN_L_BWD, OUTPUT);
  pinMode(PIN_R_FWD, OUTPUT);
  pinMode(PIN_R_BWD, OUTPUT);
#else
  // 50 Hz servo PWM using ESP32 LEDC
  ledcAttach(PIN_L_FWD, 50, 16);
  ledcAttach(PIN_R_FWD, 50, 16);
#endif
  stopMotors();
}

void setTrackSpeed(int left, int right) {
  // left / right range: -255 (full reverse) to +255 (full forward)
#if MOTOR_MODE == MOTOR_MODE_TB6612
  // Left track (AIN1 / AIN2 / PWMA) — HIGH/HIGH = instant short-brake at table edges!
  if (left > 0) {
    digitalWrite(PIN_L_FWD, HIGH);
    digitalWrite(PIN_L_BWD, LOW);
    analogWrite(PIN_L_PWM, left);
  } else if (left < 0) {
    digitalWrite(PIN_L_FWD, LOW);
    digitalWrite(PIN_L_BWD, HIGH);
    analogWrite(PIN_L_PWM, -left);
  } else {
    digitalWrite(PIN_L_FWD, HIGH);
    digitalWrite(PIN_L_BWD, HIGH);
    analogWrite(PIN_L_PWM, 0);
  }

  // Right track (BIN1 / BIN2 / PWMB)
  if (right > 0) {
    digitalWrite(PIN_R_FWD, HIGH);
    digitalWrite(PIN_R_BWD, LOW);
    analogWrite(PIN_R_PWM, right);
  } else if (right < 0) {
    digitalWrite(PIN_R_FWD, LOW);
    digitalWrite(PIN_R_BWD, HIGH);
    analogWrite(PIN_R_PWM, -right);
  } else {
    digitalWrite(PIN_R_FWD, HIGH);
    digitalWrite(PIN_R_BWD, HIGH);
    analogWrite(PIN_R_PWM, 0);
  }
#elif MOTOR_MODE == MOTOR_MODE_DRV8833
  analogWrite(PIN_L_FWD, left > 0 ? left : 0);
  analogWrite(PIN_L_BWD, left < 0 ? -left : 0);
  analogWrite(PIN_R_FWD, right > 0 ? right : 0);
  analogWrite(PIN_R_BWD, right < 0 ? -right : 0);
#else
  // Map -255..255 to ~1000us..2000us (1500us = stop) for 50 Hz 16-bit PWM
  auto toDuty = [](int spd) -> uint32_t {
    float us = 1500.0f + (spd / 255.0f) * 500.0f;
    return (uint32_t)((us / 20000.0f) * 65535.0f);
  };
  ledcWrite(PIN_L_FWD, toDuty(left));
  ledcWrite(PIN_R_FWD, toDuty(-right)); // mirrored right-side servo
#endif
}

void stopMotors() {
  currentDir = DIR_NONE;
  moveUntilMs = 0;
  dancing = false;
  setTrackSpeed(0, 0);
}

// --- Table-edge (cliff) safety ---
bool isCliff(int pin) {
  int val = digitalRead(pin);
  return CLIFF_ACTIVE_HIGH ? (val == HIGH) : (val == LOW);
}

void escapeFromCliff(bool fl, bool fr, bool bk) {
  stopMotors();

  String side = "front_both";
  if (fl && !fr) side = "front_left";
  else if (fr && !fl) side = "front_right";
  else if (bk && !fl && !fr) side = "back";

  notifyBrain("CLIFF:" + side);

  // Quick safe reflex away from the edge
  if (fl || fr) {
    if (!isCliff(PIN_CLIFF_BACK)) {
      setTrackSpeed(-150, -150);
      delay(240);
    }
    // Turn away from the edge side
    if (fl && !fr) setTrackSpeed(160, -160);
    else setTrackSpeed(-160, 160);
    delay(420);
  } else if (bk) {
    if (!isCliff(PIN_CLIFF_FL) && !isCliff(PIN_CLIFF_FR)) {
      setTrackSpeed(140, 140);
      delay(220);
    }
  }
  setTrackSpeed(0, 0);
}

// --- BLE Callbacks ---
class RobotServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer* pServer) override {
    bleConnected = true;
    Serial.println("[BLE] Robot brain connected!");
  }
  void onDisconnect(BLEServer* pServer) override {
    bleConnected = false;
    stopMotors();
    Serial.println("[BLE] Disconnected — advertising again.");
    BLEDevice::startAdvertising();
  }
};

class CommandCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic* pChar) override {
    String val = String(pChar->getValue().c_str());
    val.trim();
    if (val.length() > 0) {
      handleCommand(val);
    }
  }
};

void startTimedMove(int left, int right, MoveDir dir, unsigned long ms) {
  // Never even start moving toward an edge!
  if ((dir == DIR_FWD || dir == DIR_TURN) && (isCliff(PIN_CLIFF_FL) || isCliff(PIN_CLIFF_FR))) {
    escapeFromCliff(isCliff(PIN_CLIFF_FL), isCliff(PIN_CLIFF_FR), false);
    return;
  }
  if (dir == DIR_BACK && isCliff(PIN_CLIFF_BACK)) {
    escapeFromCliff(false, false, true);
    return;
  }
  currentDir = dir;
  moveUntilMs = millis() + ms;
  setTrackSpeed(left, right);
}

void handleCommand(String cmd) {
  cmd.toUpperCase();
  cmd.trim();
  Serial.println("[CMD] " + cmd);

  if (cmd == "STOP") {
    stopMotors();
  } else if (cmd == "FWD") {
    dancing = false;
    startTimedMove(DRIVE_SPEED, DRIVE_SPEED, DIR_FWD, 900);
  } else if (cmd == "BACK") {
    dancing = false;
    startTimedMove(-DRIVE_SPEED, -DRIVE_SPEED, DIR_BACK, 900);
  } else if (cmd == "LEFT") {
    dancing = false;
    startTimedMove(-DRIVE_SPEED, DRIVE_SPEED, DIR_TURN, 550);
  } else if (cmd == "RIGHT") {
    dancing = false;
    startTimedMove(DRIVE_SPEED, -DRIVE_SPEED, DIR_TURN, 550);
  } else if (cmd == "SPIN") {
    dancing = false;
    startTimedMove(DRIVE_SPEED, -DRIVE_SPEED, DIR_TURN, 1100);
  } else if (cmd == "DANCE") {
    dancing = true;
    danceStep = 0;
    moveUntilMs = 0;
  } else if (cmd == "TEST") {
    Serial.printf(
      "Cliff -> FL:%s FR:%s BACK:%s | Touch -> BACK:%d SIDE:%d\n",
      isCliff(PIN_CLIFF_FL) ? "EDGE!" : "table",
      isCliff(PIN_CLIFF_FR) ? "EDGE!" : "table",
      isCliff(PIN_CLIFF_BACK) ? "EDGE!" : "table",
      digitalRead(PIN_TOUCH_BACK),
      digitalRead(PIN_TOUCH_SIDE)
    );
  }
}

void setup() {
  Serial.begin(115200);
  Serial.println("\n🤖 Homemade AI Robot ESP32 booting...");

  pinMode(PIN_CLIFF_FL, INPUT);
  pinMode(PIN_CLIFF_FR, INPUT);
  pinMode(PIN_CLIFF_BACK, INPUT);
  pinMode(PIN_TOUCH_BACK, INPUT);
  pinMode(PIN_TOUCH_SIDE, INPUT);

  setupMotors();

  BLEDevice::init(BLE_DEVICE_NAME);
  BLEServer* pServer = BLEDevice::createServer();
  pServer->setCallbacks(new RobotServerCallbacks());

  BLEService* pService = pServer->createService(SERVICE_UUID);
  pCmdChar = pService->createCharacteristic(
    CMD_CHAR_UUID,
    BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR
  );
  pCmdChar->setCallbacks(new CommandCallbacks());

  pEvtChar = pService->createCharacteristic(
    EVT_CHAR_UUID,
    BLECharacteristic::PROPERTY_NOTIFY
  );
  pEvtChar->addDescriptor(new BLE2902());

  pService->start();
  BLEAdvertising* pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(true);
  BLEDevice::startAdvertising();

  Serial.println("Ready! Advertising BLE as 'HomemadeRobot'. Type TEST, FWD, STOP in Serial Monitor.");
}

void loop() {
  unsigned long now = millis();

  // 1. Check Serial Monitor commands for easy USB testing
  if (Serial.available()) {
    String line = Serial.readStringUntil('\n');
    handleCommand(line);
  }

  // 2. 100 Hz Table-Edge (Cliff) Safety Check — ALWAYS active!
  bool fl = isCliff(PIN_CLIFF_FL);
  bool fr = isCliff(PIN_CLIFF_FR);
  bool bk = isCliff(PIN_CLIFF_BACK);

  if ((currentDir == DIR_FWD || currentDir == DIR_TURN || dancing) && (fl || fr)) {
    escapeFromCliff(fl, fr, false);
  } else if (currentDir == DIR_BACK && bk) {
    escapeFromCliff(false, false, true);
  } else if (currentDir == DIR_NONE && (fl || fr || bk) && (now - lastCliffNotifyMs > 3000)) {
    lastCliffNotifyMs = now;
    String side = (fl || fr) ? (fl && !fr ? "front_left" : (fr && !fl ? "front_right" : "front_both")) : "back";
    notifyBrain("CLIFF:" + side);
  }

  // 3. Timed move or dance step completion
  if (dancing && now >= moveUntilMs) {
    danceStep++;
    if (danceStep == 1) startTimedMove(-170, 170, DIR_TURN, 250);
    else if (danceStep == 2) startTimedMove(170, -170, DIR_TURN, 250);
    else if (danceStep == 3) startTimedMove(-170, 170, DIR_TURN, 250);
    else if (danceStep == 4) startTimedMove(170, -170, DIR_TURN, 250);
    else if (danceStep == 5) startTimedMove(190, -190, DIR_TURN, 600);
    else stopMotors();
  } else if (!dancing && currentDir != DIR_NONE && now >= moveUntilMs) {
    stopMotors();
  }

  // 4. Optional body touch spots (TTP223)
  if (digitalRead(PIN_TOUCH_BACK) == HIGH && (now - lastTouchBackMs > 700)) {
    lastTouchBackMs = now;
    notifyBrain("TOUCH:back");
  }
  if (digitalRead(PIN_TOUCH_SIDE) == HIGH && (now - lastTouchSideMs > 700)) {
    lastTouchSideMs = now;
    notifyBrain("TOUCH:side");
  }

  delay(10); // 100 Hz safety loop!
}
