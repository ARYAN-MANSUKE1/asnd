# asnd.

The website of asnd., live at https://aryan-mansuke1.github.io/asnd/

- Next.js, exported to plain files. Every push to `main` publishes it through GitHub Actions (`.github/workflows/deploy.yml`).
- On your own computer: `npm ci`, then `npm run dev`, or `npm run build` for the finished files in `out/`.
- The contact address and other site details are in `src/lib/site.ts`.
- The request form prepares an email for the visitor to send, unless `NEXT_PUBLIC_FORM_ENDPOINT` is set.

The site as it was before the redesign of December 2026 is kept under the tag `old-v2`.
