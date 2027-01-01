# UAI STUDIO · Functional Shell

This directory contains the first browser-first UAI STUDIO interface layer.

## Open locally

Open `index.html` in a modern browser, or serve this directory with any static file server. No package installation or build step is required.

## Implemented in this shell

- Responsive dashboard and navigation for desktop and Android-sized screens.
- Local project creation, listing, and search.
- Prompt brief input with character count and format/style selectors.
- Storyboard, character, timeline, and media-library destinations.
- Explicit UI states showing that provider setup and OpenDirector runtime integration are pending.
- Generation and export remain disabled. No network requests, provider calls, media uploads, or GPU jobs are made.

## Not implemented yet

- OpenDirector runtime/API connection.
- Provider credentials and model routing.
- Real storyboard/canvas and character-reference workflows.
- Media upload, timeline editing, rendering, and MP4 export.
- Automated browser, accessibility, and mobile-device tests.

## Storage and privacy

Project metadata is stored in this browser's `localStorage` under `uai-studio.projects.v1`. It is not synced to a server. Do not treat browser storage as a backup or use a shared/public device for private project names.

## Next integration gate

Inspect the pinned OpenDirector API and browser runtime, then connect the shell to a local Project Host through a documented, authenticated interface. Keep the generation and upload approval gates until provider costs, data destinations, and job status can be shown accurately.