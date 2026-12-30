import { ButtonLink } from "@/components/site/button-link";

export default function NotFound() {
  return (
    <section className="grid min-h-[80dvh] place-items-center px-5 pt-28 text-center">
      <div>
        <p className="font-heading text-[clamp(5rem,16vw,11rem)] font-semibold leading-none tracking-[-0.06em] text-ink/10">404</p>
        <h1 className="h2 -mt-4">This page took a different route.</h1>
        <p className="lede mx-auto mt-5">It may have moved, or the link may be mistyped.</p>
        <div className="mt-9 flex justify-center gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/request-audit/" variant="ghost" arrow={false}>Request an audit</ButtonLink>
        </div>
      </div>
    </section>
  );
}
