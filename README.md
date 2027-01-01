# UAI STUDIO

**Unified AI Video Studio:** one workspace for AI video creation, storyboarding, character consistency, templates, editing, and MP4 export.

## Project status

The OpenDirector source is now pinned as a Git submodule on the `feat/opendirector-foundation` branch. The first UAI shell now includes a loopback-only Vite proxy and a read-only OpenDirector health probe on `feat/opendirector-runtime-bridge`. It is still not a fully integrated production application: project sync, provider connections, mobile/LAN access, and end-to-end generation/export remain pending.

## Product direction

- Prompt/script-to-video workflow
- Storyboard and shot planning
- Character/reference consistency workspace
- Reusable templates and motion graphics
- Shared media library and project management
- Timeline editing and media processing
- MP4 export
- Browser-first experience for Android and desktop

## Unified foundation

OpenDirector is included at `upstream/OpenDirector` as a pinned Git submodule. UAI-specific product code will live outside that directory so upstream updates remain reviewable.

- Upstream: https://github.com/ThinkFlowLab/OpenDirector
- Pinned commit: `7abe1de3c40d897a2fc81c871c60a6302bc17c3a`
- License: Apache-2.0. Preserve upstream `LICENSE`, `NOTICE`, and third-party license notices when distributing builds.
- Integration details: [documentation/INTEGRATION-MATRIX.md](documentation/INTEGRATION-MATRIX.md)
- Runtime connection and security boundary: [documentation/OPENDIRECTOR-RUNTIME-INTEGRATION.md](documentation/OPENDIRECTOR-RUNTIME-INTEGRATION.md)

### Clone the integrated source

```bash
git clone --recurse-submodules https://github.com/ponnarmy11/UAI-STUDIO.git
cd UAI-STUDIO
git checkout feat/opendirector-runtime-bridge
```

If the repository was already cloned without submodules:

```bash
git submodule update --init --recursive
```

## Safety rules

- Never upload private media without explicit user approval.
- Never submit paid or GPU generation jobs without explicit user approval.
- Show provider, model, estimated cost/quota impact, and destination before submission.
- Keep credentials and API keys out of source control.
- Mark every integration as verified or unverified; do not claim completion before tests pass.


## Local shell preview

From `apps/uai-shell`, run `npm install` and `npm run dev` after starting the OpenDirector Host on loopback port 18000. See the runtime integration guide before enabling remote access.
