"use client";

import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  window.addEventListener("resize", notify);
  return () => {
    window.removeEventListener("scroll", notify);
    window.removeEventListener("resize", notify);
  };
}

/** True once this much of the landing screen has scrolled away. The nav bar takes over at 0.72. */
export function usePastLanding(share = 0.72) {
  return useSyncExternalStore(subscribe, () => window.scrollY > window.innerHeight * share, () => false);
}
