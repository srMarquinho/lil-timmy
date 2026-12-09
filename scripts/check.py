"""Project health check: file hygiene, BLE UUID parity, TypeScript, Vitest, and Vite build."""

from __future__ import annotations

import json
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "README.md",
    "AGENTS.md",
    "LICENSE",
    ".gitignore",
    ".githooks/pre-commit",
    ".github/workflows/deploy-pages.yml",
    "index.html",
    "package.json",
    "tsconfig.json",
    "eslint.config.js",
    "vite.config.ts",
    "public/manifest.json",
    "public/icon.svg",
    "public/sw.js",
    "src/main.tsx",
    "src/App.tsx",
    "src/types.ts",
    "src/style.css",
    "src/components/FaceCanvas.tsx",
    "src/components/TopHud.tsx",
    "src/components/ChatBar.tsx",
    "src/components/SettingsDrawer.tsx",
    "src/robot/config.ts",
    "src/robot/i18n.ts",
    "src/robot/commands.ts",
    "src/robot/brain.ts",
    "src/robot/voice.ts",
    "src/robot/ears.ts",
    "src/robot/vision.ts",
    "src/robot/ble.ts",
    "src/robot/__tests__/commands.test.ts",
    "src/robot/__tests__/config.test.ts",
    "src/robot/__tests__/brain.test.ts",
    "src/robot/__tests__/voice.test.ts",
    "src/robot/__tests__/voiceCache.test.ts",
    "src/robot/__tests__/ble.test.ts",
    "src/robot/__tests__/gestures.test.ts",
    "src/robot/__tests__/topicExpression.test.ts",
    "src/components/__tests__/faceStyles.test.ts",
    "firmware/robot_body/robot_body.ino",
    "hardware/3d-models/README.md",
    "hardware/3d-models/lego.scad",
    "hardware/3d-models/tank_chassis.scad",
    "hardware/3d-models/pixel4_lego_helmet.scad",
    "hardware/3d-models/esp32_lego_plate.scad",
    "hardware/3d-models/cliff_sensor_lego_mount.scad",
    "docs/missions.md",
    "docs/parts-list.md",
    "docs/wiring.md",
    ".agents/skills/next-mission/SKILL.md",
    ".agents/skills/add-robot-ability/SKILL.md",
    ".agents/skills/tune-personality/SKILL.md",
    ".agents/skills/design-3d-part/SKILL.md",
    ".agents/skills/wire-hardware/SKILL.md",
    ".agents/skills/flash-esp32/SKILL.md",
    ".agents/skills/debug-robot/SKILL.md",
    ".agents/skills/keep-code-style/SKILL.md",
]

OBSOLETE_PATHS = [
    "app",
    "manifest.json",
    "sw.js",
    "robot",
    "config.yaml",
    "requirements.txt",
]


def check_files() -> None:
    missing = [p for p in REQUIRED_FILES if not (ROOT / p).exists()]
    assert not missing, f"Missing required files: {missing}"
    leftovers = [p for p in OBSOLETE_PATHS if (ROOT / p).exists()]
    assert not leftovers, f"Obsolete files still present: {leftovers}"
    print(f"OK  Project files verified ({len(REQUIRED_FILES)} files present, zero leftovers)")


def check_manifest() -> None:
    manifest = json.loads((ROOT / "public/manifest.json").read_text(encoding="utf-8"))
    assert manifest.get("orientation") == "landscape", "manifest.json should be landscape!"
    assert manifest.get("display") == "fullscreen", "manifest.json should be fullscreen!"
    assert manifest.get("start_url") == "./", "manifest.json start_url should be relative ('./')!"
    assert manifest.get("scope") == "./", "manifest.json scope should be relative ('./')!"
    print("OK  public/manifest.json valid (landscape + fullscreen + relative subpath scope)")


def check_ble_parity_and_ino() -> None:
    ble_ts = (ROOT / "src/robot/ble.ts").read_text(encoding="utf-8")
    ino = (ROOT / "firmware/robot_body/robot_body.ino").read_text(encoding="utf-8")

    def extract_ts(name: str) -> str:
        m = re.search(rf'export const {name}\s*=\s*"([^"]+)"', ble_ts)
        assert m, f"Could not find {name} in src/robot/ble.ts"
        return m.group(1)

    def extract_ino(name: str) -> str:
        m = re.search(rf'#define\s+{name}\s+"([^"]+)"', ino)
        assert m, f"Could not find #define {name} in robot_body.ino"
        return m.group(1)

    for key in ("BLE_DEVICE_NAME", "SERVICE_UUID", "CMD_CHAR_UUID", "EVT_CHAR_UUID"):
        ts_val = extract_ts(key)
        ino_val = extract_ino(key)
        assert ts_val == ino_val, f"Mismatch for {key}: TS={ts_val} vs INO={ino_val}"

    assert "CLIFF_ACTIVE_HIGH" in ino, "Missing CLIFF_ACTIVE_HIGH safety toggle in .ino"
    assert ino.count("{") == ino.count("}"), "Unbalanced curly braces in robot_body.ino!"
    print("OK  BLE UUID parity & ESP32 Arduino sketch brace check passed")


def run_npm(script: str) -> None:
    npm = shutil.which("npm")
    assert npm, "npm not found in PATH"
    res = subprocess.run([npm, "run", script], cwd=str(ROOT), capture_output=True, text=True)
    if res.returncode != 0:
        raise AssertionError(f"npm run {script} failed:\n{res.stdout}\n{res.stderr}")
    print(f"OK  npm run {script} passed")


def main() -> None:
    print("Running Homemade AI Robot (React + TypeScript + ESP32) checks...\n")
    check_files()
    check_manifest()
    check_ble_parity_and_ino()
    run_npm("lint")
    run_npm("typecheck")
    run_npm("test")
    run_npm("build")
    print("\nAll checks passed!")


if __name__ == "__main__":
    main()
