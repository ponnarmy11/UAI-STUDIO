# Integration Matrix

| Capability | Preferred approach | Status |
|---|---|---|
| Unified project host and editor | OpenDirector pinned as a Git submodule under `upstream/OpenDirector`; UAI product shell and integrations remain in this repository | Source pinned; local read-only health probe implemented; project workflow pending |
| Timeline and MP4 export | Reuse OpenDirector's editor/export implementation after compatibility tests | Upstream capability documented; UAI end-to-end test pending |
| Prompt/script-to-video | Add a unified workflow over the shared project and provider job system | Not implemented |
| Storyboard and character consistency | Reuse audited OpenDirector workflows where suitable; add UAI-specific character continuity controls only where gaps are proven | Not validated end-to-end |
| Templates and effects | Build a lightweight UAI template catalogue that feeds the shared editor | Not implemented |
| AI model routing | Provider adapter layer shared by image, video, audio and editing workflows | Not connected |
| Generation jobs and approvals | One job manager with explicit user approval before private uploads or paid/GPU execution | Not implemented |
| Media library | Shared project-scoped asset storage | Not implemented |
| OpenDirector runtime probe | Same-origin Vite proxy to the loopback Project Host; read-only health check | Implemented in source; local runtime test pending |
| Mobile browser experience | Responsive web app; validate upload, editing and export on Android Chrome | Not tested |

## Pinned upstream source

- Project: [ThinkFlowLab/OpenDirector](https://github.com/ThinkFlowLab/OpenDirector)
- Pinned commit: `7abe1de3c40d897a2fc81c871c60a6302bc17c3a`
- Submodule path: `upstream/OpenDirector`
- Upstream licence: Apache-2.0. Preserve upstream `LICENSE`, `NOTICE`, and third-party licence notices when distributing builds.
- Upstream repository snapshot inspected: 2,222 entries; Python package requires Python 3.11+; web workspace requires Node.js 24.22.1+; Dockerfile builds a Python API service and installs FFmpeg.

## Integration guardrails

- Keep UAI-specific product code outside the upstream submodule.
- Do not modify upstream files in place; add adapters or documented patches in this repository.
- Pin the submodule to the reviewed commit; update it only through a reviewed change.
- Do not claim runtime readiness until the source is cloned with submodules, dependencies are installed, the app builds, and core workflows pass tests.
- Never upload private media or start paid/GPU jobs without explicit user approval.

No proprietary SaaS source code or API access is assumed. Feature inspiration does not imply exact feature parity.


See [OpenDirector Runtime Integration](OPENDIRECTOR-RUNTIME-INTEGRATION.md) for the API contract, local startup steps, network boundary, and verification status.
