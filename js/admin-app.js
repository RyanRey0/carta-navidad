/* ==========================================================================
   Panel de Administrador (admin.html)
   Gestiona equipos localmente, asigna las 16 bolas de nieve sin repetir
   y genera un único enlace comprimido (#e=...) para compartir en el grupo.
   ========================================================================== */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  THEMES,
  GLOBE_CATEGORIES,
  GLOBE_SCENES,
  GLOBE_BASES,
  SNOW_STYLES,
  GLOBE_PLATES,
  getMessagePool,
  parseTeamLines,
  assignTeamRoster,
  scopeSvgIds,
  sanitizeText,
  sanitizeEmail,
  hashString,
  mulberry32
} from "./catalog.js";
import { buildTeamUrl, buildCardUrl } from "./codec.js";

const STORAGE_KEY = "carta_navidad_admin_v1";

const SAMPLE_LIST = [
  "Sofía Quispe | sofia.quispe@ejemplo.com | Gracias por tu energía y por liderar cada detalle este año.",
  "Mateo Salazar | mateo.salazar@ejemplo.com | Un gusto enorme hacer equipo contigo en cada proyecto.",
  "Valeria Torres | valeria.torres@ejemplo.com | Gracias por sumar calma, ideas frescas y gran compañerismo.",
  "Diego Paredes | diego.paredes@ejemplo.com",
  "Camila Rojas",
  "Sebastián Vega"
].join("\n");

/* ================= DOM ================= */
const ambientCanvas = document.getElementById("ambient-canvas");
const ambientCtx = ambientCanvas.getContext("2d");

const teamShareUrlInput = document.getElementById("team-share-url");
const copyTeamUrlBtn = document.getElementById("copy-team-url-btn");
const openTeamUrlBtn = document.getElementById("open-team-url-btn");
const shareBadge = document.getElementById("share-badge");
const statScenes = document.getElementById("stat-scenes");
const statThemes = document.getElementById("stat-themes");
const statMsgs = document.getElementById("stat-msgs");
const statPeru = document.getElementById("stat-peru");
const statMundo = document.getElementById("stat-mundo");
const statClasica = document.getElementById("stat-clasica");
const statEmails = document.getElementById("stat-emails");
const exportJsonBtn = document.getElementById("export-json-btn");
const importJsonBtn = document.getElementById("import-json-btn");
const importJsonInput = document.getElementById("import-json-input");

const teamTitleInput = document.getElementById("admin-team-title");
const senderInput = document.getElementById("admin-sender");
const relationSelect = document.getElementById("admin-relation");
const googleClientIdInput = document.getElementById("admin-google-client-id");
const googleAuthStatus = document.getElementById("google-auth-status");
const googleOriginCode = document.getElementById("google-origin-code");
const copyOriginBtn = document.getElementById("copy-origin-btn");
const resetGoogleIdBtn = document.getElementById("reset-google-id-btn");
const bulkTextarea = document.getElementById("bulk-textarea");
const applyBulkBtn = document.getElementById("apply-bulk-btn");
const loadSampleBtn = document.getElementById("load-sample-btn");
const shuffleAllBtn = document.getElementById("shuffle-all-btn");
const addMemberBtn = document.getElementById("add-member-btn");
const rosterList = document.getElementById("roster-list");
const globeGalleryBody = document.getElementById("globe-gallery-body");
const toastEl = document.getElementById("toast");

let toastTimer = null;
let shareUpdateSeq = 0;

function showToast(msg, duration = 2600) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), duration);
}

/* ================= ESTADO ================= */
function createDefaultState() {
  const next = assignTeamRoster({
    teamTitle: "Nuestro Equipo",
    sender: "",
    relation: "trabajo",
    seed: `nav${new Date().getFullYear()}`,
    googleClientId: DEFAULT_GOOGLE_CLIENT_ID,
    members: []
  });
  next.googleAuthDisabled = false;
  return next;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.members)) {
      return createDefaultState();
    }
    const googleAuthDisabled = Boolean(parsed.googleAuthDisabled);
    const resolvedGoogleId = parsed.googleClientId
      ? parsed.googleClientId
      : (googleAuthDisabled ? "" : DEFAULT_GOOGLE_CLIENT_ID);
    const next = assignTeamRoster({
      teamTitle: parsed.teamTitle || "Nuestro Equipo",
      sender: parsed.sender || "",
      relation: parsed.relation || "trabajo",
      seed: parsed.seed || `nav${new Date().getFullYear()}`,
      googleClientId: resolvedGoogleId,
      members: parsed.members
    });
    next.googleAuthDisabled = googleAuthDisabled;
    return next;
  } catch (err) {
    return createDefaultState();
  }
}

