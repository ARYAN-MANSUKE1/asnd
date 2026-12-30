import type { Metadata, Viewport } from "next";
import { AdaptiveHome } from "@/components/adaptive/adaptive-home";
export const metadata:Metadata={title:{absolute:"asnd. | Business optimisation and AI implementation"},description:"ASND audits how work actually moves through your business, identifies the improvements worth making, and builds the right solution around your existing team and systems."};
export const viewport:Viewport={themeColor:"#131936"};
export default function Home(){return <AdaptiveHome/>}
