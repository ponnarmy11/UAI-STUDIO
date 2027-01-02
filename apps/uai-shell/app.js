import { checkOpenDirectorHealth } from "./opendirector-client.js";
import { initCharacterStudio } from "./character-studio.js";
import { initStoryboard } from "./storyboard.js";
import { initTimelinePreview } from "./timeline-preview.js";
import { initComfyUIStatus } from "./comfyui-client.js";

(() => {
  const STORE_KEY = "uai-studio.projects.v1";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const views = ["dashboard","generator","storyboard","characters","timeline","library"];
  let projects = loadProjects();
  let toastTimer;
  function loadProjects() {
    try { const value = JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(projects)); return true; }
    catch { showToast("Browser storage is unavailable. Your project was not saved."); return false; }
  }
  function showToast(message) {
    const node = $("#toast"); node.textContent = message; node.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
  }
  function renderHostStatus(state, message) {
    const pill = $("#connectionPill");
    const dot = $("#hostStatusDot");
    const connected = state === "connected";
    pill.dataset.state = state;
    pill.innerHTML = "<i></i> " + (connected ? "HOST CONNECTED" : state === "checking" ? "CHECKING HOST" : "HOST OFFLINE");
    dot.classList.toggle("is-connected", connected);
    dot.classList.toggle("is-offline", state === "offline");
    $("#hostStatusTitle").textContent = connected ? "OpenDirector connected" : "OpenDirector runtime";
    $("#hostStatusText").textContent = message;
  }
  async function refreshOpenDirector() {
    renderHostStatus("checking", "Checking local Project Host...");
    try {
      await checkOpenDirectorHealth();
      renderHostStatus("connected", "Local Host reachable · read-only");
    } catch {
      renderHostStatus("offline", "Not reachable · local demo remains available");
    }
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  }
  function renderProjects() {
    $("#projectCount").textContent = projects.length;
    $("#progressCount").textContent = projects.length;
    const empty = '<article class="empty-card"><div class="empty-art"><span>✳</span><span>▧</span><span>◉</span></div><h3>Your next story starts here</h3><p>Create a project to bring your idea, shots and edits into one workspace.</p><button class="outline-button" data-action="new">Create your first project</button></article>';
    const cards = projects.map((p) => '<article class="project-card"><div class="project-thumb">✳</div><h3>' + escapeHTML(p.name) + '</h3><p>' + escapeHTML(p.description || "Creative project · Ready for planning") + '</p><small>Created ' + new Date(p.createdAt).toLocaleDateString() + '</small></article>').join("");
    $("#projectGrid").innerHTML = cards || empty; renderLibrary();
  }
  function renderLibrary() {
    const query = ($("#projectSearch")?.value || "").trim().toLowerCase();
    const filtered = projects.filter((p) => (p.name + " " + (p.description || "")).toLowerCase().includes(query));
    $("#libraryGrid").innerHTML = filtered.length ? filtered.map((p) => '<article class="project-card"><div class="project-thumb">✳</div><h3>' + escapeHTML(p.name) + '</h3><p>' + escapeHTML(p.description || "Creative project") + '</p><small>Created ' + new Date(p.createdAt).toLocaleDateString() + '</small></article>').join("") : '<article class="empty-card"><h3>' + (projects.length ? "No matching projects" : "No projects yet") + '</h3><p>' + (projects.length ? "Try another search term." : "Create a project and it will appear here.") + '</p><button class="outline-button" data-action="new">＋ New project</button></article>';
  }
  function navigate(view) {
    if (!views.includes(view)) return;
    $$(".view").forEach((node) => node.classList.toggle("active-view", node.id === "view-" + view));
    $$(".nav-item").forEach((node) => node.classList.toggle("active", node.dataset.view === view));
    const active = $(".nav-item[data-view=" + view + "]");
    $("#crumb").textContent = active ? active.textContent.trim() : "Overview";
    $("#sidebar").classList.remove("open");
    if (view === "library") renderLibrary();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function openProjectDialog() { $("#projectForm").reset(); $("#projectDialog").showModal(); $("#projectName").focus(); }
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.view)));
  $$("[data-go]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.go)));
  ["#newProject","#newProjectTop","#newProjectLibrary"].forEach((selector) => $(selector).addEventListener("click", openProjectDialog));
  $("#projectGrid").addEventListener("click", (event) => { if (event.target.closest('[data-action="new"]')) openProjectDialog(); });
  $("#libraryGrid").addEventListener("click", (event) => { if (event.target.closest('[data-action="new"]')) openProjectDialog(); });
  $("#projectForm").addEventListener("submit", (event) => {
    event.preventDefault(); const name = $("#projectName").value.trim(); if (!name) return;
    projects.unshift({id:(crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),name,description:$("#projectDescription").value.trim(),createdAt:new Date().toISOString()});
    if (persist()) { $("#projectDialog").close(); renderProjects(); window.dispatchEvent(new Event("uai-projects-updated")); navigate("library"); showToast("Project created and saved on this device."); }
  });
  $("#projectSearch").addEventListener("input", renderLibrary);
  $("#promptInput").addEventListener("input", (event) => { $("#charCount").textContent = event.target.value.length + " / 1800"; });
  $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#helpButton").addEventListener("click", () => $("#infoDialog").showModal());
  $("#refreshConnection").addEventListener("click", refreshOpenDirector);
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") $("#sidebar").classList.remove("open"); });
  renderProjects();
  initCharacterStudio({ showToast });
  initStoryboard({
    showToast,
    onUseShot: (shot, aspectRatio) => {
      const prompt = $("#promptInput");
      if (prompt.value.trim() && !window.confirm("Replace the current video prompt with this storyboard shot?")) return;
      prompt.value = [shot.title, shot.prompt, "Camera: " + shot.camera, "Duration: " + shot.duration + " seconds"].join(String.fromCharCode(10));
      $("#charCount").textContent = prompt.value.length + " / 1800";
      const formats = { "9:16": "Portrait · 9:16", "16:9": "Landscape · 16:9", "1:1": "Square · 1:1" };
      $("#formatSelect").value = formats[aspectRatio] || formats["9:16"];
      navigate("generator");
      showToast("Shot brief copied to the video generator. Nothing was submitted.");
    }
  });
  initTimelinePreview();
  initComfyUIStatus({ showToast });
  refreshOpenDirector();
})();