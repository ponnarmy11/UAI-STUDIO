# Kaggle GPU preflight for UAI STUDIO

## Purpose

`notebooks/kaggle_gpu_preflight.ipynb` is the first, read-only Kaggle runtime check before adding ComfyUI and model assets.

It reports:
- Python/platform details
- Whether the Kaggle input and working directories exist
- GPU visibility and NVIDIA device information, if available
- PyTorch/CUDA availability, if installed
- Free disk space in working/temp directories
- Whether a prior ComfyUI checkout, IPAdapter custom node, or checkpoint directory exists

## What it deliberately does not do

- Does not install ComfyUI or Python packages.
- Does not download checkpoints, IPAdapter weights, or CLIP Vision assets.
- Does not upload a user's image or other private media.
- Does not start a public or tunneled API server.
- Does not submit an image/video generation job.
- Does not print environment variables or credentials.

Run the notebook with the default CPU accelerator first. Enabling a GPU accelerator allocates quota, so check the live quota shown in the user's Kaggle account before turning it on. The preflight itself does not need GPU compute.

## Running it

1. Open the notebook file in Kaggle (upload the `.ipynb` file as a new notebook).
2. Keep the accelerator set to **None** for the initial preflight.
3. Run all cells and inspect the output.
4. If GPU support is needed, first check the current quota in Kaggle's account/notebook UI. Only then enable the accelerator and rerun the GPU visibility check.
5. Save important results under `/kaggle/working` and download them before the session ends.

Kaggle documents a `/kaggle/working` output area in its notebook editor. Interactive session persistence is optional and best-effort; it is not a reliable backup. See:
- https://www.kaggle.com/code/welcome
- https://www.kaggle.com/discussions/product-feedback/355440

## Next implementation gate

After the environment is confirmed, add a separate reviewed setup stage for ComfyUI + the official ComfyUI IPAdapter extension. Then validate the exact checkpoint, IPAdapter, and CLIP Vision model filenames before running a small image-generation smoke test.

Private image transfer and GPU inference remain separate approval gates. No image should be uploaded and no inference job should be submitted merely because the notebook was opened or the preflight ran.

## Verification status

The notebook is valid nbformat 4 JSON and contains only diagnostic/read-only checks. It has not been run inside Kaggle. GPU availability, current quota, internet access, model compatibility, and generation time are not verified by this repository change.
