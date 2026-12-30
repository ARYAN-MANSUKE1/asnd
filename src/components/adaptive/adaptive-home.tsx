// Home page, six short sections (Dec 2026): dot landing, the gap, how it works (scrolling scene), calculator, what you receive, closing offer.
// Creme is the main colour; only the opening and the closing screen are navy.
// The longer version with nine sections is in the git history of this file.
import { DotLanding } from "@/components/home/dot-landing"; // the circles version is still in home/landing.tsx
import { Halftone } from "@/components/home/halftone";
import { FlowScene } from "@/components/home/flow-scene";
import { Calculator, Closing, Gap, Receive } from "@/components/home/home-sections";
import "@/components/home/home.css";

export function AdaptiveHome() {
  return (
    <div className="home">
      <DotLanding />
      <Halftone into="creme" />
      <Gap />
      <FlowScene />
      <Calculator />
      <Receive />
      <Halftone into="navy" />
      <Closing />
    </div>
  );
}
