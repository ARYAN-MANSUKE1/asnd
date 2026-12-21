# Asendai 2.0 build notes

## Preview
- **Live development preview:** http://localhost:3000/
- Started inside `website/codex-build/` with `npm run dev -- --port 3000` and verified the listener and HTTP responses. Keep the running terminal session open to preview.
- To restart: open a terminal in this directory and run `npm run dev -- --port 3000`.

## Implemented
- Created an independent source copy from the original site. Research (`codex/`), nested build directory, original dependencies and generated outputs were excluded from the copy.
- Preserved the original parchment/cobalt/persimmon palette, Inter / Inter Tight fonts, Next.js App Router and existing Motion/Tailwind stack.
- Added a two-page primary experience: adaptive Home and `/request-audit/`; simplified nav/footer and updated sitemap. Existing privacy route remains linked and available.
- Added nine industry options plus a general default. Industry selection updates hero, operational pain points, workflow steps, friction explanation, automation/human checkpoints and CTA. Selection is stored in the `industry` URL query and supports browser back/forward.
- Added distinct, local-only scenario state for campaign approvals, document review, property enquiries, candidate coordination, IT requests, order exceptions, appointment admin, admissions checklists and recurring service handoffs.
- Added “as it runs today / possible redesign” comparison, a user-input time calculator with clearly hypothetical reduction, interactive service explorer and selectable five-step methodology.
- Added a progressive audit request form. A valid homepage industry query preselects an editable business type. Since the copied project has no confirmed endpoint and static export cannot confirm a remote `no-cors` request, the form prepares an email draft and explicitly says it has not been submitted.
- Reviewed 21st.dev workflow and bento component references. Adapted interaction/layout ideas using current project tools; added no dependency or copied component.

## Verification completed
- `npm ci` in this directory: completed (529 packages; audit reported 0 vulnerabilities). Existing peer dependency warnings concern ESLint 10 versus some Next lint plugin peer ranges.
- `npx tsc --noEmit`: passed.
- Targeted ESLint on changed routes, data, adaptive components, nav and footer: passed.
- HTTP requests to Home with all nine industry query values: all returned 200. `/request-audit/?industry=accounting` returned 200. The server-rendered markup includes all nine selector options, workflow, calculator, service explorer, methodology and privacy link.
- No browser automation tool or locally available browser executable was present, so event-by-event visual, keyboard, reduced-motion and mobile viewport testing has not been performed. Production build was not run; development compilation and TypeScript/ESLint checks were used.

## Still incomplete / limitations
- Industry modules are realistic illustrative simulations only. No actual client data, external integrations, AI execution, booking, file upload or business-system mutation occurs.
- Form submission requires the visitor to open and send their email draft. A confirmed server-side submission needs an approved backend/endpoint, deployment-compatible with the project’s static export, plus delivery and spam/security verification.
- The current request page does not collect a phone number; email is the contact method. Offer terms and response timing remain neutral until confirmed.
- Visually inspect and test at mobile/desktop sizes, keyboard-only navigation, screen reader announcements and reduced-motion settings in a real browser before treating the build as release-ready.

## Dependencies
No packages were added. Installed the existing copied `package-lock.json` dependencies inside this directory only.

## Known setup warning
Next.js notices the original parent `website/package-lock.json` alongside this copy’s lockfile and infers the parent as workspace root. The copied app still runs and both routes respond. The original source and its lockfile were not changed.

## Isolation
All project writes and installed dependencies for this build are under `website/codex-build/`. The original `website/` source and `website/codex/` research documents were not modified.
