const REQUEST_HEADERS = Object.freeze({
  "X-OpenDirector-Request": "1",
  "Accept": "application/json"
});

/**
 * Read-only connection probe. It deliberately does not enumerate projects,
 * read assets, change settings, upload media, or create generation jobs.
 */
export async function checkOpenDirectorHealth() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch("/api/health", {
      method: "GET",
      headers: REQUEST_HEADERS,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error("OpenDirector returned HTTP " + response.status);
    }
    const payload = await response.json();
    if (payload?.status !== "ok") {
      throw new Error("OpenDirector workspace is not ready");
    }
    return { connected: true, status: "ok" };
  } finally {
    clearTimeout(timeout);
  }
}