let state = loadState();

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {}
}

function escapeAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getCategoryLabel(cat) {
  if (cat === "peru") return "Perú";
  if (cat === "mundo") return "Mundo";
  return "Clásica";
}

function buildSceneOptionsHtml(selectedIdx) {
  return GLOBE_CATEGORIES.map((cat) => {
    const items = GLOBE_SCENES
      .map((s, idx) => ({ s, idx }))
      .filter((entry) => entry.s.category === cat.id)
      .map(({ s, idx }) => {
        const label = s.location && s.location.toLowerCase() !== s.name.toLowerCase()
          ? `${s.name} (${s.location})`
          : s.name;
        return `<option value="${idx}"${idx === selectedIdx ? " selected" : ""}>${escapeAttr(label)}</option>`;
      })
      .join("");
    return `<optgroup label="${escapeAttr(cat.label)}">${items}</optgroup>`;
  }).join("");
}

function buildThemeOptionsHtml(selectedIdx) {
  return THEMES.map((t, idx) => (
    `<option value="${idx}"${idx === selectedIdx ? " selected" : ""}>${escapeAttr(t.name)}</option>`
  )).join("");
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch (err) {
    // Fallback
    const tmp = document.createElement("textarea");
    tmp.value = text;
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    try { document.execCommand("copy"); showToast(successMsg); }
    catch (e) { showToast("Copia el enlace manualmente desde el recuadro."); }
    document.body.removeChild(tmp);
  }
}

function updateGoogleAuthStatusUi() {
  const hasId = Boolean(sanitizeText(state.googleClientId || "", 120));
  if (hasId) {
    googleAuthStatus.textContent = "Activo en enlace";
    googleAuthStatus.classList.add("is-active");
  } else {
    googleAuthStatus.textContent = "Opcional";
    googleAuthStatus.classList.remove("is-active");
  }
}

/* ================= ACTUALIZACIÓN EN VIVO DEL ENLACE ================= */
async function refreshShareLinkAndStats() {
  persistState();
  updateGoogleAuthStatusUi();
  const seq = ++shareUpdateSeq;

  const uniqueScenes = new Set();
  const uniqueThemes = new Set();
  const uniqueMsgs = new Set();
  let peruCount = 0;
  let mundoCount = 0;
  let clasicaCount = 0;
  let emailCount = 0;

  state.members.forEach((m) => {
    uniqueScenes.add(m.sceneIdx);
    uniqueThemes.add(m.themeIdx);
    uniqueMsgs.add(m.customNote ? `note:${m.customNote}` : `msg:${m.msgIdx}`);
    const cat = GLOBE_SCENES[m.sceneIdx]?.category;
    if (cat === "peru") peruCount += 1;
    else if (cat === "mundo") mundoCount += 1;
    else clasicaCount += 1;
    if (sanitizeEmail(m.email || "")) emailCount += 1;
  });

  statScenes.textContent = String(uniqueScenes.size);
  if (statThemes) statThemes.textContent = String(uniqueThemes.size);
  if (statMsgs) statMsgs.textContent = String(uniqueMsgs.size);
  statPeru.textContent = String(peruCount);
  statMundo.textContent = String(mundoCount);
  statClasica.textContent = String(clasicaCount);
  if (statEmails) statEmails.textContent = `${emailCount} / ${state.members.length}`;

  if (state.members.length === 0) {
    teamShareUrlInput.value = "";
    openTeamUrlBtn.removeAttribute("href");
    openTeamUrlBtn.classList.add("is-disabled");
    openTeamUrlBtn.setAttribute("aria-disabled", "true");
    shareBadge.textContent = "0 personas · agrega nombres";
    return;
  }

  const url = await buildTeamUrl(window.location.href, state);
  if (seq !== shareUpdateSeq) return;
  teamShareUrlInput.value = url;
  openTeamUrlBtn.href = url;
  openTeamUrlBtn.classList.remove("is-disabled");
  openTeamUrlBtn.setAttribute("aria-disabled", "false");
  const countLabel = `${state.members.length} ${state.members.length === 1 ? "persona" : "personas"}`;
  shareBadge.textContent = `${countLabel} · ${url.length} caract.`;
}

