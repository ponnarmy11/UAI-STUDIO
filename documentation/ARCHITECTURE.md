# UAI STUDIO Architecture

## Product shell

A single browser-first workspace with dashboard, project library, generator, storyboard, character studio, template browser, timeline editor, and export.

## Foundation strategy

Audit and reuse OpenDirector's existing project host, media editing, timeline, model connections, and export capabilities where compatible. Build UAI-specific workflows as the smallest possible extension. Do not duplicate working upstream systems.

## Planned logical areas

- frontend: dashboard, generator, storyboard, character studio, timeline, templates
- backend: project management, model routing, generation jobs, media processing
- integrations: video, image, audio providers
- storage: project metadata and user-approved assets
- tests: API, workflow, media export, and safety gates

## Security boundaries

Credentials remain server-side. Private media uploads and paid/GPU jobs require explicit confirmation. Jobs must expose status, logs, cancellation where supported, and clear provider attribution.
