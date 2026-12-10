// Scrolls a focused text input into view after the on-screen keyboard animates
// open on a landscape phone, so the field isn't hidden under the keyboard.

import { useEffect, useRef, type FocusEvent } from "react";

const NON_TEXT_INPUT_TYPES = new Set(["checkbox", "range", "color", "button", "radio", "submit"]);
const KEYBOARD_SETTLE_DELAY_MS = 300;

export function isTextEntryElement(
  el: Pick<HTMLElement, "tagName"> & { type?: string }
): boolean {
  const tag = el.tagName.toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag !== "INPUT") return false;
  const inputType = (el.type ?? "text").toLowerCase();
  return !NON_TEXT_INPUT_TYPES.has(inputType);
}

export function useScrollFocusedFieldIntoView() {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (ev: FocusEvent<HTMLElement>) => {
    const target = ev.target;
    if (!(target instanceof HTMLElement) || !isTextEntryElement(target)) return;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      target.scrollIntoView({ block: "center", behavior: "smooth" });
    }, KEYBOARD_SETTLE_DELAY_MS);
  };
}
