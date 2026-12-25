/* ==========================================================================
   Lógica principal de la carta interactiva (index.html)
   Soporta 3 modos vía hash:
   - #e=...  Enlace único del equipo (pantalla para escribir nombre)
   - #c=...  Enlace directo individual (abre el sobre directamente)
   - (vacío) Vista de demostración con acceso al panel admin.html
   ========================================================================== */

import {
  GLOBE_SCENES,
  SNOW_STYLES,
  WISHES,
  sanitizeText,
  findTeamMemberByTypedName,
  hashEmail,
  parseGoogleJwt,
  slugify,
  getSeasonalRibbon,
  resolveCardPresentation,
  hashString
} from "./catalog.js";
import { parseLocationHash, encodeTeamHash } from "./codec.js";
import { renderStoryPngBlob, renderStoryVideoBlob } from "./exporter.js?v=20261225c";
import {
  getGlobeMotionSpeed,
  computeGlobeActorTransform,
  applySvgActorTransform,
  drawGlobeSceneFx
} from "./globe-anim.js";

/* ================= DOM ================= */
const ambientCanvas = document.getElementById("ambient-canvas");
const ambientCtx = ambientCanvas.getContext("2d");

const teamGateStage = document.getElementById("team-gate-stage");
const gateKicker = document.getElementById("gate-kicker");
const gateTitle = document.getElementById("gate-title");
const gateSubtitle = document.getElementById("gate-subtitle");
const gateGoogleSection = document.getElementById("gate-google-section");
const gateWebviewWarn = document.getElementById("gate-webview-warn");
const googleSignInBtnWrap = document.getElementById("google-signin-btn-wrap");
const gateGoogleStatus = document.getElementById("gate-google-status");
const gateManualDetails = document.getElementById("gate-manual-details");
const gateManualSummary = document.getElementById("gate-manual-summary");
const gateForm = document.getElementById("gate-form");
const gateNameInput = document.getElementById("gate-name-input");
const gateCandidatesBox = document.getElementById("gate-candidates-box");
const gateCandidatesLabel = document.getElementById("gate-candidates-label");
const gateCandidatesList = document.getElementById("gate-candidates-list");
const gateNoMatch = document.getElementById("gate-no-match");
const gateNoMatchText = document.getElementById("gate-no-match-text");
const gateFallbackBtn = document.getElementById("gate-fallback-btn");
const gateErrorBox = document.getElementById("gate-error-box");
const gateErrorText = document.getElementById("gate-error-text");
const gateMeta = document.getElementById("gate-meta");

const envelopeStage = document.getElementById("envelope-stage");
const envelopeEl = document.getElementById("envelope");
const waxSealBtn = document.getElementById("wax-seal-btn");
const envRecipientLabel = document.getElementById("env-recipient-label");
const envPeekText = document.getElementById("env-peek-text");
const envelopeKicker = document.getElementById("envelope-kicker");
const savedTeamBanner = document.getElementById("saved-team-banner");
const savedTeamBannerText = document.getElementById("saved-team-banner-text");
const openSavedTeamBtn = document.getElementById("open-saved-team-btn");
const fallbackBanner = document.getElementById("fallback-banner");
const fallbackBannerText = document.getElementById("fallback-banner-text");
const switchPersonBtn = document.getElementById("switch-person-btn");
const envChangePersonBtn = document.getElementById("env-change-person-btn");

const cardStage = document.getElementById("card-stage");
const seasonalRibbon = document.getElementById("seasonal-ribbon");
const starCrest = document.getElementById("star-crest");
const stationeryCard = document.getElementById("stationery-card");

const snowGlobeWrap = document.getElementById("snow-globe-wrap");
const globeDome = document.getElementById("globe-dome");
const globeScene = document.getElementById("globe-scene");
const globeCanvas = document.getElementById("globe-canvas");
const globeCtx = globeCanvas.getContext("2d");
const globePlate = document.getElementById("globe-plate");
const globeSceneBadge = document.getElementById("globe-scene-badge");
const globeWish = document.getElementById("globe-wish");
const motionPermBtn = document.getElementById("motion-perm-btn");

const frostWrap = document.getElementById("frost-wrap");
const frostCanvas = document.getElementById("frost-canvas");
const frostCtx = frostCanvas.getContext("2d");
const greetingHeading = document.getElementById("greeting-heading");

const cardMessageWrap = document.getElementById("card-message-wrap");
const cardMessage = document.getElementById("card-message");
const customNoteEl = document.getElementById("custom-note");
const signatureBlock = document.getElementById("signature-block");
const signatureName = document.getElementById("signature-name");
const storyCardMark = document.getElementById("story-card-mark");

const shareStoryBtn = document.getElementById("share-story-btn");
const shakeBtn = document.getElementById("shake-btn");
const shakeBtnLabel = document.getElementById("shake-btn-label");
const meltBtn = document.getElementById("melt-btn");
const replayBtn = document.getElementById("replay-btn");
const adminLinkPill = document.getElementById("admin-link-pill");

const storyModal = document.getElementById("story-modal");
const storyCloseBtn = document.getElementById("story-close-btn");
const tabStoryImg = document.getElementById("tab-story-img");
const tabStoryVideo = document.getElementById("tab-story-video");
const panelStoryImg = document.getElementById("panel-story-img");
const panelStoryVideo = document.getElementById("panel-story-video");

const storyImgLoading = document.getElementById("story-img-loading");
const storyPreviewImg = document.getElementById("story-preview-img");
const storyImgShareBtn = document.getElementById("story-img-share-btn");
const storyImgDownloadBtn = document.getElementById("story-img-download-btn");

const storyVideoIdle = document.getElementById("story-video-idle");
const storyVideoGenerateBtn = document.getElementById("story-video-generate-btn");
const storyVideoProgressBox = document.getElementById("story-video-progress-box");
const storyVideoProgressLabel = document.getElementById("story-video-progress-label");
const storyVideoProgressFill = document.getElementById("story-video-progress-fill");
const storyPreviewVideo = document.getElementById("story-preview-video");
const storyVideoMeta = document.getElementById("story-video-meta");
const storyVideoShareBtn = document.getElementById("story-video-share-btn");
const storyVideoDownloadBtn = document.getElementById("story-video-download-btn");
const storyVideoRegenBtn = document.getElementById("story-video-regen-btn");
const storyStatus = document.getElementById("story-status");

const toastEl = document.getElementById("toast");

/* ================= ESTADO ================= */
let mode = "demo";
let currentTeam = null;
let activeConfig = {
  recipient: "",
  sender: "",
  relation: "general",
  customNote: "",
  seed: "demo2026",
  sceneIdx: 0,
  themeIdx: 0,
  baseIdx: 0,
  snowIdx: 0,
  plateIdx: 0,
  msgIdx: 0
};
let presentation = resolveCardPresentation(activeConfig);
let isFallbackMember = false;

let wishCursor = 0;
let lastRevealedWish = "";
let frostRevealed = false;
let isCardVisible = false;
let isOpeningEnvelope = false;
let lastFrostWidth = 0;
let isFrostDrawing = false;
let lastFrostPoint = null;
let frostCheckCounter = 0;
let motionListenerAttached = false;
let motionGranted = false;
let lastShakeAt = 0;
let lastMotionVec = null;
let globeInitialized = false;
let lastSnowStyleId = "";
let globeAnimTime = 0;
let globeMotionPhase = 0;
let globeShakeCount = 0;
let globeMagicLevel = 0;
let globeMagicRemaining = 0;
let globeMagicTarget = 0;
let globeMagicToastShown = false;

