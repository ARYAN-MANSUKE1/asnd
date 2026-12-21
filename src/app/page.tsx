import type { Metadata } from "next";
import { AdaptiveHome } from "@/components/adaptive/adaptive-home";
export const metadata:Metadata={title:{absolute:"Asendai | Process improvement for growing teams"},description:"Map how work moves through your business, find where it gets stuck and decide what to improve first."};
export default function Home(){return <AdaptiveHome/>}