/* ================= RENDER ROSTER ================= */
function renderRoster() {
  rosterList.innerHTML = "";
  if (state.members.length === 0) {
    rosterList.innerHTML = `
      <div class="roster-empty">
        Aún no hay integrantes cargados.<br>
        Pega la lista a la izquierda o pulsa <strong>“Cargar equipo de ejemplo”</strong> y luego <strong>“Aplicar lista”</strong>.
      </div>`;
    refreshShareLinkAndStats();
    return;
  }

  state.members.forEach((member, idx) => {
    const scene = GLOBE_SCENES[member.sceneIdx] || GLOBE_SCENES[0];
    const card = document.createElement("div");
    card.className = "member-card";

    card.innerHTML = `
      <div class="member-thumb-wrap">
        <div class="member-globe-thumb" aria-hidden="true">${scopeSvgIds(scene.sceneSvg, `m${idx}`)}</div>
        <span class="member-cat-tag cat-${scene.category}">${getCategoryLabel(scene.category)}</span>
      </div>
      <div class="member-fields">
        <div class="member-controls">
          <div class="field">
            <label for="m-name-${idx}">Nombre</label>
            <input id="m-name-${idx}" type="text" maxlength="48" value="${escapeAttr(member.name)}">
          </div>
          <div class="field">
            <label for="m-scene-${idx}">Bola de nieve</label>
            <select id="m-scene-${idx}">${buildSceneOptionsHtml(member.sceneIdx)}</select>
          </div>
        </div>
        <div class="member-controls">
          <div class="field">
            <label for="m-email-${idx}">Correo Google (opcional)</label>
            <input id="m-email-${idx}" type="email" maxlength="120" placeholder="persona@gmail.com" value="${escapeAttr(member.email || "")}">
          </div>
          <div class="field">
            <label for="m-theme-${idx}">Tema de color</label>
            <select id="m-theme-${idx}">${buildThemeOptionsHtml(member.themeIdx)}</select>
          </div>
        </div>
        <div class="field">
          <label for="m-note-${idx}">Dedicatoria opcional</label>
          <input id="m-note-${idx}" type="text" maxlength="280" placeholder="O deja vacío para mensaje automático" value="${escapeAttr(member.customNote || "")}">
        </div>
        <div class="member-actions">
          <button type="button" class="btn btn-quiet btn-sm" data-action="reroll" title="Cambiar bola y estilo al azar">🎲 Cambiar</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="preview">Vista previa ↗</button>
          <button type="button" class="btn btn-quiet btn-sm" data-action="copy-direct">Enlace directo</button>
          <button type="button" class="btn btn-danger" data-action="remove" style="margin-left: auto;">Quitar</button>
        </div>
      </div>
    `;

    const nameEl = card.querySelector(`#m-name-${idx}`);
    const emailEl = card.querySelector(`#m-email-${idx}`);
    const sceneEl = card.querySelector(`#m-scene-${idx}`);
    const noteEl = card.querySelector(`#m-note-${idx}`);
    const themeEl = card.querySelector(`#m-theme-${idx}`);
    const thumbEl = card.querySelector(".member-globe-thumb");
    const catTagEl = card.querySelector(".member-cat-tag");

    nameEl.addEventListener("input", () => {
      state.members[idx].name = sanitizeText(nameEl.value, 48);
      refreshShareLinkAndStats();
    });

    emailEl.addEventListener("input", () => {
      state.members[idx].email = sanitizeEmail(emailEl.value);
      state.members[idx].emailHash = "";
      refreshShareLinkAndStats();
    });

    noteEl.addEventListener("input", () => {
      state.members[idx].customNote = sanitizeText(noteEl.value, 280);
      refreshShareLinkAndStats();
    });

    sceneEl.addEventListener("change", () => {
      const nextSceneIdx = Number(sceneEl.value);
      state.members[idx].sceneIdx = nextSceneIdx;
      const nextScene = GLOBE_SCENES[nextSceneIdx] || GLOBE_SCENES[0];
      thumbEl.innerHTML = scopeSvgIds(nextScene.sceneSvg, `m${idx}`);
      catTagEl.textContent = getCategoryLabel(nextScene.category);
      catTagEl.className = `member-cat-tag cat-${nextScene.category}`;
      refreshShareLinkAndStats();
    });

    themeEl.addEventListener("change", () => {
      state.members[idx].themeIdx = Number(themeEl.value);
      refreshShareLinkAndStats();
    });

    card.querySelector('[data-action="reroll"]').addEventListener("click", () => {
      const rng = mulberry32(hashString(`${member.name}|${Date.now()}|${idx}`));
      const poolLen = getMessagePool(state.relation).length;
      const usedScenes = new Set();
      const usedThemes = new Set();
      const usedMsgs = new Set();
      state.members.forEach((other, j) => {
        if (j === idx) return;
        usedScenes.add(other.sceneIdx);
        usedThemes.add(other.themeIdx);
        usedMsgs.add(other.msgIdx);
      });
      const pickUnused = (len, usedSet, currentVal) => {
        const free = [];
        for (let k = 0; k < len; k++) {
          if (k !== currentVal && !usedSet.has(k)) free.push(k);
        }
        if (free.length > 0) return free[Math.floor(rng() * free.length)];
        let next = Math.floor(rng() * len);
        if (len > 1 && next === currentVal) next = (next + 1) % len;
        return next;
      };
      state.members[idx] = {
        ...state.members[idx],
        sceneIdx: pickUnused(GLOBE_SCENES.length, usedScenes, member.sceneIdx),
        themeIdx: pickUnused(THEMES.length, usedThemes, member.themeIdx),
        baseIdx: Math.floor(rng() * GLOBE_BASES.length),
        snowIdx: Math.floor(rng() * SNOW_STYLES.length),
        plateIdx: Math.floor(rng() * GLOBE_PLATES.length),
        msgIdx: pickUnused(poolLen, usedMsgs, member.msgIdx)
      };
      renderRoster();
    });

    card.querySelector('[data-action="preview"]').addEventListener("click", async () => {
      const directUrl = await buildCardUrl(window.location.href, {
        ...state.members[idx],
        recipient: state.members[idx].name,
        sender: state.sender,
        relation: state.relation,
        seed: state.seed
      });
      window.open(directUrl, "_blank", "noopener");
    });

    card.querySelector('[data-action="copy-direct"]').addEventListener("click", async () => {
      const directUrl = await buildCardUrl(window.location.href, {
        ...state.members[idx],
        recipient: state.members[idx].name,
        sender: state.sender,
        relation: state.relation,
        seed: state.seed
      });
      await copyText(directUrl, `Enlace directo copiado para ${state.members[idx].name}`);
    });

    card.querySelector('[data-action="remove"]').addEventListener("click", () => {
      state.members.splice(idx, 1);
      renderRoster();
    });

    rosterList.appendChild(card);
  });

  refreshShareLinkAndStats();
}