let storyImgBlob = null;
let storyImgUrl = "";
let storyImgFilename = "";
let storyVideoBlob = null;
let storyVideoUrl = "";
let storyVideoFilename = "";
let storyVideoMime = "";
let isRecordingVideo = false;
let toastTimer = null;

function showToast(msg, duration = 2900) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), duration);
}

function getTeamSessionKey() {
  if (!currentTeam) return "";
  return `carta_navidad_sel_${hashString(window.location.hash.slice(0, 120))}`;
}

function getSceneBadgeLabel(globe) {
  if (!globe) return "";
  if (globe.location && globe.location.toLowerCase() !== globe.name.toLowerCase()) {
    return `${globe.name} · ${globe.location}`;
  }
  return globe.name;
}

/* ================= PRESENTACIÓN ================= */
function applyCardConfig(cfg, { fromTeam = false, isFallback = false } = {}) {
  activeConfig = { ...cfg };
  presentation = resolveCardPresentation(activeConfig);
  isFallbackMember = isFallback;
  wishCursor = 0;
  lastRevealedWish = "";
  globeAnimTime = 0;
  globeMotionPhase = 0;
  globeShakeCount = 0;
  globeMagicLevel = 0;
  globeMagicRemaining = 0;
  globeMagicTarget = 0;
  globeMagicToastShown = false;
  snowGlobeWrap.classList.remove("is-magic-active");
  resetExportCaches();

  const theme = presentation.theme;
  document.documentElement.setAttribute("data-theme", theme.id);
  const metaColor = document.querySelector('meta[name="theme-color"]');
  if (metaColor) metaColor.setAttribute("content", theme.themeColor);

  const year = new Date().getFullYear();
  document.title = activeConfig.recipient ? `Feliz Navidad, ${activeConfig.recipient}` : "Feliz Navidad";
  seasonalRibbon.textContent = getSeasonalRibbon();
  envelopeKicker.textContent = currentTeam && fromTeam
    ? `${currentTeam.teamTitle} · Navidad ${year}`
    : `Correspondencia · Navidad ${year}`;
  storyCardMark.textContent = `✦ Navidad ${year} ✦`;

  envRecipientLabel.textContent = activeConfig.recipient || "Ti";
  envPeekText.textContent = presentation.greeting;
  greetingHeading.textContent = presentation.greeting;

  snowGlobeWrap.setAttribute("data-globe-base", presentation.base.id);
  globePlate.textContent = presentation.plateText;
  globeScene.innerHTML = presentation.globe.sceneSvg;
  globeSceneBadge.textContent = getSceneBadgeLabel(presentation.globe);
  globeWish.textContent = "Toca o agita la bola de nieve para revelar un deseo.";

  if (lastSnowStyleId !== presentation.snowStyle.id) {
    globeInitialized = false;
    lastSnowStyleId = presentation.snowStyle.id;
    if (isCardVisible) initGlobeCanvas();
  }

  cardMessage.textContent = presentation.message;
  if (activeConfig.customNote) {
    customNoteEl.textContent = activeConfig.customNote;
    customNoteEl.hidden = false;
  } else {
    customNoteEl.textContent = "";
    customNoteEl.hidden = true;
  }

  if (activeConfig.sender) {
    signatureName.textContent = activeConfig.sender;
    signatureBlock.hidden = false;
  } else {
    signatureName.textContent = "";
    signatureBlock.hidden = true;
  }

  if (fromTeam && isFallback) {
    fallbackBannerText.textContent = `No estabas en la lista, así que creamos una postal especial para ${activeConfig.recipient}.`;
    fallbackBanner.hidden = false;
    envChangePersonBtn.hidden = true;
  } else if (fromTeam && activeConfig.recipient) {
    fallbackBanner.hidden = true;
    envChangePersonBtn.textContent = `¿No eres ${activeConfig.recipient}? Cambiar persona`;
    envChangePersonBtn.hidden = false;
  } else {
    fallbackBanner.hidden = true;
    envChangePersonBtn.hidden = true;
  }
}

function showStage(stageName) {
  teamGateStage.hidden = stageName !== "gate";
  envelopeStage.hidden = stageName !== "envelope";
  cardStage.hidden = stageName !== "card";
  isCardVisible = stageName === "card";
}

/* ================= TEAM GATE PRIVADO (SIN EXPONER LISTA) ================= */
let pendingFallbackName = "";

function hideGateCandidates() {
  gateCandidatesBox.hidden = true;
  gateCandidatesList.innerHTML = "";
}

function renderGateCandidates(candidates, labelText) {
  gateCandidatesList.innerHTML = "";
  if (!Array.isArray(candidates) || candidates.length === 0 || candidates.length > 8) {
    gateCandidatesLabel.textContent = "Hay varias personas con ese nombre. Escribe tu nombre y apellido completos.";
    gateCandidatesBox.hidden = false;
    return;
  }
  gateCandidatesLabel.textContent = labelText || "Encontramos nombres parecidos. Elige el tuyo:";
  candidates.forEach((member) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gate-candidate-btn";
    btn.setAttribute("role", "listitem");
    btn.textContent = member.name;
    btn.addEventListener("click", () => openTeamMember(member, false));
    gateCandidatesList.appendChild(btn);
  });
  gateCandidatesBox.hidden = false;
}

function openTeamMember(member, isFallback = false) {
  applyCardConfig(
    {
      recipient: member.name,
      sender: currentTeam.sender,
      relation: currentTeam.relation,
      seed: currentTeam.seed,
      customNote: member.customNote || "",
      sceneIdx: member.sceneIdx,
      themeIdx: member.themeIdx,
      baseIdx: member.baseIdx,
      snowIdx: member.snowIdx,
      plateIdx: member.plateIdx,
      msgIdx: member.msgIdx
    },
    { fromTeam: true, isFallback }
  );
  pendingFallbackName = "";
  gateNoMatch.hidden = true;
  hideGateCandidates();
  envelopeEl.classList.remove("is-opening");
  resetCardRevealState();
  showStage("envelope");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleGateSearch(rawName) {
  if (!currentTeam) return;
  const clean = sanitizeText(rawName, 48);
  gateNoMatch.hidden = true;
  hideGateCandidates();
  pendingFallbackName = "";

  const result = findTeamMemberByTypedName(currentTeam.members || [], clean);
  if (result.status === "empty") {
    showToast("Escribe tu nombre para abrir tu carta.");
    gateNameInput.focus();
    return;
  }
  if (result.status === "matched" && result.member) {
    openTeamMember(result.member, false);
    return;
  }
  if (result.status === "ambiguous") {
    renderGateCandidates(result.candidates, "Encontramos nombres parecidos. Elige el tuyo:");
    return;
  }

  pendingFallbackName = clean;
  gateNoMatchText.textContent = `No encontramos «${clean}» en la lista. Revisa cómo está escrito (prueba con tu nombre y apellido) o abre una carta especial para ti.`;
  gateFallbackBtn.textContent = `Abrir una carta especial para «${clean}»`;
  gateNoMatch.hidden = false;
}

/* ================= NIEVE AMBIENTAL Y CHISPAS ================= */
const ambientState = { width: 0, height: 0, flakes: [], sparks: [], time: 0, lastPointerSpark: 0 };

function createAmbientFlake(w, h, randomY) {
  const layer = Math.floor(Math.random() * 3);
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -10 - Math.random() * 30,
    r: layer === 0 ? 0.9 + Math.random() * 1.1 : layer === 1 ? 1.5 + Math.random() * 1.4 : 2.3 + Math.random() * 1.8,
    vy: layer === 0 ? 18 + Math.random() * 16 : layer === 1 ? 30 + Math.random() * 20 : 48 + Math.random() * 28,
    vx: (Math.random() - 0.5) * 14,
    drift: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: layer === 0 ? 0.28 + Math.random() * 0.22 : layer === 1 ? 0.42 + Math.random() * 0.28 : 0.62 + Math.random() * 0.3
  };
}

