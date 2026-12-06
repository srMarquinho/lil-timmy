---
name: write-unit-tests
description: >-
  Write Vitest unit tests for every new feature and every bug fix (regression
  tests), check for exposed PII or secrets, and run the full test and check
  suite before committing any changes. Use whenever adding a feature, fixing a
  bug, or preparing to commit.
---

# Write Unit Tests & Test Before Committing

Think of unit tests like a robot's pre-flight checklist: before Lil Timmy rolls across the table, we check that every new trick works and that old bugs stay squashed for good!

## 1. Unit Tests for New Features

Whenever you add or change a feature, add Vitest unit tests that verify:
- **Happy path:** The feature works as expected with normal inputs.
- **Bilingual (`en` + `pt-BR`) support:** User-facing commands, labels, voice presets, and reactions work in both English and Brazilian Portuguese (including accented and unaccented Portuguese where relevant).
- **Edge cases & fallbacks:** Blank inputs, missing API keys, network errors, invalid values, or offline/simulation mode fail gracefully.
- **No regressions to existing behaviour:** Similar commands or states (for example, `face` vs `face_style` vs `voice`) still parse and behave correctly.

## 2. Regression Tests for Bug Fixes (Red -> Green)

Whenever you fix a bug:
1. **Reproduce it first (Red):** Write a focused unit test that triggers the exact bug and run `npm test` to confirm it **fails**.
2. **Fix the bug:** Make the minimal, clean fix in the source code.
3. **Verify the fix (Green):** Re-run `npm test` and confirm the new test (and all existing tests) **pass**.

## 3. Where to Put Tests & How to Write Them

- **Test runner:** Vitest (`import { afterEach, describe, expect, it, vi } from "vitest";`).
- **Test locations:**
  - Core robot logic (`src/robot/<module>.ts`) and pure helpers -> matching `src/robot/__tests__/<module>.test.ts` (e.g., `commands.test.ts`, `brain.test.ts`, `voice.test.ts`).
  - Zustand store (`src/store/useRobotStore.ts`) -> `src/store/__tests__/useRobotStore.test.ts`.
  - Presenters or custom hooks -> sibling `__tests__/<name>.test.ts`.
- **Isolate browser & network APIs:**
  - Stub globals (`fetch`, `window`, `AudioContext`, `SpeechSynthesisUtterance`, `localStorage`) with `vi.stubGlobal(...)` or `vi.spyOn(...)`.
  - Always clean up mocks in `afterEach`:
    ```ts
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });
    ```
  - Never call real external APIs or put real API keys in tests.
- **Keep tests readable:** Use clear, friendly `describe(...)` and `it(...)` names so both Dad and a 10-year-old can tell what each test checks.

## 4. Pre-Commit Checklist: Privacy (PII), Secrets & Tests (Mandatory Gate)

Before creating any Git commit (and only commit when the user asks):
1. **Check for PII and secrets** in `git status` and `git diff --cached`:
   - No real family names, personal emails, phone numbers, home addresses, or family face photos in code, comments, tests, or docs (use generic placeholders like `Buddy`).
   - No local machine paths containing usernames (e.g., `/Users/...` or `/home/...`).
   - No real API keys, tokens, `.env`, or `dist/` build files staged (only fake placeholder keys in tests).
   - Verify the git commit author uses the GitHub privacy noreply email rather than a personal email.
2. Run the unit tests:
   ```bash
   npm test
   ```
3. Run the full project check suite (file hygiene, BLE UUID parity, ESLint, TypeScript `tsc --noEmit`, `vitest run`, and `vite build`):
   ```bash
   python3 scripts/check.py
   ```
4. **Never commit on a red build or with exposed PII/secrets.** If any check fails, fix it and re-run `python3 scripts/check.py` until it exits with code `0`.