/* ================= GALERÍA DE 16 BOLAS DE NIEVE ================= */
function renderGallery() {
  globeGalleryBody.innerHTML = GLOBE_CATEGORIES.map((cat) => {
    const items = GLOBE_SCENES.filter((s) => s.category === cat.id);
    const tiles = items.map((s) => `
      <div class="gallery-tile">
        <div class="gallery-orb" aria-hidden="true">${scopeSvgIds(s.sceneSvg, `gal-${s.id}`)}</div>
        <p class="gallery-name">${escapeAttr(s.name)}</p>
        <p class="gallery-loc">${escapeAttr(s.location)}</p>
      </div>
    `).join("");
    return `
      <div>
        <h3 class="gallery-group-title">${escapeAttr(cat.label)} (${items.length})</h3>
        <div class="gallery-grid">${tiles}</div>
      </div>
    `;
  }).join("");
}

/* ================= NIEVE AMBIENTAL SUAVE ================= */
const flakes = [];
function resizeAmbient() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ambientCanvas.width = Math.round(w * dpr);
  ambientCanvas.height = Math.round(h * dpr);
  ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(55, Math.max(24, Math.round((w * h) / 22000)));
  flakes.length = 0;
  for (let i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.9,
      vy: 14 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.28
    });
  }
}

let lastT = performance.now();
function animateAmbient(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const w = window.innerWidth;
  const h = window.innerHeight;
  ambientCtx.clearRect(0, 0, w, h);
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.vy * dt;
    f.x += Math.sin(now / 1600 + f.phase) * 10 * dt;
    if (f.y > h + 8) {
      f.y = -8;
      f.x = Math.random() * w;
    }
    ambientCtx.beginPath();
    ambientCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ambientCtx.fillStyle = "#ffffff";
    ambientCtx.globalAlpha = f.alpha;
    ambientCtx.fill();
  }
  ambientCtx.globalAlpha = 1;
  requestAnimationFrame(animateAmbient);
}

