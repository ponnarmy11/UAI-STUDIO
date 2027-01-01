# UAI STUDIO: Cloudflare Pages Free Deployment

## Goal and cost boundary

This deployment path hosts the existing browser UI on Cloudflare Pages Free. It avoids Oracle Cloud, paid compute, custom domains, R2, and any payment-method setup. Cloudflare advertises a free Pages offering with no credit card required. Account creation and any identity checks are controlled by Cloudflare and cannot be guaranteed by this repository.

Use the free `*.pages.dev` address. Do not add a paid plan, domain purchase, paid add-on, or billing method. If the dashboard asks for a payment method to enable a feature, stop and do not proceed.

## Existing application compatibility

- App: Vite static web app in `apps/uai-shell`.
- Build command: `npm run build`.
- Output directory: `dist`.
- Node.js: pinned to `24.22.1` in `.node-version`, matching the app's declared engine.
- Git integration: connect this GitHub repository to Cloudflare Pages; branch pushes then trigger builds and preview deployments.

## Create the free Pages project

1. Sign in at https://dash.cloudflare.com/ and choose **Workers & Pages**.
2. Create an application and choose **Pages**, then **Import an existing Git repository**.
3. Authorize GitHub access only to `ponnarmy11/UAI-STUDIO` if the permission screen offers repository selection.
4. Choose the repository and configure:
   - Project name: `uai-studio` (or an available name)
   - Production branch: `main` only after the reviewed feature stack is merged to main
   - Root directory: `apps/uai-shell`
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Keep the account on the Free plan. Do not enter a card or enable paid features.
6. Save and deploy. Cloudflare should provide a `*.pages.dev` URL.

For an initial preview before merging, select the branch `feat/cloudflare-free-static-deploy` as the production branch temporarily, or use its Pages preview deployment after the feature branch is available to the connected project. Do not point production at an unreviewed branch permanently.

## Current functionality and important limits

This phase deploys the existing static shell only.

- Project metadata remains in browser `localStorage`. It does not sync between devices and is not a cloud backup.
- The OpenDirector health probe still expects a local development proxy. A cloud Pages URL cannot reach a user's phone or PC loopback host; the runtime indicator will therefore remain offline until a separately secured remote runtime is implemented.
- No Python OpenDirector host, FFmpeg worker, GPU, AI provider, media storage, login, or cross-device project sync is deployed by this change.
- Do not expose OpenDirector directly to the public internet.
- Do not add unauthenticated project or media APIs. Before adding D1 or object storage, implement and test authentication/authorization and per-user data isolation.

## Free-tier constraints

Cloudflare's published Pages Free limits include a finite monthly build allowance and deployment retention. Workers/Pages Functions and D1 have separate limits; this static-only phase does not create a D1 database or invoke paid resources. Review current limits before adding server-side features.

## Verification

Repository-side checks for this branch:
- Deployment settings are stored in `wrangler.toml`.
- Build Node version is pinned in `.node-version`.

Not yet verified:
- Cloudflare account creation without a card for this particular account/region.
- GitHub authorization and Pages project creation.
- Remote Cloudflare build and the resulting public URL.
- Android browser rendering against the deployed URL.

A deployment is not complete until Cloudflare reports a successful build and the resulting URL is opened and tested on Android.

## Official references

- Cloudflare Pages Git integration: https://developers.cloudflare.com/pages/configuration/git-integration/
- Cloudflare Pages build image and Node version pinning: https://developers.cloudflare.com/pages/configuration/build-image/
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare free Pages product page: https://www.cloudflare.com/products/pages/
