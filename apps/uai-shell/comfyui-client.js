export async function checkComfyUIHealth() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch("/comfyui/system_stats", {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: controller.signal
    });
    if (!response.ok) throw new Error("ComfyUI returned HTTP " + response.status);
    const payload = await response.json();
    if (!payload || typeof payload !== "object" || !payload.system || !Array.isArray(payload.devices)) {
      throw new Error("ComfyUI returned an unexpected system status response");
    }
    return { connected: true, deviceCount: payload.devices.length };
  } finally {
    clearTimeout(timeout);
  }
}

export function initComfyUIStatus({ showToast }) {
  const $ = (selector) => document.querySelector(selector);
  const button = $("#checkComfyUI");
  const dot = $("#comfyStatusDot");
  const title = $("#comfyStatusTitle");
  const text = $("#comfyStatusText");

  function setState(state, message) {
    dot.classList.toggle("is-connected", state === "connected");
    dot.classList.toggle("is-offline", state === "offline");
    title.textContent = state === "connected" ? "ComfyUI reachable" : state === "checking" ? "Checking local ComfyUI..." : "ComfyUI unavailable";
    text.textContent = message;
  }

  async function check() {
    button.disabled = true;
    setState("checking", "Read-only check of the local ComfyUI server...");
    try {
      const result = await checkComfyUIHealth();
      setState("connected", "Local server responded. " + result.deviceCount + " device record(s) reported. This does not confirm model readiness.");
      showToast("Local ComfyUI is reachable. No workflow was submitted.");
    } catch (error) {
      setState("offline", error.name === "AbortError" ? "Connection timed out. Start local ComfyUI and try again." : "No valid local ComfyUI response. Start local ComfyUI and try again.");
      showToast("Could not reach local ComfyUI. No image was uploaded.");
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener("click", check);
  setState("offline", "Not checked yet. This probe only reads local system status.");
  initComfyUIReadiness({ showToast });
}

const REQUIRED_NODES = [
  "CheckpointLoaderSimple",
  "CLIPTextEncode",
  "EmptyLatentImage",
  "KSampler",
  "VAEDecode",
  "SaveImage",
  "LoadImage",
  "IPAdapterUnifiedLoader",
  "IPAdapter"
];
const REQUIRED_CHECKPOINT = "v1-5-pruned-emaonly.safetensors";

async function readComfyJSON(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch("/comfyui" + path, {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: controller.signal
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function listModelNames(payload) {
  if (!Array.isArray(payload)) return [];
  return payload.map((item) => typeof item === "string" ? item : item?.name).filter(Boolean);
}

export async function checkComfyUIWorkflowReadiness() {
  const results = await Promise.allSettled([
    readComfyJSON("/object_info"),
    readComfyJSON("/models/checkpoints"),
    readComfyJSON("/models/ipadapter"),
    readComfyJSON("/models/clip_vision")
  ]);
  const [nodesResult, checkpointsResult, ipadapterResult, clipVisionResult] = results;
  const checks = [];
  const add = (label, state, detail) => checks.push({ label, state, detail });

  if (nodesResult.status === "fulfilled" && nodesResult.value && typeof nodesResult.value === "object") {
    const available = nodesResult.value;
    const missing = REQUIRED_NODES.filter((name) => !Object.hasOwn(available, name));
    add("ComfyUI workflow nodes", missing.length ? "missing" : "ready",
      missing.length ? "Missing: " + missing.join(", ") : REQUIRED_NODES.length + " required node types found.");
  } else {
    add("ComfyUI workflow nodes", "unknown", "Could not read /object_info. Check server version and connection.");
  }

  if (checkpointsResult.status === "fulfilled") {
    const names = listModelNames(checkpointsResult.value);
    add("SD 1.5 checkpoint", names.includes(REQUIRED_CHECKPOINT) ? "ready" : names.length ? "missing" : "unknown",
      names.includes(REQUIRED_CHECKPOINT) ? REQUIRED_CHECKPOINT + " found." : names.length ? "Required file not found: " + REQUIRED_CHECKPOINT : "Checkpoint list is empty or unavailable.");
  } else {
    add("SD 1.5 checkpoint", "unknown", "Could not read /models/checkpoints.");
  }

  if (ipadapterResult.status === "fulfilled") {
    const names = listModelNames(ipadapterResult.value);
    add("IPAdapter weights", names.length ? "ready" : "missing",
      names.length ? names.length + " file(s) found. Confirm a PLUS FACE compatible weight is installed." : "No IPAdapter model files were reported.");
  } else {
    add("IPAdapter weights", "unknown", "Could not inspect /models/ipadapter. Confirm the extension and model folder.");
  }

  if (clipVisionResult.status === "fulfilled") {
    const names = listModelNames(clipVisionResult.value);
    add("CLIP Vision weights", names.length ? "ready" : "missing",
      names.length ? names.length + " file(s) found. Confirm compatibility with the installed IPAdapter weight." : "No CLIP Vision model files were reported.");
  } else {
    add("CLIP Vision weights", "unknown", "Could not inspect /models/clip_vision.");
  }

  const ready = checks.every((item) => item.state === "ready");
  return { ready, checks };
}

export function initComfyUIReadiness({ showToast }) {
  const button = document.querySelector("#checkComfyReadiness");
  const list = document.querySelector("#comfyReadinessList");
  const summary = document.querySelector("#comfyReadinessSummary");
  if (!button || !list || !summary) return;

  const labels = { ready: "FOUND", missing: "MISSING", unknown: "NOT VERIFIED" };
  function render(checks) {
    list.replaceChildren();
    for (const check of checks) {
      const item = document.createElement("li");
      item.className = "readiness-item readiness-" + check.state;
      const heading = document.createElement("strong");
      heading.textContent = check.label + " · " + labels[check.state];
      const detail = document.createElement("small");
      detail.textContent = check.detail;
      item.append(heading, detail);
      list.append(item);
    }
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    summary.textContent = "Checking local nodes and model folders using GET requests only...";
    list.replaceChildren();
    try {
      const result = await checkComfyUIWorkflowReadiness();
      render(result.checks);
      const missing = result.checks.filter((item) => item.state === "missing").length;
      const unknown = result.checks.filter((item) => item.state === "unknown").length;
      summary.textContent = result.ready
        ? "All listed requirements were found. Workflow compatibility still needs a real local test."
        : missing + " missing · " + unknown + " not verified. Review the details below.";
      showToast(result.ready ? "Readiness checks passed. No workflow was submitted." : "Readiness check finished. No workflow was submitted.");
    } catch {
      summary.textContent = "Readiness check failed. Confirm local ComfyUI is running.";
      showToast("Could not complete the read-only readiness check.");
    } finally {
      button.disabled = false;
    }
  });
}