function updateApplyButtonLabel() {
  const count = parseTeamLines(bulkTextarea.value).length;
  applyBulkBtn.textContent = count > 0
    ? `Aplicar lista (${count} ${count === 1 ? "persona" : "personas"})`
    : "Aplicar lista";
}

function formatBulkLine(m) {
  const parts = [m.name];
  if (m.email) parts.push(m.email);
  if (m.customNote) parts.push(m.customNote);
  return parts.join(" | ");
}

function applyBulkLines({ silentIfEmpty = false } = {}) {
  const parsed = parseTeamLines(bulkTextarea.value);
  if (parsed.length === 0) {
    if (!silentIfEmpty) {
      showToast("Pega al menos un nombre en el cuadro de texto.");
      bulkTextarea.focus();
    }
    return false;
  }
  const cleanGid = sanitizeText(googleClientIdInput.value || "", 120);
  state = assignTeamRoster({
    teamTitle: sanitizeText(teamTitleInput.value, 60) || "Nuestro Equipo",
    sender: sanitizeText(senderInput.value, 48),
    relation: relationSelect.value,
    seed: `n${Date.now().toString(36).slice(-5)}`,
    googleClientId: cleanGid,
    members: parsed
  });
  state.googleAuthDisabled = !cleanGid;
  renderRoster();
  updateApplyButtonLabel();
  showToast(`¡Listo! ${state.members.length} cartas asignadas en un solo enlace.`);
  return true;
}

