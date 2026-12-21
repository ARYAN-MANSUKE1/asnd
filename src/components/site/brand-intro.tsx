"use client";

import { useEffect } from "react";
import { BrandSymbol } from "@/components/site/brand-symbol";

/** A session-only brand opening. The homepage is already rendered beneath the veil. */
export function BrandIntro() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.brandIntro !== "pending") return;

    let finished = false;
    let finishTimer = 0;
    let safetyTimer = 0;
    let loadHandler: (() => void) | undefined;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(finishTimer);
      window.clearTimeout(safetyTimer);
      if (loadHandler) window.removeEventListener("load", loadHandler);
      try {
        window.sessionStorage.setItem("asendai-brand-intro-seen", "1");
      } catch {
        // Storage can be blocked; the intro still completes for this page view.
      }
      delete root.dataset.brandIntro;
    };
    const start = () => {
      if (finished || root.dataset.brandIntro !== "pending") return;
      if (loadHandler) window.removeEventListener("load", loadHandler);
      root.dataset.brandIntro = "active";
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      finishTimer = window.setTimeout(finish, reduced ? 320 : 2200);
    };

    const ready = Promise.all([
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            loadHandler = () => resolve();
            window.addEventListener("load", loadHandler, { once: true });
          }),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
    const readinessLimit = new Promise<void>((resolve) => window.setTimeout(resolve, 250));
    void Promise.race([ready, readinessLimit]).then(start);
    safetyTimer = window.setTimeout(finish, 2800);

    return () => {
      window.clearTimeout(finishTimer);
      window.clearTimeout(safetyTimer);
      if (loadHandler) window.removeEventListener("load", loadHandler);
      finished = true;
    };
  }, []);

  return (
    <div className="brand-intro" aria-hidden="true">
      <div className="brand-intro__veil">
        <span className="brand-intro__pane brand-intro__pane--top" />
        <span className="brand-intro__pane brand-intro__pane--right" />
        <span className="brand-intro__pane brand-intro__pane--bottom" />
        <span className="brand-intro__pane brand-intro__pane--left" />
      </div>
      <BrandSymbol
        className="brand-intro__mark"
        bodyClassName="brand-intro__body"
        arrowClassName="brand-intro__arrow"
      />
    </div>
  );
}