function resizeAmbientCanvas() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ambientState.width = w;
  ambientState.height = h;
  ambientCanvas.width = Math.round(w * dpr);
  ambientCanvas.height = Math.round(h * dpr);
  ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const targetCount = Math.min(92, Math.max(44, Math.round((w * h) / 12000)));
  while (ambientState.flakes.length < targetCount) {
    ambientState.flakes.push(createAmbientFlake(w, h, true));
  }
  if (ambientState.flakes.length > targetCount) ambientState.flakes.length = targetCount;
}

function drawStar(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
    ctx.lineTo(x + Math.cos(a + Math.PI / 4) * r * 0.55, y + Math.sin(a + Math.PI / 4) * r * 0.55);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function spawnSparks(x, y, count = 12, spread = 120, icy = false) {
  const palette = icy
    ? ["#ffffff", "#e2f2fc", "#c8e6fa", presentation.theme.sparkColors[0]]
    : presentation.theme.sparkColors;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.25 + Math.random() * 0.85) * spread;
    ambientState.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (icy ? 18 : 34),
      life: 0,
      maxLife: 0.55 + Math.random() * 0.65,
      size: 1.4 + Math.random() * 2.6,
      color: palette[Math.floor(Math.random() * palette.length)],
      star: Math.random() > 0.55
    });
  }
  if (ambientState.sparks.length > 260) {
    ambientState.sparks.splice(0, ambientState.sparks.length - 260);
  }
}

/* ================= FÍSICA BOLA DE NIEVE ================= */
const globeState = { size: 200, particles: [], turbulence: 0.15, swirlAngle: 0 };

function initGlobeCanvas() {
  const rect = globeDome.getBoundingClientRect();
  const size = Math.max(150, Math.round(rect.width || 190));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  globeState.size = size;
  globeCanvas.width = Math.round(size * dpr);
  globeCanvas.height = Math.round(size * dpr);
  globeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (!globeInitialized || globeState.particles.length === 0) {
    globeState.particles = [];
    const style = presentation.snowStyle || SNOW_STYLES[0];
    const auroraPalette = ["#eef8ff", "#b8eee6", "#f2df9c", "#d0e8f8"];
    const goldColor = presentation.theme.sparkColors[0] || "#f2d38a";

    for (let i = 0; i < style.count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * (size * 0.44);
      let r = 1 + Math.random() * 2.1;
      let alpha = 0.48 + Math.random() * 0.46;
      let color = "#ffffff";
      let isStar = false;
      let isSoft = false;
      let shimmer = false;

      if (style.id === "estrellas") {
        isStar = i % 3 === 0;
        color = i % 7 === 0 ? goldColor : "#ffffff";
        r = isStar ? 1.7 + Math.random() * 1.4 : 0.9 + Math.random() * 1.6;
        alpha = isStar ? 0.85 : 0.48 + Math.random() * 0.42;
      } else if (style.id === "esponjosa") {
        isSoft = true;
        r = 2.0 + Math.random() * 2.8;
        alpha = 0.42 + Math.random() * 0.42;
        color = i % 11 === 0 ? goldColor : "#ffffff";
      } else if (style.id === "aurora") {
        shimmer = true;
        color = auroraPalette[i % auroraPalette.length];
        r = 0.9 + Math.random() * 1.7;
        alpha = 0.62 + Math.random() * 0.34;
      } else {
        const isGold = i % 9 === 0;
        color = isGold ? goldColor : "#ffffff";
        r = isGold ? 1.5 + Math.random() * 1.5 : 1 + Math.random() * 2.1;
        alpha = isGold ? 0.85 : 0.48 + Math.random() * 0.46;
      }

      globeState.particles.push({
        x: size / 2 + Math.cos(angle) * dist,
        y: size / 2 + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.2) * 18,
        r,
        alpha,
        color,
        isStar,
        isSoft,
        shimmer,
        phase: Math.random() * Math.PI * 2,
        settled: false
      });
    }
    globeInitialized = true;
    globeState.turbulence = 0.68;
  }
}

function stepGlobe(dt) {
  if (!isCardVisible || !globeInitialized) return;
  const { size, particles } = globeState;
  const style = presentation.snowStyle || SNOW_STYLES[0];
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.485;
  const floorY = size * 0.825;

  globeCtx.clearRect(0, 0, size, size);
  globeAnimTime += dt;
  if (globeMagicRemaining > 0) {
    globeMagicRemaining = Math.max(0, globeMagicRemaining - dt);
  } else {
    globeMagicTarget = 0;
    snowGlobeWrap.classList.remove("is-magic-active");
  }
  globeMagicLevel += (globeMagicTarget - globeMagicLevel) * Math.min(1, dt * 3.8);
  globeMotionPhase += dt * getGlobeMotionSpeed(presentation.globe.id, globeMagicLevel);

  const actorTf = computeGlobeActorTransform(presentation.globe.id, {
    tSec: globeAnimTime,
    motionPhase: globeMotionPhase,
    magicLevel: globeMagicLevel
  });
  applySvgActorTransform(globeScene, actorTf);
  drawGlobeSceneFx(globeCtx, presentation.globe.id, {
    tSec: globeAnimTime,
    motionPhase: globeMotionPhase,
    magicLevel: globeMagicLevel,
    actorTx: actorTf.tx,
    actorTy: actorTf.ty,
    originX: 0,
    originY: 0,
    scale: size / 220,
    goldColor: presentation.theme.sparkColors[0] || "#f2d38a"
  });

  globeState.turbulence = Math.max(0, globeState.turbulence - dt * 0.38);
  globeState.swirlAngle += dt * (1.2 + globeState.turbulence * 4.5);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (globeState.turbulence > 0.08) {
      p.settled = false;
      const dx = p.x - cx;
      const dy = p.y - cy;
      const swirl = globeState.turbulence * 120;
      p.vx += (-dy / (radius || 1)) * swirl * dt + (Math.random() - 0.5) * 90 * globeState.turbulence * dt;
      p.vy += (dx / (radius || 1)) * swirl * dt * 0.65 - 12 * globeState.turbulence * dt;
    }

    if (!p.settled) {
      p.vx += Math.sin(globeState.swirlAngle + p.phase) * (p.isSoft ? 18 : 14) * dt;
      p.vy += (style.gravity + p.r * 7.5) * dt;
      const drag = Math.pow(0.985, dt * 60);
      p.vx *= drag;
      p.vy *= drag;
      if (p.vy > style.maxVy) p.vy = style.maxVy;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const rx = p.x - cx;
      const ry = p.y - cy;
      const dist = Math.hypot(rx, ry);
      if (dist > radius - p.r - 1) {
        const nx = rx / dist;
        const ny = ry / dist;
        p.x = cx + nx * (radius - p.r - 1);
        p.y = cy + ny * (radius - p.r - 1);
        const dot = p.vx * nx + p.vy * ny;
        p.vx -= 1.35 * dot * nx;
        p.vy -= 1.35 * dot * ny;
      }

      const normX = Math.min(1, Math.abs(p.x - cx) / radius);
      const curveFloor = floorY - Math.pow(normX, 2) * 14 - (p.phase % 1) * 8;
      if (p.y >= curveFloor && globeState.turbulence < 0.14 && p.vy > 0) {
        p.y = curveFloor;
        p.vx = 0;
        p.vy = 0;
        p.settled = true;
      }
    }

    const drawAlpha = p.shimmer
      ? p.alpha * (0.55 + 0.45 * Math.sin(globeState.swirlAngle * 2.2 + p.phase))
      : p.alpha;

    if (p.isStar) {
      drawStar(globeCtx, p.x, p.y, p.r, p.color, drawAlpha);
    } else if (p.isSoft) {
      globeCtx.beginPath();
      globeCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      globeCtx.fillStyle = p.color;
      globeCtx.globalAlpha = drawAlpha * 0.45;
      globeCtx.fill();
      globeCtx.beginPath();
      globeCtx.arc(p.x, p.y, p.r * 0.56, 0, Math.PI * 2);
      globeCtx.globalAlpha = Math.min(1, drawAlpha * 1.15);
      globeCtx.fill();
    } else {
      globeCtx.beginPath();
      globeCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      globeCtx.fillStyle = p.color;
      globeCtx.globalAlpha = drawAlpha;
      globeCtx.fill();
    }
  }
  globeCtx.globalAlpha = 1;
}

