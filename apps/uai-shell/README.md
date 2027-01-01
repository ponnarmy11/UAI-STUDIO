# UAI STUDIO · Functional Shell

This directory contains the first browser-first UAI STUDIO interface layer.

## Open locally

Requires Node.js 24.22.1 or later.

Terminal A: start the pinned OpenDirector service from its source checkout:

```bash
python -m pip install -e .
opendirector serve --port 18000
```

Terminal B: from this directory:

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite dev server proxies `/api/*` to the OpenDirector Host at `http://127.0.0.1:18000`. Set `OPENDIRECTOR_API_URL` before `npm run dev` if the Host uses another loopback port.

The dashboard performs only a read-only `GET /api/health` probe. It does not enumerate or modify OpenDirector projects.

## Implemented in this shell

- Responsive dashboard and navigation for desktop and Android-sized screens.
- Local project creation, listing, and search.
- Prompt brief input with character count and format/style selectors.
- Storyboard, character, timeline, and media-library destinations.
- Read-only OpenDirector health probe through a loopback-only Vite proxy.
- Connection status in the dashboard; project listing and project writes are not yet wired.
- Generation and export remain disabled. No provider calls, media uploads, or GPU jobs are made.

## Not implemented yet

- OpenDirector project listing, project creation, edit sessions, assets, and timeline APIs.
- Production deployment and secure Android/LAN access.
- Provider credentials and model routing.
- Real storyboard/canvas and character-reference workflows.
- Media upload, timeline editing, rendering, and MP4 export.
- Automated browser, accessibility, and mobile-device tests.

## Storage and privacy

Project metadata is stored in this browser's `localStorage` under `uai-studio.projects.v1`. It is not synced to a server. Do not treat browser storage as a backup or use a shared/public device for private project names.

## Connection and security boundary

The Vite proxy binds to `127.0.0.1` only. Do not expose it to a LAN or public network. OpenDirector rejects non-loopback browser origins in its default local mode. Android's `127.0.0.1` is the phone, not the desktop. Remote access requires a separately reviewed OpenDirector TLS/password LAN mode or authenticated tunnel.

See [OpenDirector runtime integration](../../documentation/OPENDIRECTOR-RUNTIME-INTEGRATION.md) for the verified upstream API contract, startup instructions, and unimplemented stages.

Keep the generation and upload approval gates until provider costs, data destinations, and job status can be shown accurately.