// Lightweight 1-second clock hook that ONLY ticks while a cooldown timestamp is active.
// Automatically stops the interval as soon as the countdown hits zero.

import { useEffect, useState } from "react";

export function useCountdownNow(cooldownEndsAt?: number): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!cooldownEndsAt) return;
    const tick = () => {
      const now = Date.now();
      setNowMs(now);
      if (now >= cooldownEndsAt) {
        window.clearInterval(id);
      }
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [cooldownEndsAt]);

  return nowMs;
}