function revealNextWish() {
  const order = presentation.wishOrder;
  const idx = order[wishCursor % order.length];
  wishCursor += 1;
  const nextText = WISHES[idx];
  lastRevealedWish = nextText;

  globeWish.classList.add("is-swapping");
  setTimeout(() => {
    globeWish.textContent = `“${nextText}”`;
    globeWish.classList.remove("is-swapping");
  }, 180);
}

function triggerGlobeShake(intensity = 1) {
  const now = Date.now();
  if (now - lastShakeAt < 480) return;
  lastShakeAt = now;

  globeShakeCount += 1;
  if (globeShakeCount === 1) {
    globeMagicTarget = Math.max(globeMagicTarget, 0.45);
    globeMagicRemaining = Math.max(globeMagicRemaining, 3.2);
  } else {
    globeMagicTarget = 1.0;
    globeMagicRemaining = 12.0;
    snowGlobeWrap.classList.add("is-magic-active");
    if (!globeMagicToastShown) {
      globeMagicToastShown = true;
      showToast("✨ ¡La escena de tu bola de nieve cobró vida!", 2400);
    }
  }

  const power = Math.min(1.6, Math.max(0.7, intensity));
  globeState.turbulence = Math.max(globeState.turbulence, 0.95 * power);

  const cx = globeState.size / 2;
  const cy = globeState.size / 2;
  for (let i = 0; i < globeState.particles.length; i++) {
    const p = globeState.particles[i];
    p.settled = false;
    const angle = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5) * 1.4;
    const kick = (110 + Math.random() * 140) * power;
    p.vx += Math.cos(angle) * kick * 0.65 + (Math.random() - 0.5) * 110;
    p.vy += Math.sin(angle) * kick * 0.5 - 125 * power;
  }

  snowGlobeWrap.classList.remove("is-shaking");
  void snowGlobeWrap.offsetWidth;
  snowGlobeWrap.classList.add("is-shaking");

  if (navigator.vibrate) {
    try { navigator.vibrate([18, 28, 18]); } catch (err) {}
  }

  const rect = globeDome.getBoundingClientRect();
  if (rect.width > 0) {
    spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, 14, 150, false);
  }
  revealNextWish();
}

function attachDeviceMotionListener() {
  if (motionListenerAttached || typeof window.DeviceMotionEvent === "undefined") return;
  motionListenerAttached = true;

  window.addEventListener("devicemotion", (event) => {
    if (!isCardVisible) return;
    const acc = event.accelerationIncludingGravity || event.acceleration;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
    if (!lastMotionVec) {
      lastMotionVec = { x: acc.x, y: acc.y, z: acc.z };
      return;
    }
    const delta = Math.hypot(acc.x - lastMotionVec.x, acc.y - lastMotionVec.y, acc.z - lastMotionVec.z);
    lastMotionVec = { x: acc.x, y: acc.y, z: acc.z };
    if (delta > 15 && Date.now() - lastShakeAt > 900) {
      triggerGlobeShake(Math.min(1.5, delta / 16));
    }
  }, { passive: true });
}

async function requestMotionPermissionIfNeeded(fromChip) {
  if (typeof window.DeviceMotionEvent === "undefined") return;
  if (typeof DeviceMotionEvent.requestPermission === "function") {
    if (motionGranted) return;
    try {
      const state = await DeviceMotionEvent.requestPermission();
      if (state === "granted") {
        motionGranted = true;
        motionPermBtn.hidden = true;
        attachDeviceMotionListener();
        if (fromChip) showToast("Listo: agita tu teléfono para mover la nieve.");
      } else {
        motionPermBtn.hidden = false;
      }
    } catch (err) {
      motionPermBtn.hidden = false;
    }
  } else {
    motionGranted = true;
    motionPermBtn.hidden = true;
    attachDeviceMotionListener();
  }
}

function updateMotionChipVisibility() {
  motionPermBtn.hidden = !(
    typeof window.DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission === "function" &&
    !motionGranted
  );
}

/* ================= ESCARCHA INTERACTIVA ================= */
function paintFrostTexture(w, h) {
  const styles = getComputedStyle(document.documentElement);
  const tint = styles.getPropertyValue("--frost-tint").trim() || "#e7f1f8";
  const deep = styles.getPropertyValue("--frost-deep").trim() || "#bfd3e2";
  const ink = styles.getPropertyValue("--frost-ink").trim() || "#283e4f";

  frostCtx.globalCompositeOperation = "source-over";
  frostCtx.clearRect(0, 0, w, h);

  const grad = frostCtx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, tint);
  grad.addColorStop(0.52, deep);
  grad.addColorStop(1, tint);
  frostCtx.fillStyle = grad;
  frostCtx.fillRect(0, 0, w, h);

  const speckCount = Math.min(720, Math.round((w * h) / 48));
  for (let i = 0; i < speckCount; i++) {
    frostCtx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.28)";
    frostCtx.beginPath();
    frostCtx.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2.2, 0, Math.PI * 2);
    frostCtx.fill();
  }

  const drawCrystalBranch = (x, y, angle, len, depth) => {
    if (depth <= 0 || len < 4) return;
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    frostCtx.beginPath();
    frostCtx.moveTo(x, y);
    frostCtx.lineTo(ex, ey);
    frostCtx.stroke();
    drawCrystalBranch(ex, ey, angle - 0.55, len * 0.62, depth - 1);
    drawCrystalBranch(ex, ey, angle + 0.55, len * 0.62, depth - 1);
  };

  frostCtx.save();
  frostCtx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  frostCtx.lineWidth = 1.1;
  drawCrystalBranch(6, 6, 0.62, 22, 3);
  drawCrystalBranch(w - 6, 6, Math.PI - 0.62, 22, 3);
  drawCrystalBranch(6, h - 6, -0.62, 20, 3);
  drawCrystalBranch(w - 6, h - 6, Math.PI + 0.62, 20, 3);
  frostCtx.restore();

  frostCtx.strokeStyle = "rgba(255,255,255,0.5)";
  frostCtx.lineWidth = 1;
  frostCtx.strokeRect(4, 4, w - 8, h - 8);

  frostCtx.save();
  frostCtx.fillStyle = ink;
  frostCtx.textAlign = "center";
  frostCtx.textBaseline = "middle";
  const fontSize = Math.max(12, Math.min(15, Math.round(w * 0.042)));
  frostCtx.font = `500 ${fontSize}px "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif`;
  frostCtx.globalAlpha = 0.88;
  frostCtx.fillText("Desliza para quitar la escarcha", w / 2, h / 2 - 8);
  frostCtx.font = `400 ${Math.max(11, fontSize - 2)}px Georgia, serif`;
  frostCtx.globalAlpha = 0.64;
  frostCtx.fillText("✦  ·  ✦", w / 2, h / 2 + 12);
  frostCtx.restore();
}

