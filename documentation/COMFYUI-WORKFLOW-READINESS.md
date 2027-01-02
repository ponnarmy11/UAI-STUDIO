# ComfyUI workflow readiness check

This document describes the optional read-only preflight in Character Studio.

## What it checks

- Required node classes from the exported workflow, including the official IPAdapter extension nodes.
- The exact SD 1.5 checkpoint filename used by the starter graph.
- Whether IPAdapter and CLIP Vision model folders report any files.

## Safety

The browser uses only GET requests to `/object_info`, `/models/checkpoints`, `/models/ipadapter`, and `/models/clip_vision` through the local loopback proxy. It does not upload reference images, call `/prompt`, or start GPU work. An all-found report is only a preliminary inventory check, not proof of model compatibility or successful execution.

## Manual verification

1. Start local ComfyUI and the UAI Studio Vite development server.
2. Open Character Studio and select **Check nodes & models**.
3. Review FOUND, MISSING, and NOT VERIFIED results.
4. Do not treat NOT VERIFIED as ready. Confirm model filenames and extension compatibility in ComfyUI itself.
5. For actual generation, use the separate Python helper and type `RUN` only after reviewing its local upload and GPU submission prompt.

Live ComfyUI and browser tests have not yet been performed.
