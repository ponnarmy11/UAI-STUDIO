# OpenDirector Runtime Integration

## Decision

UAI STUDIO will reuse the pinned OpenDirector Project Host as its project and media runtime. UAI-specific workflow and presentation code stays outside `upstream/OpenDirector`. Do not fork or copy the upstream editor merely to create a branded shell.

Upstream source inspected: `ThinkFlowLab/OpenDirector` at `7abe1de3c40d897a2fc81c871c60a6302bc17c3a`.

## Verified upstream contract

- Start a standalone local service with `opendirector serve --port 18000`.
- The CLI accepts `OPENDIRECTOR_API_URL` to target an explicit host.
- Readiness probe: `GET /api/health`, header `X-OpenDirector-Request: 1`; ready response is `200 {"status":"ok"}`.
- Read-only project listing exists at `GET /api/creation/projects` (optional `navigation` query).
- The API mounts its creation/project routes under `/api/creation`.
- OpenDirector's local API middleware checks loopback Host, rejects non-loopback browser Origin, and requires `X-OpenDirector-Request: 1` on `/api/*`.
- The upstream CLI guide documents `python -m pip install -e .`, `opendirector serve`, and the project/model/asset/video command groups.

## First connection implemented in this branch

The UAI shell now has a small Vite development server and a read-only health client.

- Vite binds only to `127.0.0.1`.
- `/api/*` is proxied server-side to `OPENDIRECTOR_API_URL`, defaulting to `http://127.0.0.1:18000`.
- The browser health request adds the required upstream request marker.
- The dashboard displays whether the local Project Host is reachable.
- The probe uses no credentials, does not list projects, and has no write operations.

This is a development-only local connection. It is not a production reverse proxy or a remote/mobile LAN configuration.

## Local desktop smoke procedure

Use a trusted desktop account and a dedicated Python virtual environment. Do not install into an existing OpenDirector environment without checking it first.

Terminal A, from the pinned upstream checkout:

```bash
python -m pip install -e .
opendirector serve --port 18000
```

Terminal B, from `apps/uai-shell`:

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. The dashboard should show **OpenDirector connected** only when the health response is exactly `{"status":"ok"}`.

If the OpenDirector service uses another port, set `OPENDIRECTOR_API_URL` before starting Vite, for example:

```bash
OPENDIRECTOR_API_URL=http://127.0.0.1:18005 npm run dev
```

PowerShell equivalent:

```powershell
$env:OPENDIRECTOR_API_URL = "http://127.0.0.1:18005"
npm run dev
```

## Android and remote access boundary

This local Vite proxy intentionally listens on loopback only. Android's `127.0.0.1` is the phone, not the desktop. Do not change the proxy to `0.0.0.0`, disable upstream origin checks, or expose the ordinary OpenDirector API to a LAN/public interface.

Remote browser access needs a separately reviewed secure deployment using OpenDirector's supported LAN mode (TLS certificate plus password) or a trusted authenticated tunnel. That mode is not enabled by this change and must be tested before Android access is claimed.

## Data and approval boundaries

- The current UAI project cards remain browser-local metadata in `localStorage`; they are not yet OpenDirector projects and are not synced.
- The health probe is the only upstream call implemented here.
- Project listing, project creation, asset import, edit sessions, model configuration, and generation are not wired into UAI yet.
- Never upload private media without explicit approval.
- Never submit paid or GPU jobs without showing provider/model and cost or quota impact, then receiving explicit approval.
- Do not put OpenDirector credentials, model API keys, or private workspace paths in browser code or Git.

## Runtime prerequisites from the pinned upstream guide

- Python 3.11 or later.
- Node.js 24.22.1 or later for source builds.
- FFmpeg with `libx264` and `ffprobe` available for media processing.
- A configured remote or self-hosted model service is needed for AI generation; a local GPU is not required when using a remote provider.

## Verification status

Verified from upstream source/docs: CLI command shape, health endpoint and header, project-list route, loopback/origin protections, and runtime prerequisites.

Not yet verified: dependency installation, UAI Vite build, actual desktop Host connection, Android/LAN access, project lifecycle, provider connection, media upload, generation, timeline editing, and MP4 export.