function initFrostCanvas(forceReset) {
  if (frostRevealed && !forceReset) return;
  const rect = frostWrap.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (w <= 0 || h <= 0) return;
  if (!forceReset && Math.abs(w - lastFrostWidth) < 2) return;
  lastFrostWidth = w;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  frostCanvas.width = Math.round(w * dpr);
  frostCanvas.height = Math.round(h * dpr);
  frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (forceReset) {
    resetCardRevealState();
  }
  paintFrostTexture(w, h);
}

function resetCardRevealState() {
  frostRevealed = false;
  isFrostDrawing = false;
  lastFrostPoint = null;
  frostCanvas.classList.remove("is-melted");
  cardMessageWrap.classList.remove("is-revealed");
  stationeryCard.classList.remove("is-story-frame");
  storyCardMark.hidden = true;
  meltBtn.hidden = false;
  shareStoryBtn.hidden = true;
  shakeBtn.classList.add("btn-primary");
  shakeBtn.classList.remove("btn-ghost");
  shakeBtnLabel.textContent = "Agitar bola de nieve";
}

function eraseFrostSegment(fromPt, toPt) {
  const radius = 26;
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 8));

  frostCtx.save();
  frostCtx.globalCompositeOperation = "destination-out";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = fromPt.x + dx * t;
    const y = fromPt.y + dy * t;
    const g = frostCtx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.75, "rgba(0,0,0,0.82)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    frostCtx.fillStyle = g;
    frostCtx.beginPath();
    frostCtx.arc(x, y, radius, 0, Math.PI * 2);
    frostCtx.fill();
  }
  frostCtx.restore();
}

function measureFrostClearedRatio() {
  const cw = frostCanvas.width;
  const ch = frostCanvas.height;
  if (cw <= 0 || ch <= 0) return 0;
  const stride = Math.max(8, Math.round(Math.min(cw, ch) / 26));
  const img = frostCtx.getImageData(0, 0, cw, ch).data;
  let cleared = 0;
  let total = 0;
  for (let y = 0; y < ch; y += stride) {
    const row = y * cw * 4;
    for (let x = 0; x < cw; x += stride) {
      total += 1;
      if (img[row + x * 4 + 3] < 80) cleared += 1;
    }
  }
  return total > 0 ? cleared / total : 0;
}

function meltFrostCompletely() {
  if (frostRevealed) return;
  frostRevealed = true;
  isFrostDrawing = false;
  document.body.classList.remove("is-scratching");
  frostCanvas.classList.add("is-melted");
  cardMessageWrap.classList.add("is-revealed");
  stationeryCard.classList.add("is-story-frame");
  storyCardMark.hidden = false;
  meltBtn.hidden = true;
  shareStoryBtn.hidden = false;
  shakeBtn.classList.remove("btn-primary");
  shakeBtn.classList.add("btn-ghost");
  shakeBtnLabel.textContent = "Agitar bola";

  const rect = frostWrap.getBoundingClientRect();
  if (rect.width > 0) {
    spawnSparks(rect.left + rect.width * 0.3, rect.top + rect.height * 0.5, 16, 170, true);
    spawnSparks(rect.left + rect.width * 0.7, rect.top + rect.height * 0.5, 16, 170, false);
  }
}

