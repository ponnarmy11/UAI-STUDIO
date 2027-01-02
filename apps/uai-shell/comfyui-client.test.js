import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { checkComfyUIWorkflowReadiness } from "./comfyui-client.js";

const originalFetch = globalThis.fetch;
const requiredNodes = [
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

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockComfy(responses) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    const path = String(url).replace(/^\/comfyui/, "");
    const value = responses[path];
    if (value instanceof Error) throw value;
    if (value === undefined) throw new Error("Unexpected endpoint: " + path);
    return { ok: true, status: 200, json: async () => value };
  };
  return calls;
}

function completeInventory() {
  return {
    "/object_info": Object.fromEntries(requiredNodes.map((name) => [name, {}])),
    "/models/checkpoints": ["v1-5-pruned-emaonly.safetensors"],
    "/models/ipadapter": ["ip-adapter-plus-face_sd15.safetensors"],
    "/models/clip_vision": ["CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors"]
  };
}

test("reports all listed workflow requirements as found", async () => {
  const calls = mockComfy(completeInventory());
  const result = await checkComfyUIWorkflowReadiness();

  assert.equal(result.ready, true);
  assert.equal(result.checks.length, 4);
  assert.ok(result.checks.every((item) => item.state === "ready"));
  assert.deepEqual(calls.map((call) => call.url).sort(), [
    "/comfyui/models/checkpoints",
    "/comfyui/models/clip_vision",
    "/comfyui/models/ipadapter",
    "/comfyui/object_info"
  ]);
  assert.ok(calls.every((call) => call.options.method === "GET"));
  assert.ok(calls.every((call) => call.options.credentials === "omit"));
});

test("reports missing nodes and checkpoint without treating an empty list as verified", async () => {
  const inventory = completeInventory();
  inventory["/object_info"] = { CheckpointLoaderSimple: {} };
  inventory["/models/checkpoints"] = [];
  const calls = mockComfy(inventory);
  const result = await checkComfyUIWorkflowReadiness();

  assert.equal(result.ready, false);
  assert.equal(result.checks[0].state, "missing");
  assert.equal(result.checks[1].state, "unknown");
  assert.ok(calls.every((call) => call.options.method === "GET"));
});

test("reports unavailable endpoints as not verified", async () => {
  const calls = mockComfy({
    "/object_info": new Error("offline"),
    "/models/checkpoints": new Error("offline"),
    "/models/ipadapter": new Error("offline"),
    "/models/clip_vision": new Error("offline")
  });
  const result = await checkComfyUIWorkflowReadiness();

  assert.equal(result.ready, false);
  assert.equal(result.checks.length, 4);
  assert.ok(result.checks.every((item) => item.state === "unknown"));
  assert.ok(calls.every((call) => call.options.method === "GET"));
});