/* ================= EVENTOS ================= */
function init() {
  teamTitleInput.value = state.teamTitle;
  senderInput.value = state.sender;
  relationSelect.value = state.relation;
  googleClientIdInput.value = state.googleClientId || "";
  if (googleOriginCode && window.location && window.location.origin) {
    googleOriginCode.textContent = window.location.origin;
  }

  if (state.members.length > 0 && !bulkTextarea.value.trim()) {
    bulkTextarea.value = state.members.map(formatBulkLine).join("\n");
  }
  updateApplyButtonLabel();

  renderGallery();
  renderRoster();
  resizeAmbient();
  window.addEventListener("resize", resizeAmbient);
  requestAnimationFrame(animateAmbient);

  teamTitleInput.addEventListener("input", () => {
    state.teamTitle = sanitizeText(teamTitleInput.value, 60) || "Nuestro Equipo";
    refreshShareLinkAndStats();
  });

  senderInput.addEventListener("input", () => {
    state.sender = sanitizeText(senderInput.value, 48);
    refreshShareLinkAndStats();
  });

  relationSelect.addEventListener("change", () => {
    state.relation = relationSelect.value;
    const poolLen = getMessagePool(state.relation).length;
    state.members = state.members.map((m, idx) => ({
      ...m,
      msgIdx: idx % poolLen
    }));
    refreshShareLinkAndStats();
  });

  googleClientIdInput.addEventListener("input", () => {
    state.googleClientId = sanitizeText(googleClientIdInput.value, 120);
    state.googleAuthDisabled = !state.googleClientId;
    refreshShareLinkAndStats();
  });

  copyOriginBtn.addEventListener("click", () => {
    const origin = googleOriginCode ? googleOriginCode.textContent : window.location.origin;
    copyText(origin, "Origen autorizado copiado.");
  });

  if (resetGoogleIdBtn) {
    resetGoogleIdBtn.addEventListener("click", () => {
      googleClientIdInput.value = DEFAULT_GOOGLE_CLIENT_ID;
      state.googleClientId = DEFAULT_GOOGLE_CLIENT_ID;
      state.googleAuthDisabled = false;
      refreshShareLinkAndStats();
      showToast("Client ID predeterminado restaurado.");
    });
  }

  bulkTextarea.addEventListener("input", updateApplyButtonLabel);

  loadSampleBtn.addEventListener("click", () => {
    bulkTextarea.value = SAMPLE_LIST;
    if (!senderInput.value.trim()) {
      senderInput.value = "Tu equipo";
      state.sender = "Tu equipo";
    }
    updateApplyButtonLabel();
    showToast("Lista de ejemplo cargada. Pulsa “Aplicar lista”.");
  });

  applyBulkBtn.addEventListener("click", () => {
    applyBulkLines();
  });

  shuffleAllBtn.addEventListener("click", () => {
    if (state.members.length === 0) {
      showToast("Primero agrega integrantes al equipo.");
      return;
    }
    const prevDisabled = Boolean(state.googleAuthDisabled);
    state = assignTeamRoster({
      teamTitle: state.teamTitle,
      sender: state.sender,
      relation: state.relation,
      seed: `r${Math.floor(Math.random() * 99999)}`,
      googleClientId: state.googleClientId,
      members: state.members.map((m) => ({
        name: m.name,
        email: m.email || "",
        customNote: m.customNote || ""
      }))
    });
    state.googleAuthDisabled = prevDisabled;
    renderRoster();
    showToast("Bolas de nieve, colores y mensajes mezclados sin repetición.");
  });

  addMemberBtn.addEventListener("click", () => {
    const usedScenes = new Set(state.members.map((m) => m.sceneIdx));
    const usedThemes = new Set(state.members.map((m) => m.themeIdx));
    const usedMsgs = new Set(state.members.map((m) => m.msgIdx));
    const poolLen = getMessagePool(state.relation).length;
    const findFree = (len, usedSet, fallbackIdx) => {
      for (let i = 0; i < len; i++) {
        if (!usedSet.has(i)) return i;
      }
      return fallbackIdx % len;
    };
    const idx = state.members.length;
    state.members.push({
      name: `Invitado ${idx + 1}`,
      email: "",
      emailHash: "",
      customNote: "",
      sceneIdx: findFree(GLOBE_SCENES.length, usedScenes, idx),
      themeIdx: findFree(THEMES.length, usedThemes, idx),
      baseIdx: idx % GLOBE_BASES.length,
      snowIdx: idx % SNOW_STYLES.length,
      plateIdx: idx % GLOBE_PLATES.length,
      msgIdx: findFree(poolLen, usedMsgs, idx)
    });
    renderRoster();
    const lastInput = document.getElementById(`m-name-${idx}`);
    if (lastInput) {
      lastInput.focus();
      lastInput.select();
    }
  });

  copyTeamUrlBtn.addEventListener("click", async () => {
    if (state.members.length === 0) {
      const applied = applyBulkLines({ silentIfEmpty: true });
      if (!applied) {
        showToast("Primero pega los nombres de tu equipo y pulsa «Aplicar lista».");
        bulkTextarea.focus();
        return;
      }
      await refreshShareLinkAndStats();
    }
    if (!teamShareUrlInput.value) {
      await refreshShareLinkAndStats();
    }
    copyText(teamShareUrlInput.value, "Enlace único del equipo copiado.");
  });

  openTeamUrlBtn.addEventListener("click", async (ev) => {
    if (state.members.length === 0) {
      ev.preventDefault();
      const applied = applyBulkLines({ silentIfEmpty: true });
      if (!applied) {
        showToast("Primero pega los nombres de tu equipo y pulsa «Aplicar lista».");
        bulkTextarea.focus();
        return;
      }
      await refreshShareLinkAndStats();
      window.open(teamShareUrlInput.value, "_blank", "noopener");
    }
  });

  exportJsonBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "respaldo_cartas_navidad.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 3000);
    showToast("Respaldo JSON descargado.");
  });

  importJsonBtn.addEventListener("click", () => importJsonInput.click());
  importJsonInput.addEventListener("change", async () => {
    const file = importJsonInput.files && importJsonInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.members)) throw new Error("Formato inválido");
      const disabled = Boolean(parsed.googleAuthDisabled);
      const gid = parsed.googleClientId || (disabled ? "" : DEFAULT_GOOGLE_CLIENT_ID);
      state = assignTeamRoster({ ...parsed, googleClientId: gid });
      state.googleAuthDisabled = disabled;
      teamTitleInput.value = state.teamTitle;
      senderInput.value = state.sender;
      relationSelect.value = state.relation;
      googleClientIdInput.value = state.googleClientId || "";
      bulkTextarea.value = state.members.map(formatBulkLine).join("\n");
      updateApplyButtonLabel();
      renderRoster();
      showToast(`Respaldo importado (${state.members.length} personas).`);
    } catch (err) {
      showToast("No se pudo leer el archivo JSON.");
    } finally {
      importJsonInput.value = "";
    }
  });
}

init();