/* ================= TRANSICIONES SOBRE <-> TARJETA ================= */
function openEnvelope() {
  if (isOpeningEnvelope) return;
  isOpeningEnvelope = true;
  requestMotionPermissionIfNeeded(false);

  const sealRect = waxSealBtn.getBoundingClientRect();
  spawnSparks(sealRect.left + sealRect.width / 2, sealRect.top + sealRect.height / 2, 28, 210, false);
  envelopeEl.classList.add("is-opening");

  setTimeout(() => envelopeStage.classList.add("is-leaving"), 680);
  setTimeout(() => {
    envelopeStage.classList.remove("is-leaving");
    showStage("card");
    isOpeningEnvelope = false;
    updateMotionChipVisibility();
    if (motionGranted) attachDeviceMotionListener();
    requestAnimationFrame(() => {
      initGlobeCanvas();
      initFrostCanvas(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, 1080);
}

function closeToEnvelope() {
  envelopeEl.classList.remove("is-opening");
  lastFrostWidth = 0;
  resetCardRevealState();
  showStage("envelope");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ================= MODAL DE DESCARGA (PNG + VIDEO 5s) ================= */
function resetExportCaches() {
  if (storyImgUrl) URL.revokeObjectURL(storyImgUrl);
  if (storyVideoUrl) URL.revokeObjectURL(storyVideoUrl);
  storyImgBlob = null;
  storyImgUrl = "";
  storyImgFilename = "";
  storyVideoBlob = null;
  storyVideoUrl = "";
  storyVideoFilename = "";
  storyVideoMime = "";
  if (storyPreviewImg) {
    storyPreviewImg.hidden = true;
    storyPreviewImg.removeAttribute("src");
  }
  if (storyPreviewVideo) {
    storyPreviewVideo.pause();
    storyPreviewVideo.hidden = true;
    storyPreviewVideo.removeAttribute("src");
  }
  if (storyVideoIdle) storyVideoIdle.hidden = false;
  if (storyVideoProgressBox) storyVideoProgressBox.hidden = true;
  if (storyVideoDownloadBtn) storyVideoDownloadBtn.hidden = true;
  if (storyVideoShareBtn) storyVideoShareBtn.hidden = true;
  if (storyVideoRegenBtn) storyVideoRegenBtn.hidden = true;
}

function setStoryStatus(msg, isError = false) {
  if (!msg) {
    storyStatus.hidden = true;
    storyStatus.textContent = "";
    storyStatus.classList.remove("is-error");
    return;
  }
  storyStatus.textContent = msg;
  storyStatus.classList.toggle("is-error", isError);
  storyStatus.hidden = false;
}

function switchStoryTab(tab) {
  const isImg = tab === "img";
  tabStoryImg.classList.toggle("is-active", isImg);
  tabStoryImg.setAttribute("aria-selected", String(isImg));
  tabStoryVideo.classList.toggle("is-active", !isImg);
  tabStoryVideo.setAttribute("aria-selected", String(!isImg));
  panelStoryImg.hidden = !isImg;
  panelStoryVideo.hidden = isImg;
  setStoryStatus("");
  if (isImg) {
    storyPreviewVideo.pause();
  } else if (storyVideoUrl) {
    storyPreviewVideo.play().catch(() => {});
  }
}

function canShareFile(file) {
  try {
    return (
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    );
  } catch (err) {
    return false;
  }
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 5000);
}

async function openStoryModal() {
  storyModal.hidden = false;
  switchStoryTab("img");
  storyImgLoading.hidden = false;
  storyPreviewImg.hidden = true;
  storyImgDownloadBtn.disabled = true;
  storyImgShareBtn.hidden = true;

  try {
    const blob = await renderStoryPngBlob({
      activeConfig,
      presentation,
      lastRevealedWish,
      seasonalRibbonText: seasonalRibbon.textContent
    });
    if (storyImgUrl) URL.revokeObjectURL(storyImgUrl);
    storyImgBlob = blob;
    storyImgUrl = URL.createObjectURL(blob);
    storyImgFilename = `Postal_Navidad_${slugify(activeConfig.recipient)}.png`;
    storyPreviewImg.src = storyImgUrl;
    storyPreviewImg.hidden = false;
    storyImgLoading.hidden = true;
    storyImgDownloadBtn.disabled = false;

    const testFile = new File([blob], storyImgFilename, { type: "image/png" });
    if (canShareFile(testFile)) {
      storyImgShareBtn.hidden = false;
      storyImgDownloadBtn.classList.remove("btn-primary");
      storyImgDownloadBtn.classList.add("btn-ghost");
    } else {
      storyImgDownloadBtn.classList.add("btn-primary");
      storyImgDownloadBtn.classList.remove("btn-ghost");
    }
  } catch (err) {
    storyImgLoading.hidden = true;
    setStoryStatus("No se pudo generar la imagen PNG en este navegador.", true);
  }
}

async function generateStoryVideo() {
  if (isRecordingVideo) return;
  isRecordingVideo = true;
  setStoryStatus("");
  storyVideoIdle.hidden = true;
  storyPreviewVideo.hidden = true;
  storyVideoDownloadBtn.hidden = true;
  storyVideoShareBtn.hidden = true;
  storyVideoRegenBtn.hidden = true;
  storyVideoProgressBox.hidden = false;
  storyVideoProgressFill.style.width = "2%";
  storyVideoProgressLabel.textContent = "Grabando animación… 2%";

  try {
    const result = await renderStoryVideoBlob({
      activeConfig,
      presentation,
      lastRevealedWish,
      seasonalRibbonText: seasonalRibbon.textContent,
      envelopeKickerText: envelopeKicker.textContent,
      durationMs: 8000,
      onProgress: (pct) => {
        storyVideoProgressFill.style.width = `${pct}%`;
        storyVideoProgressLabel.textContent = `Grabando animación… ${pct}%`;
      }
    });

    if (storyVideoUrl) URL.revokeObjectURL(storyVideoUrl);
    storyVideoBlob = result.blob;
    storyVideoMime = result.mimeType;
    storyVideoFilename = `Postal_Navidad_${slugify(activeConfig.recipient)}.${result.ext}`;
    storyVideoUrl = URL.createObjectURL(result.blob);

    storyVideoProgressBox.hidden = true;
    storyPreviewVideo.src = storyVideoUrl;
    storyPreviewVideo.hidden = false;
    storyPreviewVideo.play().catch(() => {});

    const mb = (result.blob.size / (1024 * 1024)).toFixed(2);
    storyVideoMeta.textContent = `Video 720 × 1280 · ${result.durationSec} s · ${result.ext.toUpperCase()} (${mb} MB)`;

    storyVideoDownloadBtn.hidden = false;
    storyVideoDownloadBtn.textContent = `Descargar video .${result.ext.toUpperCase()} (9:16)`;
    storyVideoRegenBtn.hidden = false;

    const testFile = new File([result.blob], storyVideoFilename, { type: result.mimeType });
    if (canShareFile(testFile)) {
      storyVideoShareBtn.hidden = false;
      storyVideoDownloadBtn.classList.remove("btn-primary");
      storyVideoDownloadBtn.classList.add("btn-ghost");
    } else {
      storyVideoDownloadBtn.classList.add("btn-primary");
      storyVideoDownloadBtn.classList.remove("btn-ghost");
    }

    setStoryStatus(`¡Video listo! Formato ${result.ext.toUpperCase()} de ${result.durationSec} segundos.`);
  } catch (err) {
    storyVideoProgressBox.hidden = true;
    storyVideoIdle.hidden = false;
    setStoryStatus(err && err.message ? err.message : "No se pudo grabar el video.", true);
  } finally {
    isRecordingVideo = false;
  }
}

/* ================= LOOP PRINCIPAL ================= */
let lastFrameTime = performance.now();
function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  ambientState.time += dt;

  const { width, height, flakes, sparks } = ambientState;
  ambientCtx.clearRect(0, 0, width, height);

  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.vy * dt;
    f.x += (f.vx + Math.sin(ambientState.time * f.drift + f.phase) * 14) * dt;
    if (f.y > height + 12) Object.assign(f, createAmbientFlake(width, height, false));
    else if (f.x < -12) f.x = width + 10;
    else if (f.x > width + 12) f.x = -10;
    ambientCtx.beginPath();
    ambientCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ambientCtx.fillStyle = "#ffffff";
    ambientCtx.globalAlpha = f.alpha;
    ambientCtx.fill();
  }
  ambientCtx.globalAlpha = 1;

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life += dt;
    if (s.life >= s.maxLife) {
      sparks.splice(i, 1);
      continue;
    }
    s.vy += 88 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const fade = 1 - s.life / s.maxLife;
    if (s.star) {
      drawStar(ambientCtx, s.x, s.y, s.size, s.color, fade);
    } else {
      ambientCtx.beginPath();
      ambientCtx.arc(s.x, s.y, s.size * 0.72, 0, Math.PI * 2);
      ambientCtx.fillStyle = s.color;
      ambientCtx.globalAlpha = fade;
      ambientCtx.fill();
      ambientCtx.globalAlpha = 1;
    }
  }

  stepGlobe(dt);
  requestAnimationFrame(tick);
}

/* ================= EVENTOS ================= */
function wireEvents() {
  window.addEventListener("resize", () => {
    resizeAmbientCanvas();
    if (isCardVisible) {
      initGlobeCanvas();
      initFrostCanvas(false);
    }
  });

  document.addEventListener("pointermove", (ev) => {
    const now = performance.now();
    if (now - ambientState.lastPointerSpark < 65) return;
    ambientState.lastPointerSpark = now;
    if (ev.pointerType === "mouse" && Math.random() > 0.55) return;
    spawnSparks(ev.clientX, ev.clientY, 1, 26, false);
  }, { passive: true });

  gateForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    handleGateSearch(gateNameInput.value);
  });

  gateNameInput.addEventListener("input", () => {
    pendingFallbackName = "";
    gateNoMatch.hidden = true;
    hideGateCandidates();
  });

  gateFallbackBtn.addEventListener("click", () => {
    if (!currentTeam || !pendingFallbackName) return;
    openTeamMember(
      {
        name: pendingFallbackName,
        customNote: "",
        sceneIdx: -1,
        themeIdx: -1,
        baseIdx: -1,
        snowIdx: -1,
        plateIdx: -1,
        msgIdx: -1
      },
      true
    );
  });

  openSavedTeamBtn.addEventListener("click", async () => {
    try {
      const raw = localStorage.getItem("carta_navidad_admin_v1");
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.members) || saved.members.length === 0) return;
      const hash = await encodeTeamHash(saved);
      window.location.hash = hash;
    } catch (err) {
      window.location.href = "./admin.html";
    }
  });

  const backToGate = () => {
    if (!currentTeam) return;
    gateNameInput.value = "";
    pendingFallbackName = "";
    gateNoMatch.hidden = true;
    hideGateCandidates();
    gateGoogleStatus.hidden = true;
    if (currentTeam.googleClientId) {
      gateManualDetails.open = false;
      gateManualSummary.hidden = false;
    } else {
      gateManualDetails.open = true;
      gateManualSummary.hidden = true;
    }
    showStage("gate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  switchPersonBtn.addEventListener("click", backToGate);
  envChangePersonBtn.addEventListener("click", backToGate);

  waxSealBtn.addEventListener("click", openEnvelope);
  envelopeEl.addEventListener("click", (ev) => {
    if (ev.target === waxSealBtn || waxSealBtn.contains(ev.target)) return;
    openEnvelope();
  });

  globeDome.addEventListener("click", () => triggerGlobeShake(1));
  globeDome.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      triggerGlobeShake(1);
    }
  });

  shakeBtn.addEventListener("click", () => {
    requestMotionPermissionIfNeeded(false);
    triggerGlobeShake(1.1);
  });
  motionPermBtn.addEventListener("click", () => requestMotionPermissionIfNeeded(true));
  meltBtn.addEventListener("click", meltFrostCompletely);
  replayBtn.addEventListener("click", closeToEnvelope);
  shareStoryBtn.addEventListener("click", openStoryModal);

  starCrest.addEventListener("click", () => {
    const r = starCrest.getBoundingClientRect();
    spawnSparks(r.left + r.width / 2, r.top + r.height / 2, 18, 170, false);
    if (!frostRevealed) meltFrostCompletely();
    else triggerGlobeShake(0.95);
  });

  // Frost scratching
  const getPt = (ev) => {
    const rect = frostCanvas.getBoundingClientRect();
    return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
  };

  frostCanvas.addEventListener("pointerdown", (ev) => {
    if (frostRevealed) return;
    isFrostDrawing = true;
    document.body.classList.add("is-scratching");
    try { window.getSelection()?.removeAllRanges(); } catch (err) {}
    try { frostCanvas.setPointerCapture(ev.pointerId); } catch (err) {}
    const pt = getPt(ev);
    lastFrostPoint = pt;
    eraseFrostSegment(pt, pt);
    spawnSparks(ev.clientX, ev.clientY, 3, 65, true);
  });

  frostCanvas.addEventListener("pointermove", (ev) => {
    if (!isFrostDrawing || frostRevealed) return;
    const pt = getPt(ev);
    eraseFrostSegment(lastFrostPoint || pt, pt);
    lastFrostPoint = pt;
    frostCheckCounter += 1;
    if (frostCheckCounter % 6 === 0) {
      spawnSparks(ev.clientX, ev.clientY, 2, 55, true);
      if (measureFrostClearedRatio() >= 0.42) meltFrostCompletely();
    }
  });

  const endScratch = () => {
    if (!isFrostDrawing) return;
    isFrostDrawing = false;
    lastFrostPoint = null;
    document.body.classList.remove("is-scratching");
    if (!frostRevealed && measureFrostClearedRatio() >= 0.42) meltFrostCompletely();
  };
  frostCanvas.addEventListener("pointerup", endScratch);
  frostCanvas.addEventListener("pointercancel", endScratch);

  // Story Modal
  storyCloseBtn.addEventListener("click", () => {
    storyModal.hidden = true;
    storyPreviewVideo.pause();
  });
  storyModal.addEventListener("click", (ev) => {
    if (ev.target === storyModal) {
      storyModal.hidden = true;
      storyPreviewVideo.pause();
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !storyModal.hidden) {
      storyModal.hidden = true;
      storyPreviewVideo.pause();
    }
  });

  tabStoryImg.addEventListener("click", () => switchStoryTab("img"));
  tabStoryVideo.addEventListener("click", () => switchStoryTab("video"));

  storyImgDownloadBtn.addEventListener("click", () => {
    if (!storyImgBlob) return;
    triggerBlobDownload(storyImgBlob, storyImgFilename);
    setStoryStatus(`Imagen descargada: ${storyImgFilename}`);
  });

  storyImgShareBtn.addEventListener("click", async () => {
    if (!storyImgBlob) return;
    try {
      const file = new File([storyImgBlob], storyImgFilename, { type: "image/png" });
      await navigator.share({
        title: `Feliz Navidad${activeConfig.recipient ? `, ${activeConfig.recipient}` : ""}`,
        text: "Mira mi postal navideña 9:16 ✨",
        files: [file]
      });
      setStoryStatus("¡Lista para compartir!");
    } catch (err) {
      if (err && err.name !== "AbortError") {
        setStoryStatus("Usa el botón Descargar imagen PNG.", true);
      }
    }
  });

  storyVideoGenerateBtn.addEventListener("click", generateStoryVideo);
  storyVideoRegenBtn.addEventListener("click", generateStoryVideo);

  storyVideoDownloadBtn.addEventListener("click", () => {
    if (!storyVideoBlob) return;
    triggerBlobDownload(storyVideoBlob, storyVideoFilename);
    setStoryStatus(`Video descargado: ${storyVideoFilename}`);
  });

  storyVideoShareBtn.addEventListener("click", async () => {
    if (!storyVideoBlob) return;
    try {
      const file = new File([storyVideoBlob], storyVideoFilename, { type: storyVideoMime || "video/webm" });
      await navigator.share({
        title: `Feliz Navidad${activeConfig.recipient ? `, ${activeConfig.recipient}` : ""}`,
        text: "Mira mi postal animada de Navidad ✨",
        files: [file]
      });
      setStoryStatus("¡Video listo para compartir!");
    } catch (err) {
      if (err && err.name !== "AbortError") {
        setStoryStatus("Usa el botón Descargar video.", true);
      }
    }
  });

  window.addEventListener("hashchange", () => {
    initApp();
  });
}

