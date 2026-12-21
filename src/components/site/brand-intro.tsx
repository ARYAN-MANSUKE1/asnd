"use client";

import { useEffect } from "react";
import { BrandSymbol } from "@/components/site/brand-symbol";

const INTRO_DURATION = 3200;
const INTRO_HOLD = 750;

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(value: number) {
  const progress = clamp(value);
  return progress * progress * (3 - 2 * progress);
}

function accelerateAndSettle(value: number) {
  const progress = clamp(value);
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

/** A single measured timeline drives the logo, parchment shutters and page reveal. */
export function BrandIntro() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.brandIntro !== "pending" && root.dataset.brandIntro !== "active") return;

    let frameId = 0;
    let startTime: number | undefined;
    let finished = false;
    let intro: HTMLElement | null = null;
    let site: HTMLElement | null = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      window.cancelAnimationFrame(frameId);
      for (const property of [
        "--intro-arrow-y",
        "--intro-arrow-opacity",
        "--intro-body-scale",
        "--intro-body-opacity",
        "--intro-curtain-scale",
        "--intro-curtain-opacity",
      ]) {
        intro?.style.removeProperty(property);
      }
      site?.style.removeProperty("--intro-site-opacity");
      try {
        window.sessionStorage.setItem("asendai-brand-intro-seen", "1");
      } catch {
        // Storage can be blocked; the intro still completes for this page view.
      }
      delete root.dataset.brandIntro;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return () => window.cancelAnimationFrame(frameId);
    }

    intro = document.querySelector<HTMLElement>(".brand-intro");
    site = document.querySelector<HTMLElement>(".brand-site");
    const mark = intro?.querySelector<SVGSVGElement>(".brand-intro__mark");
    const arrow = intro?.querySelector<SVGGraphicsElement>(".brand-intro__arrow");
    const body = intro?.querySelector<SVGGElement>(".brand-intro__body");
    if (!intro || !site || !mark || !arrow || !body) {
      finish();
      return () => window.cancelAnimationFrame(frameId);
    }

    // Reset the shared values before measuring, including when React Strict Mode restarts the effect.
    intro.style.setProperty("--intro-arrow-y", "0px");
    intro.style.setProperty("--intro-arrow-opacity", "1");
    intro.style.setProperty("--intro-body-scale", "1");
    intro.style.setProperty("--intro-body-opacity", "1");
    intro.style.setProperty("--intro-curtain-scale", "1");
    intro.style.setProperty("--intro-curtain-opacity", "1");
    site.style.setProperty("--intro-site-opacity", "0");

    const markRect = mark.getBoundingClientRect();
    const arrowRect = arrow.getBoundingClientRect();
    const bodyRect = body.getBoundingClientRect();
    const arrowHeight = arrowRect.height || (markRect.height * 168) / 455;
    const arrowBottom = arrowRect.height
      ? arrowRect.bottom
      : markRect.top + (markRect.height * 168) / 455;
    const svgUnitsPerPixel = markRect.height / 455 || markRect.width / 530 || 1;
    const arrowTravel = (arrowBottom + arrowHeight + 16) / svgUnitsPerPixel;
    const bodyWidth = bodyRect.width || markRect.width;
    const bodyHeight = bodyRect.height || (markRect.height * 290) / 455;
    const fillScale = Math.max(
      1,
      (Math.max(window.innerWidth / bodyWidth, window.innerHeight / bodyHeight) || 1) * 1.12,
    );

    root.dataset.brandIntro = "active";

    const tick = (now: number) => {
      if (finished) return;
      startTime ??= now;
      const elapsed = now - startTime;
      if (elapsed < INTRO_HOLD) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }
      const time = clamp((elapsed - INTRO_HOLD) / INTRO_DURATION);
      const arrowMove = accelerateAndSettle((time - 0.03) / 0.60);
      const bodyMove = accelerateAndSettle((time - 0.02) / 0.95);
      const arrowFade = smoothstep((arrowMove - 0.78) / 0.22);
      const logoFade = smoothstep((time - 0.08) / 0.80);
      const reveal = smoothstep((time - 0.03) / 0.97);
      const curtain = accelerateAndSettle((time - 0.02) / 0.98);

      intro.style.setProperty("--intro-arrow-y", `${-arrowTravel * arrowMove}px`);
      intro.style.setProperty("--intro-arrow-opacity", `${1 - arrowFade}`);
      intro.style.setProperty("--intro-body-scale", `${1 + (fillScale - 1) * bodyMove}`);
      intro.style.setProperty("--intro-body-opacity", `${1 - logoFade}`);
      intro.style.setProperty("--intro-curtain-scale", `${1 - curtain}`);
      intro.style.setProperty("--intro-curtain-opacity", `${1 - curtain}`);
      site.style.setProperty("--intro-site-opacity", `${reveal}`);

      if (time >= 1) {
        finish();
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="brand-intro" aria-hidden="true">
      <div className="brand-intro__veil">
        <span className="brand-intro__pane brand-intro__pane--top" />
        <span className="brand-intro__pane brand-intro__pane--right" />
        <span className="brand-intro__pane brand-intro__pane--bottom" />
        <span className="brand-intro__pane brand-intro__pane--left" />
      </div>
      <div className="brand-intro__identity">
        <BrandSymbol
          className="brand-intro__mark"
          bodyClassName="brand-intro__body"
          arrowClassName="brand-intro__arrow"
        />
        <span className="brand-intro__wordmark">ACND</span>
      </div>
    </div>
  );
}
