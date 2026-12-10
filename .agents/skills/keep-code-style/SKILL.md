---
name: keep-code-style
description: >-
  Match and preserve the repository's existing TypeScript, React, CSS, and UI
  code style whenever adding or changing code, and validate with ESLint before
  finishing. Use for every code edit or new feature.
---

# Keep the Current Code Style

Think of our codebase like a LEGO set where every brick clicks together cleanly: new code should look like it was written by the same team as the surrounding files.

## 1. Match Surrounding Code Before Writing

Before editing or adding files, read a neighboring file of the same kind and follow its exact conventions:
- **Formatting:** 2-space indentation, double quotes (`"`), semicolons (`;`), trailing commas in multiline lists/objects, and clean blank lines between logical sections.
- **Imports:**
  - Use explicit `.ts` / `.tsx` file extensions on relative imports (e.g., `import { STRINGS } from "../robot/i18n.ts";`).
  - Use `import type { ... }` for type-only imports (enforced by ESLint `@typescript-eslint/consistent-type-imports`).
- **TypeScript strictness:**
  - Avoid `any`; prefer narrow types, `readonly` arrays, and `as const` where appropriate.
  - Use strict equality (`===` / `!==`), `const` by default, and never `var`.
  - Prefix intentionally unused callback parameters with `_` (e.g. `(_ev)`).
- **Comments:** Keep comments short, helpful, and friendly so a curious 10-year-old can read them. Explain *why*, not obvious syntax.

## 2. Architecture & UI Consistency

- **React Presenter Pattern:** Every interactive component splits its pure JSX View (`Foo.tsx`) from its sibling Presenter hook (`Foo.presenter.ts` exporting `usePresenter`). See `react-presenter-pattern`.
- **Monochrome UI Icons:** All UI control icons live in `src/components/icons/` using `IconBase` (`fill="none"`, `stroke="currentColor"`). Do not scatter inline SVGs or coloured emojis in HUD/drawer/control buttons; reuse or add an icon in `src/components/icons/index.tsx`.
- **Bilingual (`en` + `pt-BR`) & Lookup Objects:** Put static mappings (status kinds, keyboard shortcuts, error-key maps, and bilingual `en`/`pt` UI labels) into typed lookup objects in `src/utils/` (or `src/robot/i18n.ts`) instead of chained ternaries, `if / else if` chains, or `switch` statements inside presenters or store slices.
- **Keep edits focused:** Don't reformat unrelated lines or rewrite working code outside your task scope.
- **Clean up leftover code:** Whenever you remove, replace, or refactor a component or feature, sweep for and delete any orphaned files, unused exports or icons (e.g. in `src/components/icons/index.tsx`), unused props/labels, and dead CSS rules in `src/style.css` that are no longer referenced anywhere.

## 3. Test, Lint & Verify Every Change

After adding or changing code:
1. **Always write or update Vitest unit tests** for every new feature, helper, hook, component, or bug fix (follow the `write-unit-tests` skill — cover EN + PT-BR, happy paths, and fallback/edge cases).
2. Run ESLint to catch style, TypeScript, and React Hooks issues:
   ```bash
   npm run lint
   ```
   (Use `npm run lint:fix` for safe auto-fixes.)
3. Run the full project check suite (file hygiene, BLE parity, ESLint, `tsc --noEmit`, `vitest run`, and `vite build`):
   ```bash
   python3 scripts/check.py
   ```
4. Fix every lint and test error before finishing — never disable ESLint rules with `eslint-disable` unless there is a documented, unavoidable reason.