/* ================= GOOGLE IDENTITY SERVICES (OPCIONAL) ================= */
let gsiScriptPromise = null;
let lastInitializedGid = "";

function isInAppWebView() {
  return /WhatsApp|FBAN|FBAV|Instagram|Line\/|Twitter|MicroMessenger/i.test(navigator.userAgent || "");
}

function loadGoogleIdentityScript() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve(true);
  }
  if (gsiScriptPromise) return gsiScriptPromise;
  gsiScriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client?hl=es";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google && window.google.accounts && window.google.accounts.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return gsiScriptPromise;
}

async function handleGoogleCredential(response) {
  if (!currentTeam || !response || !response.credential) return;
  const profile = parseGoogleJwt(response.credential);
  if (!profile) {
    gateGoogleStatus.textContent = "No pudimos leer tu cuenta de Google. Usa la opción de abajo para escribir tu nombre.";
    gateGoogleStatus.hidden = false;
    gateManualDetails.open = true;
    return;
  }

  // 1. Coincidencia exacta por huella SHA-256 de correo verificado
  const userHash = await hashEmail(profile.email, currentTeam.seed);
  const byEmail = currentTeam.members.find((m) => m.emailHash && m.emailHash === userHash);
  if (byEmail) {
    openTeamMember(byEmail, false);
    return;
  }

  // 2. Respaldo automático por nombre de perfil de Google (con desambiguación privada)
  const tryGoogleNameMatch = (candidateName) => {
    if (!candidateName) return false;
    const res = findTeamMemberByTypedName(currentTeam.members, candidateName);
    if (res.status === "matched" && res.member) {
      openTeamMember(res.member, false);
      return true;
    }
    if (res.status === "ambiguous") {
      gateGoogleStatus.textContent = `Hola ${profile.givenName || profile.name || ""}: encontramos nombres parecidos a tu cuenta. Elige el tuyo abajo.`;
      gateGoogleStatus.hidden = false;
      gateManualDetails.open = true;
      gateNameInput.value = profile.name || candidateName;
      gateNoMatch.hidden = true;
      renderGateCandidates(res.candidates, "Encontramos nombres parecidos a tu cuenta. Elige el tuyo:");
      return true;
    }
    return false;
  };
  if (tryGoogleNameMatch(profile.name) || tryGoogleNameMatch(profile.givenName)) {
    return;
  }

  // 3. Usuario no listado: mensaje cálido + prellenar campo privado sin mostrar la lista
  const displayName = profile.givenName || profile.name || "amigo";
  gateGoogleStatus.textContent = `Hola ${displayName} (${profile.email}): no encontramos tu correo en la lista. Escribe tu nombre abajo o abre una carta especial.`;
  gateGoogleStatus.hidden = false;
  gateManualDetails.open = true;
  gateNameInput.value = profile.name || "";
  pendingFallbackName = profile.name || displayName;
  gateNoMatchText.textContent = "Si figuras con otro nombre o apodo, escríbelo arriba y pulsa «Abrir mi carta».";
  gateFallbackBtn.textContent = `Abrir una carta especial para «${pendingFallbackName}»`;
  gateNoMatch.hidden = false;
  hideGateCandidates();
}

