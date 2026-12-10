---
name: react-presenter-pattern
description: >-
  Require all React components to separate their View (.tsx) from state,
  derived display logic, effects, and event handlers using a sibling
  usePresenter() hook (.presenter.ts) and focused custom hooks in src/hooks/.
  Use whenever creating or refactoring any React component.
---

# Separate View and Logic with `usePresenter()`

Think of every React component like a puppet show:
- **The View (`ComponentName.tsx`)** is the stage — it only renders JSX from destructured values and callbacks.
- **The Presenter (`ComponentName.presenter.ts` exporting `usePresenter(...)`)** is the puppeteer — it owns state, derived labels/view-models, refs, effects, and event handlers.

## Rules

1. **Every component gets a sibling presenter:**
   - For every React component `Foo.tsx`, create a sibling `Foo.presenter.ts` exporting `usePresenter(...)` (e.g. `src/App.tsx` + `src/App.presenter.ts`, `src/components/MyCard.tsx` + `src/components/MyCard.presenter.ts`).
2. **Keep Views pure and declarative:**
   - Destructure the return value directly in the View (`const { title, items, onSubmit } = usePresenter(props)`) instead of storing it in a wrapper object like `const p = usePresenter(props)`.
   - Keep `useState`, `useEffect`, `useRef`, derived formatting/filtering, API calls, and multi-step handlers inside `usePresenter(...)` rather than in the `.tsx` View.
3. **Keep components small and focused:**
   - When a `.tsx` View grows past ~80–100 lines, bundles multiple distinct UI regions (for example, a header bar, a joystick, and an action pad), or branches repeatedly on mode flags (`isFoo ? ... : ...`), split it into smaller, single-purpose sub-components in a matching subfolder (e.g. `src/components/settings/`, `src/components/remote/`).
   - Give every extracted sub-component its own sibling `.presenter.ts` exporting `usePresenter(...)`, so the parent component stays a thin layout and coordination shell.
   - Keep UI state (such as drag offsets or local form drafts) inside the child presenter that owns it; when a parent needs to reset a child's state, pass a simple `resetToken` prop or callback instead of calling `setState` inside `useEffect`.
4. **Extract reusable subsystems into `src/hooks/`:**
   - When a presenter grows or manages an external system (storage, audio, camera, network, hardware, timers), extract a focused custom hook in `src/hooks/` and compose it inside `usePresenter(...)`.
5. **Always write tests & validate after changes:**
   - Add or update Vitest unit tests for every new component, presenter, or custom hook (following the `write-unit-tests` skill).
   - Run `python3 scripts/check.py` (lint, typecheck, test suite, and production build) to confirm nothing broke.

## React Best Practices & References

- **Keep Views pure:** Render JSX purely from props and destructured presenter state with no side effects during render — [Keeping Components Pure](https://react.dev/learn/keeping-components-pure).
- **Extract stateful logic into custom hooks:** Share and isolate logic via `usePresenter()` and `src/hooks/` — [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks).
- **Minimize `useEffect`:** Compute derived values directly during render inside `usePresenter()` and keep user-driven actions in event handlers; reserve `useEffect` for synchronizing with external systems — [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) and [Separating Events from Effects](https://react.dev/learn/separating-events-from-effects).
- **Keep state minimal and flat:** Avoid duplicating values that can be computed from props or existing state — [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure).
- **Follow the Rules of Hooks:** Call hooks only at the top level of components and custom hooks — [Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks).
