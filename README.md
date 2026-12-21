# Asendai 2.0 isolated GitHub Pages preview

The public preview is built from this repository alone. Its Actions workflow runs a Next.js static export with the project base path `/asendai-2-preview`. Local development keeps the empty base path unless `NEXT_BASE_PATH` is set.

The request form prepares an email draft; no backend endpoint is configured and no submitted request is claimed until the visitor sends that email.
