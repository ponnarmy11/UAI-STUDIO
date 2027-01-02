const STORAGE_KEY = "uai-studio.storyboard.v1";

function downloadJSON(value, filename) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function readBoard() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!value || !Array.isArray(value.shots)) return { title: "", format: "9:16", shots: [] };
    return { title: typeof value.title === "string" ? value.title : "", format: ["9:16", "16:9", "1:1"].includes(value.format) ? value.format : "9:16", shots: value.shots.filter((shot) => shot && typeof shot.id === "string" && typeof shot.title === "string" && typeof shot.prompt === "string" && Number.isFinite(shot.duration) && shot.duration > 0 && typeof shot.camera === "string") };
  } catch {
    return { title: "", format: "9:16", shots: [] };
  }
}

export function initStoryboard({ showToast }) {
  const $ = (selector) => document.querySelector(selector);
  const title = $("#storyboardTitle");
  const format = $("#storyboardFormat");
  const form = $("#shotForm");
  const list = $("#storyboardShots");
  let board = readBoard();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
      return true;
    } catch {
      showToast("Browser storage is unavailable. Changes were not saved.");
      return false;
    }
  }

  function render() {
    title.value = board.title;
    format.value = board.format;
    const total = board.shots.reduce((sum, shot) => sum + shot.duration, 0);
    $("#storyboardShotCount").textContent = board.shots.length + (board.shots.length === 1 ? " shot" : " shots");
    $("#storyboardDuration").textContent = total + " sec";
    $("#storyboardStatus").textContent = board.shots.length ? "LOCAL DRAFT" : "DRAFT";
    list.replaceChildren();
    if (!board.shots.length) {
      const empty = document.createElement("article");
      empty.className = "empty-card";
      const heading = document.createElement("h3");
      heading.textContent = "No shots yet";
      const note = document.createElement("p");
      note.textContent = "Add your first shot to start building the sequence.";
      empty.append(heading, note);
      list.append(empty);
      return;
    }
    board.shots.forEach((shot, index) => {
      const card = document.createElement("article");
      card.className = "shot-card";
      const number = document.createElement("div");
      number.className = "shot-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const body = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = shot.title;
      const prompt = document.createElement("p");
      prompt.textContent = shot.prompt;
      const details = document.createElement("div");
      details.className = "shot-details";
      const duration = document.createElement("span");
      duration.textContent = shot.duration + " sec";
      const camera = document.createElement("span");
      camera.textContent = shot.camera;
      details.append(duration, camera);
      body.append(heading, prompt, details);
      const actions = document.createElement("div");
      actions.className = "shot-actions";
      const up = document.createElement("button");
      up.type = "button"; up.textContent = "↑"; up.setAttribute("aria-label", "Move shot up"); up.disabled = index === 0;
      up.addEventListener("click", () => move(index, -1));
      const down = document.createElement("button");
      down.type = "button"; down.textContent = "↓"; down.setAttribute("aria-label", "Move shot down"); down.disabled = index === board.shots.length - 1;
      down.addEventListener("click", () => move(index, 1));
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "remove-shot"; remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        if (!confirm("Delete shot: " + shot.title + "?")) return;
        const previous = board.shots;
        board.shots = previous.filter((item) => item.id !== shot.id);
        if (persist()) render(); else board.shots = previous;
      });
      actions.append(up, down, remove);
      card.append(number, body, actions);
      list.append(card);
    });
  }

  function move(index, offset) {
    const target = index + offset;
    if (target < 0 || target >= board.shots.length) return;
    [board.shots[index], board.shots[target]] = [board.shots[target], board.shots[index]];
    if (persist()) render();
  }

  title.addEventListener("input", () => { board.title = title.value; persist(); });
  format.addEventListener("change", () => { board.format = format.value; persist(); });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const shotTitle = $("#shotTitle").value.trim();
    const prompt = $("#shotPrompt").value.trim();
    const duration = Number($("#shotDuration").value);
    if (!shotTitle || !prompt || !Number.isInteger(duration) || duration < 1 || duration > 60) {
      showToast("Enter a shot name, scene prompt and duration from 1 to 60 seconds.");
      return;
    }
    board.shots.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title: shotTitle, prompt, duration, camera: $("#shotCamera").value });
    if (persist()) {
      form.reset();
      $("#shotDuration").value = "5";
      render();
      showToast("Shot added to your local storyboard.");
    } else board.shots.pop();
  });
  $("#exportStoryboard").addEventListener("click", () => {
    if (!board.shots.length) { showToast("Add at least one shot before exporting."); return; }
    const safeTitle = (board.title || "uai-storyboard").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "uai-storyboard";
    downloadJSON({ schema: "uai-studio.storyboard.v1", exportedAt: new Date().toISOString(), title: board.title, format: board.format, totalDurationSeconds: board.shots.reduce((sum, shot) => sum + shot.duration, 0), shots: board.shots }, safeTitle + ".json");
    showToast("Storyboard JSON exported. No generation job was started.");
  });
  render();
}
