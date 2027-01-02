const PROJECTS_KEY = "uai-studio.projects.v1";
const STORYBOARDS_KEY = "uai-studio.storyboards.v1";
const UNASSIGNED = "__unassigned__";

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function initTimelinePreview() {
  const $ = (selector) => document.querySelector(selector);
  const select = $("#timelineProject");
  const preview = $("#timelinePreview");
  let activeProjectId = UNASSIGNED;

  function refreshProjects() {
    const projects = readJSON(PROJECTS_KEY, []);
    const previous = select.value || activeProjectId;
    select.replaceChildren();
    const personal = document.createElement("option");
    personal.value = UNASSIGNED;
    personal.textContent = "Personal / Unassigned";
    select.append(personal);
    (Array.isArray(projects) ? projects : []).filter((item) => item && typeof item.id === "string" && typeof item.name === "string").forEach((project) => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      select.append(option);
    });
    const exists = previous === UNASSIGNED || [...select.options].some((option) => option.value === previous);
    activeProjectId = exists ? previous : UNASSIGNED;
    select.value = activeProjectId;
    render();
  }

  function render() {
    const projects = readJSON(PROJECTS_KEY, []);
    const boards = readJSON(STORYBOARDS_KEY, {});
    const project = Array.isArray(projects) ? projects.find((item) => item && item.id === activeProjectId) : null;
    const board = boards && typeof boards === "object" && !Array.isArray(boards) ? boards[activeProjectId] : null;
    const shots = board && Array.isArray(board.shots) ? board.shots.filter((shot) => shot && typeof shot.title === "string" && Number.isFinite(shot.duration) && shot.duration > 0) : [];
    const total = shots.reduce((sum, shot) => sum + shot.duration, 0);
    $("#timelineProjectTitle").textContent = project ? project.name : "Personal storyboard";
    $("#timelineShotCount").textContent = shots.length + (shots.length === 1 ? " shot" : " shots");
    $("#timelineDuration").textContent = total + " sec";
    $("#timelineStatus").textContent = shots.length ? "PLANNING PREVIEW" : "NO SHOTS";
    preview.replaceChildren();
    if (!shots.length) {
      const empty = document.createElement("p");
      empty.className = "timeline-empty";
      empty.textContent = "Add shots in Storyboard to see the planned sequence here.";
      preview.append(empty);
      return;
    }
    shots.forEach((shot, index) => {
      const card = document.createElement("article");
      card.className = "timeline-shot";
      card.style.flexBasis = Math.max(145, (shot.duration / total) * 600) + "px";
      const heading = document.createElement("strong");
      heading.textContent = String(index + 1).padStart(2, "0") + " · " + shot.title;
      const details = document.createElement("span");
      details.textContent = shot.duration + " sec";
      card.append(heading, details);
      preview.append(card);
    });
  }

  select.addEventListener("change", () => {
    activeProjectId = select.value;
    render();
  });
  window.addEventListener("uai-projects-updated", refreshProjects);
  window.addEventListener("uai-storyboards-updated", render);
  window.addEventListener("storage", (event) => {
    if (event.key === PROJECTS_KEY) refreshProjects();
    if (event.key === STORYBOARDS_KEY) render();
  });
  refreshProjects();
}
