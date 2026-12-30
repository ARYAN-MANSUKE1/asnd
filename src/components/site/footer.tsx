import Link from "next/link";
import { Logo, Name } from "@/components/site/logo";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative -mt-px bg-navy text-creme">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-creme/12 py-8 text-sm text-creme/75">
        <Link href="/" aria-label="ASND home"><Logo className="h-6 w-auto text-creme" /></Link>
        <a href={`mailto:${site.email}`} className="hover:text-creme">{site.email}</a>
        <Link href="/privacy/" className="hover:text-creme">Privacy policy</Link>
        <p>© {new Date().getFullYear()} <Name className="text-creme" /> · Made in India</p>
      </div>
    </footer>
  );
}
