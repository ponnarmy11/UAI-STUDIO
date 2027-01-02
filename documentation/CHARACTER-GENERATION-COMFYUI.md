# Character image generation with ComfyUI

## Decision

Use ComfyUI as an optional local generation runtime and its API-format workflow as the execution contract. Use the official ComfyUI IPAdapter extension for image-reference conditioning. UAI does not vendor the extension or model weights.

- ComfyUI server API: https://docs.comfy.org/development/comfyui-server/api-examples
- ComfyUI server routes: https://docs.comfy.org/development/comfyui-server/comms_routes
- Official IPAdapter extension: https://github.com/comfyorg/comfyui-ipadapter
- IP-Adapter concept and Diffusers support: https://huggingface.co/docs/diffusers/en/using-diffusers/ip_adapter

## What this phase adds

- Character Studio can perform a read-only local ComfyUI health check through a loopback-only Vite proxy using `GET /system_stats`. The check does not inspect models, upload images, or start a workflow.

- Character Studio accepts a scene prompt and reference-strength value.
- Each saved character can export a ComfyUI API workflow JSON.
- The character reference can be downloaded separately as `character_reference.png`.
- The workflow uses ComfyUI's `CheckpointLoaderSimple`, `LoadImage`, `IPAdapterUnifiedLoader`, `IPAdapter`, `CLIPTextEncode`, `KSampler`, `VAEDecode`, and `SaveImage` nodes.
- A standard-library Python helper checks the local ComfyUI node/checkpoint availability, asks the user to type `RUN`, uploads the reference image, submits the workflow, polls history, and downloads generated images.

## Model/runtime requirements

This starter workflow targets an SD 1.5 checkpoint named `v1-5-pruned-emaonly.safetensors` at 512x512. It uses the IPAdapter preset `PLUS FACE (portraits)`. ComfyUI and the official IPAdapter custom-node extension must be installed locally; the compatible checkpoint, IPAdapter weights, and CLIP Vision weights must also be installed in their documented model folders. The extension may require a current ComfyUI version.

This is image-reference conditioning, not a face-recognition guarantee. It can help carry visual appearance between images, but exact face identity, clothing, or details may drift. FaceID is a separate, more involved option requiring InsightFace and paired FaceID model/LoRA assets; it is not enabled in this starter workflow.

## Local run procedure

1. Install and start ComfyUI on the same PC. Keep it bound to localhost; do not expose its unauthenticated API to the public internet.
2. Install the official ComfyUI IPAdapter extension using its own installation instructions, then restart ComfyUI.
3. Install the required SD 1.5 checkpoint, IPAdapter PLUS FACE model, and CLIP Vision model. Follow the extension's model list and file naming requirements.
4. In UAI STUDIO > Characters, choose a saved character and enter a scene prompt.
5. Download both **Export ComfyUI workflow** and **Download reference image**.
6. Put `uai-character-workflow.json`, `character_reference.png`, and `tools/comfyui/run_character_workflow.py` in a working folder (or pass their paths explicitly).
7. In PowerShell, run:

```powershell
py .\run_character_workflow.py --workflow .\uai-character-workflow.json --image .\character_reference.png
```

8. Review the local ComfyUI URL and image name, then type `RUN` only if you approve the local image upload and GPU generation.
9. Generated images are saved to `uai-character-output`.

The helper only accepts `http://127.0.0.1`, `http://localhost`, or `http://[::1]`. It does not send images to a remote provider. It uses only Python's standard library.

## Cost, privacy and limitations

- UAI does not call a paid provider or cloud GPU.
- The image is uploaded only to the user's own local ComfyUI after the helper's explicit `RUN` confirmation.
- Local generation still requires compatible GPU/VRAM and model downloads. No free remote GPU capacity is promised.
- The UAI browser app does not yet execute ComfyUI jobs directly. This export/helper path is the first safe integration step.
- This workflow is for an initial 512x512 image. Video generation, batch character sheets, face-identity embeddings, project synchronization, and mobile-to-PC connectivity are not implemented here.
- ComfyUI and its IPAdapter extension are separate upstream projects. Review and preserve their licenses/notices when distributing them; the official IPAdapter extension repository is GPL-3.0.

## Verification status

The workflow graph was authored against the official ComfyUI API workflow example and the official IPAdapter node input definitions. GitHub source files were fetched back after changes. The script has not been tested against a live ComfyUI server or real GPU; local installation, model compatibility, generation quality, and Android-to-PC access remain unverified.


## Read-only workflow readiness check

Character Studio can optionally inspect the local exported workflow prerequisites without uploading media or submitting a prompt. The browser calls only these ComfyUI GET endpoints through the loopback-only Vite proxy:

- `GET /object_info`: checks the core nodes and the `IPAdapter` / `IPAdapterUnifiedLoader` extension nodes used by the exported graph.
- `GET /models/checkpoints`: checks for `v1-5-pruned-emaonly.safetensors`.
- `GET /models/ipadapter`: checks whether any IPAdapter weights are listed.
- `GET /models/clip_vision`: checks whether any CLIP Vision weights are listed.

The check reports FOUND, MISSING, or NOT VERIFIED for each category. A listed weight is not proof that it is compatible with the selected preset, and an all-found result is not proof that the workflow will execute successfully. Model-folder endpoints can vary with ComfyUI versions and custom-node installations, so unsupported endpoints are reported as NOT VERIFIED rather than treated as a successful check.

This feature is read-only: it does not call `POST /upload/image` or `POST /prompt`, does not upload character references, and does not start GPU work. Actual generation remains a separate user-approved action through the local Python helper, which requires typing `RUN`.

## Verification status

The browser readiness logic and UI wiring were reviewed against the documented ComfyUI GET routes. It has not been run against a live ComfyUI installation; endpoint availability, actual model folder names, and browser rendering remain unverified. Run the manual check only after starting ComfyUI locally.
