# OpenDirector Foundation Audit

Audit date: 2027-01-02
Upstream: https://github.com/ThinkFlowLab/OpenDirector
Source reviewed: upstream README, installation guide, architecture overview, and license/NOTICE references.

## Verified from upstream documentation

- OpenDirector describes itself as an open-source AI video editor.
- Its documented workflow includes script/clip input, AI-assisted storyboarding, shot generation, character replacement, timeline editing, and MP4 export.
- The documented architecture is a local Project Host shared by desktop, browser, CLI, and external agents.
- Project state, assets, edit history, and credentials are documented as staying on the user's machine. Prompts and reference media are sent to the configured model service for generation.
- The project documents hosted model services and self-hosted model services, including optional vLLM-Omni / ComfyUI paths.
- The upstream repository declares Apache-2.0. Its NOTICE identifies some third-party components under MIT and MPL-2.0; these notices must be preserved if source is redistributed.
- Source installation requires Python 3.11+, Node.js 24.22.1+ with npm, Git, and FFmpeg/ffprobe with libx264. The documented pip/wheel route does not require Node.js at install time.
- The documented browser-side MP4 export path recommends Chrome or Edge.
- Docker deployment is documented for a NAS/server; browser access is available through the deployed server.

## Implications for UAI STUDIO

OpenDirector already covers substantial editor, project-host, model-connection, and export functionality. Rebuilding those pieces independently would duplicate working upstream capability.

Recommended approach: use OpenDirector as the application foundation and add UAI-specific branding, onboarding, workflow presets, provider policy, and missing features as small, isolated extensions. Keep upstream attribution, Apache-2.0 license, NOTICE, and third-party notices intact.

## Risks and items not yet verified

- No local source build or runtime test has been performed in this session.
- No real model provider has been connected or used.
- Android browser usability, remote deployment security, and mobile upload behavior have not been tested.
- Character consistency and replacement quality depend on the selected model/service and require an end-to-end test.
- Provider pricing, quotas, data retention, and availability must be checked individually before enabling them.
- A GitHub source integration method has not yet been applied. This repository currently contains UAI STUDIO planning/foundation files only.

## Next acceptance checks

1. Pin an upstream commit or release tag for reproducibility.
2. Inspect package metadata, dependencies, Docker configuration, API routes, project persistence, and automated tests.
3. Choose source integration method (recommended: maintain a UAI-branded fork in this repository, preserving upstream history and notices).
4. Build and launch in a supported server environment.
5. Verify project creation, local media import, model connection, one test generation, timeline edit, MP4 export, and project reopen.
6. Test approval gates and mobile browser access before enabling public deployment.
