#!/usr/bin/env python3
"""Run a UAI Character Studio workflow against a local ComfyUI server.

Uses only the Python standard library. The script asks for explicit approval
before uploading the reference image and submitting a GPU workflow.
"""
from __future__ import annotations

import argparse
import json
import mimetypes
import os
import sys
import time
import uuid
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen


def request_json(url: str, *, method: str = "GET", payload: dict | None = None, timeout: int = 30):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = Request(url, data=data, headers=headers, method=method)
    with urlopen(req, timeout=timeout) as response:
        body = response.read()
    return json.loads(body.decode("utf-8")) if body else {}


def upload_image(base_url: str, image_path: Path) -> str:
    boundary = "----UAIStudio" + uuid.uuid4().hex
    mime = mimetypes.guess_type(image_path.name)[0] or "application/octet-stream"
    image_bytes = image_path.read_bytes()
    parts = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{image_path.name}\"\r\nContent-Type: {mime}\r\n\r\n".encode(),
        image_bytes,
        f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"type\"\r\n\r\ninput".encode(),
        f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue".encode(),
        f"\r\n--{boundary}--\r\n".encode(),
    ]
    req = Request(
        base_url + "/upload/image",
        data=b"".join(parts),
        headers={"Content-Type": "multipart/form-data; boundary=" + boundary, "Accept": "application/json"},
        method="POST",
    )
    with urlopen(req, timeout=60) as response:
        result = json.loads(response.read().decode("utf-8"))
    if not result.get("name"):
        raise RuntimeError("ComfyUI image upload did not return a filename.")
    return result["name"]


def main() -> int:
    parser = argparse.ArgumentParser(description="Run an exported UAI Character Studio workflow locally.")
    parser.add_argument("--workflow", required=True, type=Path, help="Path to uai-character-workflow.json")
    parser.add_argument("--image", required=True, type=Path, help="Character reference image downloaded from UAI STUDIO")
    parser.add_argument("--server", default="http://127.0.0.1:8188", help="Local ComfyUI URL (default: http://127.0.0.1:8188)")
    parser.add_argument("--timeout", type=int, default=900, help="Maximum wait for generation in seconds")
    parser.add_argument("--output", type=Path, default=Path("uai-character-output"), help="Folder for generated images")
    args = parser.parse_args()

    parsed = urlparse(args.server)
    if parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost", "::1"}:
        print("Safety stop: this helper only connects to ComfyUI on this computer (localhost).", file=sys.stderr)
        return 2
    base_url = args.server.rstrip("/")
    if not args.workflow.is_file() or not args.image.is_file():
        print("Workflow JSON or reference image file was not found.", file=sys.stderr)
        return 2
    if args.image.stat().st_size > 10 * 1024 * 1024:
        print("Reference image exceeds the 10 MB UAI Studio limit.", file=sys.stderr)
        return 2

    try:
        workflow = json.loads(args.workflow.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"Could not read workflow JSON: {exc}", file=sys.stderr)
        return 2
    if not isinstance(workflow, dict) or workflow.get("8", {}).get("class_type") != "LoadImage":
        print("This is not a supported UAI Character Studio workflow export.", file=sys.stderr)
        return 2

    try:
        nodes = request_json(base_url + "/object_info")
        missing = [name for name in ("IPAdapter", "IPAdapterUnifiedLoader") if name not in nodes]
        if missing:
            print("Missing ComfyUI custom nodes: " + ", ".join(missing))
            print("Install the ComfyUI IPAdapter extension and restart ComfyUI.")
            return 2
        checkpoints = request_json(base_url + "/models/checkpoints")
        checkpoint_names = [item if isinstance(item, str) else item.get("name") for item in checkpoints if isinstance(item, (str, dict))]
        checkpoint = workflow["1"]["inputs"]["ckpt_name"]
        if checkpoint_names and checkpoint not in checkpoint_names:
            print("Required checkpoint is missing: " + checkpoint)
            print("Install an SD 1.5 checkpoint with that filename, or adjust node 1 in the workflow JSON.")
            return 2
    except (HTTPError, URLError, TimeoutError, ValueError) as exc:
        print(f"Cannot reach local ComfyUI at {base_url}: {exc}", file=sys.stderr)
        print("Start ComfyUI first, then run this helper again.")
        return 2

    print("Ready to run locally.")
    print(f"ComfyUI: {base_url}")
    print(f"Reference image: {args.image.name} ({args.image.stat().st_size:,} bytes)")
    print("The next step uploads this reference image to your local ComfyUI input folder and submits a GPU job.")
    if input('Type RUN to approve this upload and generation: ').strip() != "RUN":
        print("Cancelled. Nothing was uploaded and no job was submitted.")
        return 0

    try:
        uploaded_name = upload_image(base_url, args.image)
        workflow["8"]["inputs"]["image"] = uploaded_name
        result = request_json(base_url + "/prompt", method="POST", payload={"prompt": workflow})
        prompt_id = result.get("prompt_id")
        if not prompt_id:
            raise RuntimeError("ComfyUI did not return a prompt_id: " + json.dumps(result))
        print("Submitted. Job ID: " + prompt_id)
        deadline = time.monotonic() + max(30, args.timeout)
        while time.monotonic() < deadline:
            history = request_json(base_url + "/history/" + prompt_id, timeout=30)
            item = history.get(prompt_id, {})
            outputs = item.get("outputs", {})
            images = []
            for node_output in outputs.values():
                images.extend(node_output.get("images", []))
            if images:
                args.output.mkdir(parents=True, exist_ok=True)
                saved = []
                for image in images:
                    query = urlencode({
                        "filename": image["filename"],
                        "subfolder": image.get("subfolder", ""),
                        "type": image.get("type", "output"),
                    })
                    with urlopen(base_url + "/view?" + query, timeout=60) as response:
                        content = response.read()
                    destination = args.output / Path(image["filename"]).name
                    destination.write_bytes(content)
                    saved.append(destination)
                for path in saved:
                    print("Saved: " + str(path.resolve()))
                return 0
            if item.get("status", {}).get("status_str") == "error":
                raise RuntimeError("ComfyUI reported a generation error. Check its console for node/model details.")
            time.sleep(2)
        raise TimeoutError("Generation did not finish before the timeout. Check ComfyUI queue/history.")
    except (HTTPError, URLError, TimeoutError, ValueError, RuntimeError) as exc:
        print(f"Generation failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
