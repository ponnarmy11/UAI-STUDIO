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
}
