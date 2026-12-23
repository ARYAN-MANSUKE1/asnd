import type { Metadata } from "next";
import { AdaptiveHome } from "@/components/adaptive/adaptive-home";
export const metadata:Metadata={title:{absolute:"ASND | Business optimisation and AI implementation"},description:"ASND audits how work actually moves through your business, identifies the improvements worth making, and builds the right solution around your existing team and systems."};
export default function Home(){return <AdaptiveHome/>}