async function setupGoogleSignIn(clientId) {
  const cleanId = sanitizeText(String(clientId || ""), 120);
  if (!cleanId) {
    gateGoogleSection.hidden = true;
    gateWebviewWarn.hidden = true;
    gateGoogleStatus.hidden = true;
    return;
  }

  gateGoogleSection.hidden = false;
  gateWebviewWarn.hidden = !isInAppWebView();
  gateGoogleStatus.hidden = true;

  const loaded = await loadGoogleIdentityScript();
  if (!loaded || !window.google || !window.google.accounts || !window.google.accounts.id) {
    gateGoogleStatus.textContent = "No se pudo cargar Google Sign-In aquí. Usa la opción de abajo para escribir tu nombre.";
    gateGoogleStatus.hidden = false;
    gateManualDetails.open = true;
    return;
  }

  try {
    if (lastInitializedGid !== cleanId) {
      window.google.accounts.id.initialize({
        client_id: cleanId,
        callback: handleGoogleCredential,
        auto_select: false,
        cancel_on_tap_outside: true
      });
      lastInitializedGid = cleanId;
    }
    googleSignInBtnWrap.innerHTML = "";
    window.google.accounts.id.renderButton(googleSignInBtnWrap, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      locale: "es",
      width: 280
    });
  } catch (err) {
    gateGoogleStatus.textContent = "Revisa la configuración del botón de Google o usa la opción de abajo para escribir tu nombre.";
    gateGoogleStatus.hidden = false;
    gateManualDetails.open = true;
  }
}

/* ================= INICIALIZACIÓN ================= */
async function initApp() {
  const parsed = await parseLocationHash(window.location.hash);
  mode = parsed.mode;
  savedTeamBanner.hidden = true;
  gateErrorBox.hidden = true;
  gateGoogleSection.hidden = true;
  gateGoogleStatus.hidden = true;
  gateWebviewWarn.hidden = true;
  hideGateCandidates();
  gateNoMatch.hidden = true;
  pendingFallbackName = "";
  gateForm.hidden = false;

  if (mode === "team_error" || mode === "card_error") {
    currentTeam = null;
    adminLinkPill.hidden = true;
    document.body.classList.remove("has-admin-pill");
    document.title = "Feliz Navidad";
    gateKicker.textContent = "Enlace incompleto";
    gateTitle.textContent = "No pudimos abrir esta carta";
    gateSubtitle.textContent = "Parece que el enlace se cortó al copiarlo o pegarlo.";
    gateManualDetails.hidden = true;
    gateForm.hidden = true;
    gateNoMatch.hidden = true;
    gateErrorText.textContent = mode === "team_error"
      ? "Este enlace de equipo está incompleto o alterado. Pide que te lo envíen completo o genera uno nuevo en el panel."
      : "Este enlace individual está incompleto o alterado. Pide que te lo envíen completo o genera uno nuevo en el panel.";
    gateErrorBox.hidden = false;
    gateMeta.textContent = "";
    showStage("gate");
    return;
  }

  if (mode === "team") {
    currentTeam = parsed.team;
    adminLinkPill.hidden = true;
    document.body.classList.remove("has-admin-pill");

    const year = new Date().getFullYear();
    gateKicker.textContent = `${currentTeam.teamTitle} · Navidad ${year}`;
    gateTitle.textContent = "Encuentra tu carta";
    gateManualDetails.hidden = false;
    if (currentTeam.googleClientId) {
      gateSubtitle.textContent = currentTeam.sender
        ? `${currentTeam.sender} preparó una carta única para ti. Continúa con Google para abrirla.`
        : "Continúa con Google para abrir la carta preparada para ti.";
      gateManualDetails.open = false;
      gateManualSummary.hidden = false;
    } else {
      gateSubtitle.textContent = currentTeam.sender
        ? `${currentTeam.sender} preparó una carta única para ti. Escribe tu nombre para abrirla.`
        : "Escribe tu nombre y apellido para abrir tu carta personal.";
      gateManualDetails.open = true;
      gateManualSummary.hidden = true;
    }
    gateMeta.textContent = "Acceso privado · un solo enlace";

    applyCardConfig(
      {
        recipient: "",
        sender: currentTeam.sender,
        relation: currentTeam.relation,
        seed: currentTeam.seed,
        sceneIdx: 0,
        themeIdx: 0,
        baseIdx: 0,
        snowIdx: 0,
        plateIdx: 0,
        msgIdx: 0
      },
      { fromTeam: true, isFallback: false }
    );

    gateNameInput.value = "";
    showStage("gate");
    if (currentTeam.googleClientId) {
      setupGoogleSignIn(currentTeam.googleClientId);
    }
    return;
  }

  if (mode === "card") {
    currentTeam = null;
    adminLinkPill.hidden = true;
    document.body.classList.remove("has-admin-pill");
    applyCardConfig(parsed.card, { fromTeam: false, isFallback: false });
    envelopeEl.classList.remove("is-opening");
    resetCardRevealState();
    showStage("envelope");
    return;
  }

  // Modo demostración (sin hash)
  currentTeam = null;
  const daySeed = new Date().toISOString().slice(0, 10);
  const demoSceneIdx = hashString(daySeed) % GLOBE_SCENES.length;
  const initialIdx = demoSceneIdx < 8 ? 0 : demoSceneIdx;
  applyCardConfig(
    {
      recipient: "",
      sender: "",
      relation: "general",
      seed: daySeed,
      sceneIdx: initialIdx,
      themeIdx: 0,
      baseIdx: 0,
      snowIdx: 0,
      plateIdx: 0,
      msgIdx: 0
    },
    { fromTeam: false, isFallback: false }
  );

  // Si este navegador tiene un equipo guardado desde admin.html, ofrecer abrirlo en 1 clic
  try {
    const raw = localStorage.getItem("carta_navidad_admin_v1");
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.members) && saved.members.length > 0) {
        savedTeamBannerText.textContent = `Tienes un equipo guardado (${saved.members.length} ${saved.members.length === 1 ? "persona" : "personas"}).`;
        savedTeamBanner.hidden = false;
      }
    }
  } catch (err) {}

  adminLinkPill.hidden = false;
  document.body.classList.add("has-admin-pill");
  envelopeEl.classList.remove("is-opening");
  resetCardRevealState();
  showStage("envelope");
}

resizeAmbientCanvas();
wireEvents();
requestAnimationFrame(tick);
initApp();
