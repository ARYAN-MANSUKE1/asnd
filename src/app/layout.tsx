import type { Metadata, Viewport } from "next";
import { Anton, Inter, Inter_Tight } from "next/font/google";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/footer";
import { BrandIntro } from "@/components/site/brand-intro";
import { Providers } from "@/components/site/providers";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const display = Inter_Tight({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const brandDisplay = Anton({ variable: "--font-brand-display", subsets: ["latin"], weight: "400", display: "swap" });
const sitePrefix = process.env.NEXT_BASE_PATH ? `${process.env.NEXT_BASE_PATH}/` : "/";
const introBootScript = `try {
  if (location.pathname.startsWith(${JSON.stringify(sitePrefix)}) && !sessionStorage.getItem("asendai-brand-intro-seen")) {
    sessionStorage.setItem("asendai-brand-intro-seen", "1");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.brandIntro = "pending";
      setTimeout(function () { delete document.documentElement.dataset.brandIntro; }, 5200);
    }
  }
} catch (_) {}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Asendai | Process audits for small teams", template: "%s | Asendai" },
  description: site.description,
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/asendai-mark.svg` },
  openGraph: { title: "Asendai", description: site.description, url: site.url, siteName: "Asendai", locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image", title: "Asendai", description: site.description },
};

export const viewport: Viewport = { themeColor: "#f6ead9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${inter.variable} ${display.variable} ${brandDisplay.variable} antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: introBootScript }} /></head>
      <body className="min-h-dvh">
        <Providers>
          <BrandIntro />
          <div className="brand-site">
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
              Skip to content
            </a>
            <Nav />
            <main id="main">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
