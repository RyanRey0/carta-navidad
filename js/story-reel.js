/* ==========================================================================
   Historia / Reel Vertical 1080 × 1920 (9:16) — Colección de 20 Bolas de Nieve
   Sincronizado al compás de 162 BPM (4/4, 30 compases ≈ 44.4 s en modo Historia).
   Acto 1: Apertura del sobre lacrado "Para Ti"
   Acto 2: Carrusel horizontal animado de las 20 bolas con mensaje debajo
   Acto 3: Cierre genérico de Navidad firmado "Con cariño, Bryan"
   Incluye principios clásicos de animación, modo pantalla limpia y
   codificación MP4 Fast-Start 1080p @ 30 fps CFR vía WebCodecs H.264.
   ========================================================================== */

import {
  THEMES,
  GLOBE_SCENES,
  GLOBE_BASES,
  GLOBE_PLATES,
  SNOW_STYLES,
  MESSAGES,
  WISHES,
  hashString,
  mulberry32
} from "./catalog.js";
import {
  splitGlobeSvgLayers,
  computeGlobeActorTransform,
  drawGlobeSceneFx
} from "./globe-anim.js";
import {
  drawRoundedRect,
  drawStar,
  wrapCanvasLines,
  loadInlineSvgImage,
  getBaseCanvasPalette,
  pickSupportedVideoMime
} from "./exporter.js?v=20261226b";
import { encodeCanvasToMp4 } from "./mp4-muxer.js?v=20261226b";

const W = 1080;
const H = 1920;
const CX = W / 2;
const YEAR = new Date().getFullYear();

const DISPLAY_FONT = '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
const UI_FONT = '"Avenir Next", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const DEFAULT_BPM = 162;

const DEFAULT_CLOSING_MESSAGE =
  "Que esta Navidad regale calma a tus días, salud para ti y los tuyos, y momentos sinceros para recordar. Que el nuevo año nos traiga nuevos retos, alegrías compartidas y razones bonitas para seguir creciendo.";

// Secuencia curada de las 20 bolas únicas: Perú incl. Arequipa (7), Mundo (5) y Clásicas (8)
export const CURATED_GLOBE_ORDER = [
  // Perú (7)
  "arequipa-misti",
  "arequipa-yanahuara",
  "arequipa-catalina",
  "arequipa-colca",
  "machu-picchu",
  "cusco",
  "lima-barranco",
  // Monumentos del mundo (5)
  "paris-eiffel",
  "roma-coliseo",
  "japon-fuji",
  "ny-navidad",
  "londres-bigben",
  // Clásicas navideñas (8)
  "tren",
  "trineo",
  "muneco",
  "aurora-aldea",
  "cabana",
  "arbol",
  "farol-bosque",
  "faro"
];

const CATEGORY_LABELS = {
  peru: "PERÚ",
  mundo: "MUNDO",
  clasica: "CLÁSICAS"
};

// Ritmos expresados en tiempos exactos (4 tiempos = 1 compás 4/4)
// A 162 BPM: rapido = 68 tiempos (~25.2 s), historia = 120 tiempos (30 compases ≈ 44.4 s), pausado = 160 tiempos (~59.3 s)
const PACE_PRESETS = {
  rapido: { act1Beats: 12, beatsPerGlobe: 2, slideBeats: 0.9, act3Beats: 16 },
  historia: { act1Beats: 16, beatsPerGlobe: 4, slideBeats: 1.2, act3Beats: 24 },
  pausado: { act1Beats: 16, beatsPerGlobe: 6, slideBeats: 1.4, act3Beats: 24 }
};

// Desfase inicial de motionPhase para que los actores en movimiento crucen el centro durante el hold
const MOVER_START_OFFSETS = {
  tren: { offset: -36, speed: 56 },
  trineo: { offset: -38, speed: 56 },
  "arequipa-colca": { offset: -32, speed: 48 },
  "londres-bigben": { offset: -26, speed: 46 }
};

/* ==========================================================================
   Principios de animación: curvas puras y derivadas de velocidad
   ========================================================================== */
function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

function easeInOutCubic(t) {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeOutExpo(t) {
  const u = clamp01(t);
  return u === 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

function easeOutBack(t, s = 1.4) {
  const u = clamp01(t);
  return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
}

function easeInBack(t, s = 1.4) {
  const u = clamp01(t);
  return (s + 1) * u * u * u - s * u * u;
}

function springDamped(t, freq = 18, damp = 4.2) {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * damp);
}

/**
 * Curva de deslizamiento del carrusel horizontal (Anticipación -> Impulso -> Asentamiento):
 * - 0.00..0.18: leve retroceso de anticipación (0 -> -0.055)
 * - 0.18..0.78: impulso con cámara lenta inicial y final (-0.055 -> 1.038)
 * - 0.78..1.00: sobreimpulso y asentamiento amortiguado (1.038 -> 1.000)
 */
function carouselSlideCurve(uRaw) {
  const u = clamp01(uRaw);
  if (u <= 0.18) {
    const p = u / 0.18;
    return -0.055 * Math.sin(p * Math.PI * 0.5);
  }
  if (u <= 0.78) {
    const p = (u - 0.18) / 0.6;
    const s = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    return lerp(-0.055, 1.038, s);
  }
  const p = (u - 0.78) / 0.22;
  return lerp(1.038, 1.0, easeOutCubic(p));
}

function carouselSlideVel(uRaw) {
  const eps = 0.006;
  const u0 = clamp01(uRaw - eps);
  const u1 = clamp01(uRaw + eps);
  const du = Math.max(0.0001, u1 - u0);
  return (carouselSlideCurve(u1) - carouselSlideCurve(u0)) / du;
}

/* ==========================================================================
   Utilidades de color y lectura de los 20 temas desde styles.css
   ========================================================================== */
function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp01(s / 100);
  const lig = clamp01(l / 100);
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

function parseColorToRgb(str, fallback = [16, 29, 40]) {
  const raw = String(str || "").trim().toLowerCase();
  if (!raw) return fallback;

  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16)
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      ];
    }
    return fallback;
  }

  const rgbMatch = raw.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (rgbMatch) {
    return [
      Math.round(parseFloat(rgbMatch[1])),
      Math.round(parseFloat(rgbMatch[2])),
      Math.round(parseFloat(rgbMatch[3]))
    ];
  }

  const hslMatch = raw.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/);
  if (hslMatch) {
    return hslToRgb(
      parseFloat(hslMatch[1]),
      parseFloat(hslMatch[2]),
      parseFloat(hslMatch[3])
    );
  }

  return fallback;
}

function rgbCss(rgb, alpha = 1) {
  const r = Math.max(0, Math.min(255, Math.round(rgb[0])));
  const g = Math.max(0, Math.min(255, Math.round(rgb[1])));
  const b = Math.max(0, Math.min(255, Math.round(rgb[2])));
  return alpha >= 0.999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

function lerpRgb(a, b, t) {
  const u = clamp01(t);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

const PALETTE_VARS = {
  bgDeep: ["--bg-deep", "hsl(206, 48%, 10%)"],
  bgMid: ["--bg-mid", "hsl(197, 42%, 17%)"],
  accent: ["--accent", "hsl(42, 68%, 62%)"],
  accentStrong: ["--accent-strong", "hsl(40, 74%, 52%)"],
  paper: ["--paper", "hsl(38, 42%, 94%)"],
  paperEdge: ["--paper-edge", "hsl(35, 28%, 83%)"],
  ink: ["--ink", "hsl(208, 32%, 16%)"],
  inkMuted: ["--ink-muted", "hsl(206, 16%, 39%)"],
  seal: ["--seal", "hsl(352, 68%, 36%)"],
  sealHighlight: ["--seal-highlight", "hsl(352, 58%, 50%)"],
  sealDark: ["--seal-dark", "hsl(352, 74%, 22%)"],
  envBody: ["--env-body", "hsl(36, 36%, 91%)"],
  envFlap: ["--env-flap", "hsl(36, 31%, 86%)"],
  envFold: ["--env-fold", "hsl(35, 28%, 81%)"],
  envInner: ["--env-inner", "hsl(205, 42%, 19%)"],
  envText: ["--env-text", "hsl(206, 32%, 19%)"],
  globeSkyTop: ["--globe-sky-top", "hsl(209, 52%, 14%)"],
  globeSkyBottom: ["--globe-sky-bottom", "hsl(198, 44%, 28%)"],
  frostTint: ["--frost-tint", "hsl(202, 46%, 92%)"],
  frostDeep: ["--frost-deep", "hsl(204, 36%, 78%)"]
};

function makeFallbackPalette() {
  const pal = {};
  Object.keys(PALETTE_VARS).forEach((key) => {
    pal[key] = parseColorToRgb(PALETTE_VARS[key][1]);
  });
  return pal;
}

function loadThemePalettes() {
  const fallback = makeFallbackPalette();
  const map = { invierno: { ...fallback } };

  try {
    const sheets = Array.from(document.styleSheets || []);
    for (const sheet of sheets) {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch (err) {
        continue;
      }
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (!rule.selectorText || !rule.style) continue;
        const sel = rule.selectorText.trim();
        let themeId = "";
        if (sel === ":root") {
          themeId = "invierno";
        } else {
          const match = sel.match(/html\[data-theme="([^"]+)"\]/);
          if (match) themeId = match[1];
        }
        if (!themeId) continue;

        const base = map[themeId] ? { ...map[themeId] } : { ...fallback };
        let touched = false;
        Object.keys(PALETTE_VARS).forEach((key) => {
          const val = rule.style.getPropertyValue(PALETTE_VARS[key][0]).trim();
          if (val) {
            base[key] = parseColorToRgb(val, base[key]);
            touched = true;
          }
        });
        if (touched) map[themeId] = base;
      }
    }
  } catch (err) {
    // Usar fallback si el navegador restringe cssRules
  }

  return map;
}

function lerpPalette(a, b, t) {
  const u = clamp01(t);
  return {
    bgDeep: lerpRgb(a.bgDeep, b.bgDeep, u),
    bgMid: lerpRgb(a.bgMid, b.bgMid, u),
    accent: lerpRgb(a.accent, b.accent, u),
    accentStrong: lerpRgb(a.accentStrong, b.accentStrong, u),
    globeSkyTop: lerpRgb(a.globeSkyTop, b.globeSkyTop, u),
    globeSkyBottom: lerpRgb(a.globeSkyBottom, b.globeSkyBottom, u),
    paper: lerpRgb(a.paper, b.paper, u),
    paperEdge: lerpRgb(a.paperEdge, b.paperEdge, u),
    ink: lerpRgb(a.ink, b.ink, u),
    inkMuted: lerpRgb(a.inkMuted, b.inkMuted, u),
    frostTint: lerpRgb(a.frostTint, b.frostTint, u),
    frostDeep: lerpRgb(a.frostDeep, b.frostDeep, u)
  };
}

/* ==========================================================================
   Construcción de la secuencia de 20 bolas y recursos pre-renderizados
   ========================================================================== */
function buildStorySlides(themePalettes) {
  const byId = new Map(GLOBE_SCENES.map((s) => [s.id, s]));
  const orderedIds = [...CURATED_GLOBE_ORDER];
  // Respaldo defensivo por si algún día se añade una escena nueva
  GLOBE_SCENES.forEach((s) => {
    if (!orderedIds.includes(s.id)) orderedIds.push(s.id);
  });

  return orderedIds.map((id, idx) => {
    const scene = byId.get(id) || GLOBE_SCENES[idx % GLOBE_SCENES.length];
    const theme = THEMES[idx % THEMES.length];
    const base = GLOBE_BASES[idx % GLOBE_BASES.length];
    const snowStyle = SNOW_STYLES[idx % SNOW_STYLES.length];
    const plateFn = GLOBE_PLATES[idx % GLOBE_PLATES.length];
    const plateText = typeof plateFn === "function" ? plateFn(YEAR) : `Navidad ${YEAR}`;
    const palette = themePalettes[theme.id] || themePalettes.invierno;
    const rng = mulberry32(hashString(`story-reel|${scene.id}|${idx}`));

    // 55 partículas deterministas dentro de cada bola (funciona igual al hacer scrub)
    const auroraPalette = ["#eef8ff", "#b8eee6", "#f2df9c", "#d0e8f8"];
    const goldColor = (theme.sparkColors && theme.sparkColors[0]) || "#f2d38a";
    const particles = Array.from({ length: 55 }, (_, pIdx) => {
      const ang = rng() * Math.PI * 2;
      const dist = Math.sqrt(rng()) * 0.88;
      return {
        nx: Math.cos(ang) * dist,
        ny: Math.sin(ang) * dist * 0.9,
        baseX: Math.cos(ang) * dist,
        baseY: rng() * 2 - 1,
        fallSpeed: 0.2 + rng() * 0.28 + (snowStyle.gravity - 18) * 0.008,
        driftFreq: 1.0 + rng() * 1.4,
        driftAmp: 0.05 + rng() * 0.09,
        phase: rng() * Math.PI * 2,
        r: snowStyle.id === "esponjosa" ? 2.6 + rng() * 3.0 : 1.7 + rng() * 2.2,
        alpha: 0.45 + rng() * 0.48,
        isStar: snowStyle.id === "estrellas" && pIdx % 3 === 0,
        isSoft: snowStyle.id === "esponjosa",
        color: snowStyle.id === "aurora"
          ? auroraPalette[pIdx % auroraPalette.length]
          : (pIdx % 7 === 0 ? goldColor : "#ffffff")
      };
    });

    return {
      index: idx,
      scene,
      theme,
      base,
      snowStyle,
      plateText,
      palette,
      goldColor,
      shortMessage: WISHES[idx % WISHES.length],
      fullMessage: MESSAGES.trabajo[idx % MESSAGES.trabajo.length],
      categoryLabel: CATEGORY_LABELS[scene.category] || "NAVIDAD",
      particles,
      assets: { bgImg: null, actorImg: null, fgImg: null }
    };
  });
}

function createPaperGrainTile() {
  const tile = document.createElement("canvas");
  tile.width = 180;
  tile.height = 180;
  const tctx = tile.getContext("2d");
  const rng = mulberry32(hashString("story-cotton-paper-grain-2026"));
  for (let i = 0; i < 420; i++) {
    tctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.026)";
    tctx.fillRect(rng() * 180, rng() * 180, 2, 2);
  }
  return tile;
}

async function loadAllGlobeAssets(slides, onProgress) {
  const sizePx = 500;
  let completed = 0;
  const total = slides.length;
  const loadOptSvg = async (markup) => {
    if (!markup) return null;
    try {
      return await loadInlineSvgImage(markup, sizePx);
    } catch (err) {
      return null;
    }
  };

  const batchSize = 4;
  for (let start = 0; start < total; start += batchSize) {
    const batch = slides.slice(start, start + batchSize);
    await Promise.all(
      batch.map(async (slide) => {
        const split = splitGlobeSvgLayers(slide.scene.sceneSvg);
        const [bgImg, actorImg, fgImg] = await Promise.all([
          loadOptSvg(split.bgSvg),
          loadOptSvg(split.actorSvg),
          loadOptSvg(split.fgSvg)
        ]);
        if (!bgImg && !actorImg && !fgImg) {
          slide.assets.bgImg = await loadOptSvg(slide.scene.sceneSvg);
        } else {
          slide.assets.bgImg = bgImg;
          slide.assets.actorImg = actorImg;
          slide.assets.fgImg = fgImg;
        }
        completed += 1;
        if (typeof onProgress === "function") onProgress(completed, total);
      })
    );
  }
}

/* ==========================================================================
   Helpers de tipografía y dibujo
   ========================================================================== */
function setLetterSpacing(ctx, value) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = value;
}

function formatTime(sec) {
  const clamped = Math.max(0, Math.round(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function drawGroundShadow(ctx, x, y, rx, ry, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
  grad.addColorStop(0, `rgba(0, 0, 0, ${alpha.toFixed(3)})`);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(1, rx));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPedestal(ctx, cx, collarY, collarH, baseY, baseH, baseId, plateText, scale) {
  const bpal = getBaseCanvasPalette(baseId);
  const s = scale;

  const collarW = 310 * s;
  const collarGrad = ctx.createLinearGradient(cx - collarW / 2, 0, cx + collarW / 2, 0);
  collarGrad.addColorStop(0, bpal.collar[0]);
  collarGrad.addColorStop(0.5, bpal.collar[1]);
  collarGrad.addColorStop(1, bpal.collar[2]);
  drawRoundedRect(ctx, cx - collarW / 2, collarY, collarW, collarH, 11 * s);
  ctx.fillStyle = collarGrad;
  ctx.fill();

  const baseTopW = 312 * s;
  const baseBotW = 362 * s;
  const baseGrad = ctx.createLinearGradient(cx - baseBotW / 2, 0, cx + baseBotW / 2, 0);
  baseGrad.addColorStop(0, bpal.base[0]);
  baseGrad.addColorStop(0.46, bpal.base[1]);
  baseGrad.addColorStop(1, bpal.base[2]);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.34)";
  ctx.shadowBlur = 22 * s;
  ctx.shadowOffsetY = 12 * s;
  ctx.beginPath();
  ctx.moveTo(cx - baseTopW / 2, baseY);
  ctx.lineTo(cx + baseTopW / 2, baseY);
  ctx.lineTo(cx + baseBotW / 2, baseY + baseH);
  ctx.lineTo(cx - baseBotW / 2, baseY + baseH);
  ctx.closePath();
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.restore();

  const plate = String(plateText || `Navidad ${YEAR}`).toUpperCase();
  ctx.save();
  ctx.font = `600 ${Math.max(10, 17 * s)}px ${DISPLAY_FONT}`;
  const plateW = Math.min(286 * s, ctx.measureText(plate).width + 38 * s);
  ctx.strokeStyle = bpal.plateLine;
  ctx.lineWidth = Math.max(1, 1.6 * s);
  ctx.beginPath();
  ctx.moveTo(cx - plateW / 2, baseY + 18 * s);
  ctx.lineTo(cx + plateW / 2, baseY + 18 * s);
  ctx.moveTo(cx - plateW / 2, baseY + baseH - 18 * s);
  ctx.lineTo(cx + plateW / 2, baseY + baseH - 18 * s);
  ctx.stroke();

  ctx.fillStyle = bpal.plateText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setLetterSpacing(ctx, `${(1.8 * s).toFixed(2)}px`);
  ctx.fillText(plate, cx, baseY + baseH / 2 + 1 * s);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

/* ==========================================================================
   Controlador principal de la página historia.html
   ========================================================================== */
const canvas = document.getElementById("story-canvas");
const ctx = canvas.getContext("2d");

const reelLoading = document.getElementById("reel-loading");
const reelLoadingText = document.getElementById("reel-loading-text");
const reelLoadingFill = document.getElementById("reel-loading-fill");

const playPauseBtn = document.getElementById("play-pause-btn");
const replayBtn = document.getElementById("replay-btn");
const prevGlobeBtn = document.getElementById("prev-globe-btn");
const nextGlobeBtn = document.getElementById("next-globe-btn");
const scrubber = document.getElementById("reel-scrubber");
const actBadge = document.getElementById("reel-act-badge");
const timeLabel = document.getElementById("reel-time-label");
const jumpEnvelopeBtn = document.getElementById("jump-envelope-btn");
const jumpCarouselBtn = document.getElementById("jump-carousel-btn");
const jumpFinaleBtn = document.getElementById("jump-finale-btn");

const exportVideoBtn = document.getElementById("export-video-btn");
const cleanModeBtn = document.getElementById("clean-mode-btn");
const exportProgressBox = document.getElementById("export-progress-box");
const exportProgressLabel = document.getElementById("export-progress-label");
const exportProgressFill = document.getElementById("export-progress-fill");
const cancelExportBtn = document.getElementById("cancel-export-btn");
const exportResultBox = document.getElementById("export-result-box");
const exportPreviewVideo = document.getElementById("export-preview-video");
const exportVideoMeta = document.getElementById("export-video-meta");
const exportShareBtn = document.getElementById("export-share-btn");
const exportDownloadBtn = document.getElementById("export-download-btn");
const exportStatus = document.getElementById("export-status");
const specDuration = document.getElementById("spec-duration");
const specBpm = document.getElementById("spec-bpm");
const beatDot = document.getElementById("beat-dot");

const paceSelect = document.getElementById("reel-pace-select");
const bpmInput = document.getElementById("reel-bpm-input");
const msgModeSelect = document.getElementById("reel-msg-mode-select");
const toInput = document.getElementById("reel-to-input");
const senderInput = document.getElementById("reel-sender-input");
const closingInput = document.getElementById("reel-closing-input");

const cleanExitBar = document.getElementById("clean-exit-bar");
const cleanReplayBtn = document.getElementById("clean-replay-btn");
const cleanExitBtn = document.getElementById("clean-exit-btn");
const toastEl = document.getElementById("toast");

const themePalettes = loadThemePalettes();
const baseInvierno = themePalettes.invierno;
const slides = buildStorySlides(themePalettes);
const paperGrainTile = createPaperGrainTile();
const paperGrainPattern = ctx.createPattern(paperGrainTile, "repeat");

// Capas ambientales deterministas (paralaje en 3 planos)
const envRng = mulberry32(hashString("story-reel-ambient-2026"));
const bgStars = Array.from({ length: 48 }, () => ({
  x: envRng() * W,
  y: envRng() * H,
  r: 1.4 + envRng() * 2.8,
  speed: 1.4 + envRng() * 2.8,
  phase: envRng() * Math.PI * 2,
  gold: envRng() > 0.62,
  depth: 0.22 + envRng() * 0.28
}));

const bokehOrbs = Array.from({ length: 10 }, (_, i) => ({
  x: envRng() * W,
  y: 160 + envRng() * (H - 360),
  r: 42 + envRng() * 96,
  alpha: 0.04 + envRng() * 0.055,
  driftX: (envRng() - 0.5) * 20,
  driftY: (envRng() - 0.5) * 14,
  phase: envRng() * Math.PI * 2,
  depth: 0.55 + (i % 3) * 0.14
}));

const ambientFlakes = Array.from({ length: 68 }, (_, i) => ({
  x: envRng() * W,
  y: envRng() * H,
  r: 1.8 + envRng() * 3.8,
  vy: 38 + envRng() * 76,
  vx: (envRng() - 0.5) * 22,
  phase: envRng() * Math.PI * 2,
  freq: 0.9 + envRng() * 1.4,
  alpha: 0.2 + envRng() * 0.5,
  gold: i % 7 === 0,
  depth: 0.85 + envRng() * 0.45
}));

const sealSparks = Array.from({ length: 32 }, () => {
  const ang = envRng() * Math.PI * 2;
  const speed = 130 + envRng() * 280;
  return {
    vx: Math.cos(ang) * speed,
    vy: Math.sin(ang) * speed - 70,
    r: 3.4 + envRng() * 5.4,
    delay: envRng() * 0.14,
    gold: envRng() > 0.3
  };
});

const frostSparks = Array.from({ length: 30 }, () => ({
  x: (envRng() - 0.5) * 620,
  y: (envRng() - 0.5) * 110,
  vx: (envRng() - 0.5) * 85,
  vy: -30 - envRng() * 72,
  r: 2.8 + envRng() * 4.2,
  delay: envRng() * 0.62,
  gold: envRng() > 0.45
}));

const crestSparks = Array.from({ length: 18 }, (_, i) => {
  const ang = (i / 18) * Math.PI * 2 + (envRng() - 0.5) * 0.2;
  const speed = 78 + envRng() * 88;
  return {
    vx: Math.cos(ang) * speed,
    vy: Math.sin(ang) * speed,
    r: 2.4 + envRng() * 3.4,
    delay: envRng() * 0.15,
    gold: i % 2 === 0
  };
});

// Estado interactivo y de reproducción
const state = {
  ready: false,
  playing: false,
  exporting: false,
  tSec: 0,
  lastRafTs: 0,
  bpm: DEFAULT_BPM,
  paceKey: "historia",
  msgMode: "wishes",
  recipientText: "Ti",
  senderText: "Bryan",
  closingText: DEFAULT_CLOSING_MESSAGE,
  exportUrl: "",
  exportBlob: null,
  exportExt: "mp4",
  exportMime: "video/mp4",
  cancelExportRequested: false,
  cleanBarTimer: null,
  toastTimer: null
};

function getBeatState(tSec, bpm = state.bpm) {
  const safeBpm = Math.max(60, Math.min(220, Number(bpm) || DEFAULT_BPM));
  const beatDur = 60 / safeBpm;
  const barDur = beatDur * 4;
  const beatFloat = Math.max(0, tSec / beatDur);
  const beatIndex = Math.floor(beatFloat);
  const beatFrac = beatFloat - beatIndex;
  const beatInBar = beatIndex % 4;
  const beatHit = Math.exp(-beatFrac * 7.5);
  const downbeatHit = beatInBar === 0 ? Math.exp(-beatFrac * 6.0) : 0;
  const halfTimeHit = beatIndex % 2 === 0 ? Math.exp(-beatFrac * 6.5) : 0;
  return {
    bpm: safeBpm,
    beatDur,
    barDur,
    beatFloat,
    beatIndex,
    beatFrac,
    beatInBar,
    beatHit,
    downbeatHit,
    halfTimeHit
  };
}

function getTiming() {
  const preset = PACE_PRESETS[state.paceKey] || PACE_PRESETS.historia;
  const bpm = Math.max(60, Math.min(220, Number(state.bpm) || DEFAULT_BPM));
  const beatDur = 60 / bpm;
  const barDur = beatDur * 4;
  const act1Dur = preset.act1Beats * beatDur;
  const slotDur = preset.beatsPerGlobe * beatDur;
  const slideDur = preset.slideBeats * beatDur;
  const holdDur = slotDur - slideDur;
  const act2Dur = slides.length * slotDur;
  const act2End = act1Dur + act2Dur;
  const act3Dur = preset.act3Beats * beatDur;
  const totalDur = act2End + act3Dur;
  const totalBeats = preset.act1Beats + slides.length * preset.beatsPerGlobe + preset.act3Beats;
  return {
    ...preset,
    bpm,
    beatDur,
    barDur,
    act1Dur,
    slotDur,
    slideDur,
    holdDur,
    act2Dur,
    act2End,
    act3Dur,
    totalDur,
    totalBeats
  };
}

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
}

function setExportStatus(msg, isError = false) {
  if (!exportStatus) return;
  exportStatus.textContent = msg;
  exportStatus.classList.toggle("is-error", isError);
  exportStatus.hidden = !msg;
}

/* ==========================================================================
   Cálculo de posición y velocidad del carrusel horizontal (sincronizado a compás)
   ========================================================================== */
function getCarouselState(tSec, timing) {
  const { act1Dur, slotDur, slideDur, holdDur, act2End } = timing;
  const count = slides.length;
  const entryDur = Math.max(0.32, slideDur * 1.15);
  const entryLead = entryDur * 0.78;

  // Antes de la entrada de la bola 0
  if (tSec < act1Dur - entryLead) {
    return { active: false, pos: -1.45, vel: 0, activeIdx: 0, arriveAge: 10, exitProgress: 0 };
  }

  // Entrada de la bola 0 desde la derecha, aterrizando en el tiempo 1 del compás 5
  if (tSec < act1Dur - entryLead + entryDur) {
    const u = clamp01((tSec - (act1Dur - entryLead)) / entryDur);
    const p = carouselSlideCurve(u);
    const v = carouselSlideVel(u) / entryDur;
    return {
      active: true,
      pos: lerp(-1.45, 0, p),
      vel: v * 1.45,
      activeIdx: 0,
      arriveAge: u > 0.78 ? (u - 0.78) * entryDur : 0,
      exitProgress: 0
    };
  }

  // Salida de la bola 19 hacia la izquierda entrando al cierre
  const finalSlideStart = act2End - slideDur;
  if (tSec >= finalSlideStart) {
    const u = clamp01((tSec - finalSlideStart) / slideDur);
    const exitP = easeInBack(u, 0.9);
    const exitVel = ((easeInBack(clamp01(u + 0.01), 0.9) - easeInBack(clamp01(u - 0.01), 0.9)) / 0.02) / slideDur;
    return {
      active: u < 1.0,
      pos: (count - 1) + exitP * 1.45,
      vel: exitVel * 1.45,
      activeIdx: count - 1,
      arriveAge: 10,
      exitProgress: u
    };
  }

  // Tránsito regular entre las bolas 0..19 (cada golpe cae en el tiempo 1 de su compás)
  const rel = tSec - act1Dur;
  if (rel <= 0) {
    return { active: true, pos: 0, vel: 0, activeIdx: 0, arriveAge: 10, exitProgress: 0 };
  }

  const slotIdx = Math.min(count - 1, Math.floor(rel / slotDur));
  const localT = rel - slotIdx * slotDur;

  if (localT < holdDur || slotIdx >= count - 1) {
    return {
      active: true,
      pos: slotIdx,
      vel: 0,
      activeIdx: slotIdx,
      arriveAge: localT,
      exitProgress: 0
    };
  }

  const u = clamp01((localT - holdDur) / slideDur);
  const pos = slotIdx + carouselSlideCurve(u);
  const vel = carouselSlideVel(u) / slideDur;
  return {
    active: true,
    pos,
    vel,
    activeIdx: Math.max(0, Math.min(count - 1, Math.round(pos))),
    arriveAge: u > 0.78 ? (u - 0.78) * slideDur : 0,
    exitProgress: 0
  };
}

function sampleSkyPalette(tSec, timing, car) {
  const { act1Dur, act2End } = timing;
  if (tSec < act1Dur - 0.34) {
    return baseInvierno;
  }
  if (tSec < act1Dur + 0.3) {
    const u = easeInOutCubic((tSec - (act1Dur - 0.34)) / 0.64);
    return lerpPalette(baseInvierno, slides[0].palette, u);
  }
  if (tSec >= act2End - 0.55) {
    const u = easeInOutCubic((tSec - (act2End - 0.55)) / 1.1);
    return lerpPalette(slides[slides.length - 1].palette, baseInvierno, u);
  }

  const baseIdx = Math.max(0, Math.min(slides.length - 1, Math.floor(car.pos)));
  const nextIdx = Math.max(0, Math.min(slides.length - 1, baseIdx + 1));
  const frac = clamp01(car.pos - baseIdx);
  return lerpPalette(slides[baseIdx].palette, slides[nextIdx].palette, frac);
}

/* ==========================================================================
   Dibujo del cielo con paralaje en 3 planos y encabezado editorial
   ========================================================================== */
function drawBackdropAndParallax(pal, tSec, carouselVel, beat) {
  // Gradiente nocturno interpolado suavemente entre los 20 temas
  const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  bgGrad.addColorStop(0, rgbCss(pal.bgDeep));
  bgGrad.addColorStop(0.54, rgbCss(pal.bgMid));
  bgGrad.addColorStop(1, rgbCss(pal.bgDeep));
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Halo focal cálido detrás del escenario principal (respira sutilmente con el compás)
  const beatGlow = beat ? beat.downbeatHit * 0.08 + beat.halfTimeHit * 0.035 : 0;
  const spotGrad = ctx.createRadialGradient(CX, 640, 30, CX, 640, 760 + beatGlow * 260);
  spotGrad.addColorStop(0, rgbCss(pal.accent, 0.2 + beatGlow));
  spotGrad.addColorStop(0.55, rgbCss(pal.accent, 0.05 + beatGlow * 0.28));
  spotGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, W, H);

  // Halo sutil inferior para dar profundidad
  const lowGlow = ctx.createRadialGradient(CX, 1620, 30, CX, 1620, 560);
  lowGlow.addColorStop(0, rgbCss(pal.accentStrong, 0.1 + (beat ? beat.halfTimeHit * 0.03 : 0)));
  lowGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lowGlow;
  ctx.fillRect(0, 0, W, H);

  const parallaxOffset = -carouselVel * 22;
  const starPulse = beat ? 1 + beat.halfTimeHit * 0.22 : 1;

  // Plano 1: estrellas lejanas
  for (let i = 0; i < bgStars.length; i++) {
    const st = bgStars[i];
    const sx = ((st.x + parallaxOffset * st.depth) % W + W) % W;
    const tw = Math.min(1, (0.28 + 0.68 * (0.5 + 0.5 * Math.sin(tSec * st.speed + st.phase))) * (st.gold ? starPulse : 1));
    if (st.r > 3.1 && i % 3 === 0) {
      drawStar(ctx, sx, st.y, st.r * 1.15 * (st.gold && beat ? 1 + beat.downbeatHit * 0.14 : 1), st.gold ? rgbCss(pal.accent) : "#ffffff", tw * 0.8);
    } else {
      ctx.beginPath();
      ctx.arc(sx, st.y, st.r, 0, Math.PI * 2);
      ctx.fillStyle = st.gold ? rgbCss(pal.accent) : "#ffffff";
      ctx.globalAlpha = tw * 0.72;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Plano 2: bokeh suave fuera de foco
  for (let i = 0; i < bokehOrbs.length; i++) {
    const ob = bokehOrbs[i];
    const ox = ((ob.x + ob.driftX * tSec + parallaxOffset * ob.depth) % (W + 220) + (W + 220)) % (W + 220) - 110;
    const oy = ob.y + Math.sin(tSec * 0.55 + ob.phase) * 24;
    const bGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, ob.r * (beat ? 1 + beat.downbeatHit * 0.06 : 1));
    bGrad.addColorStop(0, i % 2 === 0 ? rgbCss(pal.accent, ob.alpha * (beat ? 1 + beat.halfTimeHit * 0.25 : 1)) : `rgba(255,248,232,${ob.alpha.toFixed(3)})`);
    bGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, ob.r * (beat ? 1 + beat.downbeatHit * 0.06 : 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Plano 3: nieve ambiental cercana que reacciona al impulso del carrusel y al pulso
  for (let i = 0; i < ambientFlakes.length; i++) {
    const f = ambientFlakes[i];
    const fy = ((f.y + f.vy * tSec) % (H + 28)) - 14;
    const fx = ((f.x + f.vx * tSec + Math.sin(tSec * f.freq + f.phase) * 24 + parallaxOffset * f.depth) % W + W) % W;
    ctx.beginPath();
    ctx.arc(fx, fy, f.r * (f.gold && beat ? 1 + beat.halfTimeHit * 0.2 : 1), 0, Math.PI * 2);
    ctx.fillStyle = f.gold ? rgbCss(pal.accent) : "#ffffff";
    ctx.globalAlpha = Math.min(1, f.alpha * (0.72 + 0.28 * Math.sin(tSec * 2.2 + f.phase)) * (f.gold && beat ? 1 + beat.halfTimeHit * 0.2 : 1));
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTopHeader(pal, tSec, timing, car) {
  // Respeta zona segura superior (y >= 140)
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = rgbCss(pal.accent, 0.94);
  ctx.font = `600 22px ${UI_FONT}`;
  setLetterSpacing(ctx, "5px");
  ctx.fillText(`FELICES FIESTAS · ${YEAR}`, CX, 158);
  setLetterSpacing(ctx, "0px");
  ctx.restore();

  // Durante el carrusel: barra de 20 segmentos dorados que se llena al compás del slot activo
  const barAlpha = tSec >= timing.act1Dur - 0.15 && tSec < timing.act2End + 0.25
    ? clamp01((tSec - (timing.act1Dur - 0.15)) / 0.35) * clamp01((timing.act2End + 0.25 - tSec) / 0.35)
    : 0;
  if (barAlpha > 0.01) {
    const count = slides.length;
    const totalW = 760;
    const gap = 8;
    const segW = (totalW - gap * (count - 1)) / count;
    const startX = CX - totalW / 2;
    const segY = 198;
    const segH = 6;
    const rel = Math.max(0, tSec - timing.act1Dur);
    const activeSlot = Math.min(count - 1, Math.floor(rel / timing.slotDur));
    const slotFill = clamp01((rel - activeSlot * timing.slotDur) / timing.slotDur);

    ctx.save();
    ctx.globalAlpha = barAlpha;
    for (let i = 0; i < count; i++) {
      const sx = startX + i * (segW + gap);
      drawRoundedRect(ctx, sx, segY, segW, segH, 3);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();

      const fill = i < activeSlot ? 1 : (i === activeSlot ? slotFill : 0);
      if (fill > 0) {
        drawRoundedRect(ctx, sx, segY, Math.max(4, segW * fill), segH, 3);
        ctx.fillStyle = i === car.activeIdx ? "#fff2c6" : rgbCss(pal.accent, 0.85);
        ctx.fill();
      }
    }

    const activeSlide = slides[car.activeIdx];
    const numStr = String(car.activeIdx + 1).padStart(2, "0");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(248, 240, 224, 0.82)";
    ctx.font = `600 18px ${UI_FONT}`;
    setLetterSpacing(ctx, "4px");
    ctx.fillText(`${activeSlide.categoryLabel}  ·  ${numStr} / ${count}`, CX, 234);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }
}

/* ==========================================================================
   ACTO 1: Apertura del sobre lacrado "Para Ti"
   ========================================================================== */
function drawAct1Envelope(pal, tSec, timing, beat) {
  const { act1Dur, act1Beats, beatDur } = timing;
  if (tSec > act1Dur + 0.05) return;

  const envW = 790;
  const envH = 504;
  const envX = CX - envW / 2;
  const baseEnvY = 940 - envH / 2;

  const tDropEnd = beatDur * 1.05;
  const tSealAntStart = beatDur * (act1Beats * 0.3125); // Beat 5 (en 16 tiempos)
  const tSealPop = beatDur * (act1Beats * 0.4375);      // Beat 7 (en 16 tiempos)
  const tFlapStart = beatDur * (act1Beats * 0.5625);    // Beat 9 (en 16 tiempos)
  const tPeekStart = beatDur * (act1Beats * 0.59);      // Justo tras el tiempo 9
  const tStampFadeStart = tSealPop + beatDur * 0.12;

  // Entrada con caída elástica aterrizando en el Tiempo 1 + respiración rítmica sutil
  const dropP = easeOutCubic(tSec / tDropEnd);
  const grooveScale = tSec > tDropEnd && beat ? 1 + beat.halfTimeHit * 0.009 : 1;
  let scaleX = grooveScale;
  let scaleY = 1 / grooveScale;
  let offsetY = (1 - dropP) * -170;

  if (tSec >= tDropEnd * 0.85 && tSec <= tDropEnd + beatDur * 0.9) {
    const lt = tSec - tDropEnd * 0.85;
    const bounce = Math.sin(lt * 22) * Math.exp(-lt * 10);
    scaleX *= 1 + bounce * 0.05;
    scaleY /= 1 + bounce * 0.05;
    offsetY += -Math.abs(bounce) * 14;
  }

  // Retroceso cuando estalla el sello en el Tiempo 7
  if (tSec >= tSealPop && tSec <= tSealPop + beatDur) {
    const rt = tSec - tSealPop;
    offsetY += Math.sin(rt * 22) * Math.exp(-rt * 9) * 12;
  }

  // Anticipación antes de salir (~1.6 tiempos antes del compás 5)
  const exitStart = act1Dur - beatDur * 1.6;
  let envAlpha = clamp01(tSec / (beatDur * 0.6));
  if (tSec >= exitStart) {
    const eu = clamp01((tSec - exitStart) / (act1Dur - exitStart));
    if (eu < 0.28) {
      const a = eu / 0.28;
      offsetY -= Math.sin(a * Math.PI * 0.5) * 20;
    } else {
      const p = (eu - 0.28) / 0.72;
      offsetY += -20 + easeInBack(p, 0.8) * 320;
      envAlpha *= clamp01(1 - Math.pow(p, 1.55));
    }
  }

  if (envAlpha <= 0.01) return;

  const sealAnticipate = tSec >= tSealAntStart && tSec < tSealPop
    ? clamp01((tSec - tSealAntStart) / Math.max(0.05, tSealPop - tSealAntStart))
    : 0;
  const sealBreakP = clamp01((tSec - tSealPop) / (beatDur * 0.92));
  const flapP = tSec < tFlapStart ? 0 : easeOutBack((tSec - tFlapStart) / (beatDur * 1.75), 1.35);
  const peekP = tSec < tPeekStart ? 0 : easeOutBack((tSec - tPeekStart) / (beatDur * 2.1), 0.62);
  const stampAlpha = tSec <= tStampFadeStart ? envAlpha : envAlpha * clamp01(1 - (tSec - tStampFadeStart) / (beatDur * 0.58));

  const envY = baseEnvY + offsetY;
  const centerY = envY + envH / 2;

  // Sombra dinámica en el suelo
  drawGroundShadow(
    ctx,
    CX,
    baseEnvY + envH + 54,
    340 * (1 - clamp01(Math.max(0, -offsetY) / 240) * 0.35),
    34,
    0.42 * envAlpha
  );

  ctx.save();
  ctx.globalAlpha = envAlpha;
  ctx.translate(CX, centerY);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-CX, -centerY);

  // Encabezado superior del sobre (se desvanece cuando la solapa sube)
  const kickerAlpha = envAlpha * clamp01(1 - flapP * 1.45);
  if (kickerAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = kickerAlpha;
    ctx.fillStyle = rgbCss(pal.accent);
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `600 22px ${UI_FONT}`;
    setLetterSpacing(ctx, "4.5px");
    ctx.fillText(`CORRESPONDENCIA · NAVIDAD ${YEAR}`, CX, envY - 48);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  // Cuerpo trasero del sobre
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  drawRoundedRect(ctx, envX, envY, envW, envH, 26);
  ctx.fillStyle = rgbCss(baseInvierno.envBody);
  ctx.fill();
  ctx.restore();

  // Forro interior aterciopelado
  drawRoundedRect(ctx, envX + 9, envY + 9, envW - 18, envH - 18, 20);
  ctx.fillStyle = rgbCss(baseInvierno.envInner);
  ctx.fill();

  // Solapa superior abierta detrás de la tarjeta interior
  const flapTipY = envY + envH * 0.54 - flapP * (envH * 0.98);
  if (flapP >= 0.48) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envX + 12, envY + 12);
    ctx.lineTo(envX + envW - 12, envY + 12);
    ctx.lineTo(CX, flapTipY);
    ctx.closePath();
    ctx.fillStyle = rgbCss(baseInvierno.envInner);
    ctx.fill();
    ctx.strokeStyle = "rgba(226, 193, 107, 0.42)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  // Tarjeta de algodón que asoma al abrirse el sobre
  if (peekP > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(envX - 24, envY - 280, envW + 48, envH * 0.72 + 280);
    ctx.clip();

    const sheetW = envW * 0.84;
    const sheetH = envH * 0.78;
    const sheetX = CX - sheetW / 2;
    const sheetY = envY + envH * 0.24 - peekP * 218;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.26)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 16);
    ctx.fillStyle = rgbCss(baseInvierno.paper);
    ctx.fill();
    ctx.restore();

    drawRoundedRect(ctx, sheetX + 14, sheetY + 14, sheetW - 28, sheetH - 28, 10);
    ctx.strokeStyle = rgbCss(pal.accentStrong, 0.45);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = rgbCss(baseInvierno.ink);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 42px ${DISPLAY_FONT}`;
    ctx.fillText("¡Hola, Feliz Navidad!", CX, sheetY + 86);

    ctx.fillStyle = rgbCss(baseInvierno.inkMuted);
    ctx.font = `500 18px ${UI_FONT}`;
    setLetterSpacing(ctx, "3.5px");
    ctx.fillText("20 BOLAS DE NIEVE PARA TI", CX, sheetY + 132);
    setLetterSpacing(ctx, "0px");

    ctx.strokeStyle = rgbCss(pal.accentStrong);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(CX - 62, sheetY + 162);
    ctx.lineTo(CX + 62, sheetY + 162);
    ctx.stroke();

    ctx.restore();
  }

  // Bolsillo frontal del sobre
  ctx.save();
  drawRoundedRect(ctx, envX, envY, envW, envH, 26);
  ctx.clip();

  ctx.beginPath();
  ctx.moveTo(envX, envY);
  ctx.lineTo(CX, envY + envH * 0.56);
  ctx.lineTo(envX, envY + envH);
  ctx.closePath();
  ctx.fillStyle = rgbCss(baseInvierno.envFold);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(envX + envW, envY);
  ctx.lineTo(CX, envY + envH * 0.56);
  ctx.lineTo(envX + envW, envY + envH);
  ctx.closePath();
  ctx.fillStyle = rgbCss(baseInvierno.envFold);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(envX, envY + envH);
  ctx.lineTo(CX, envY + envH * 0.44);
  ctx.lineTo(envX + envW, envY + envH);
  ctx.closePath();
  ctx.fillStyle = rgbCss(baseInvierno.envBody);
  ctx.fill();
  ctx.strokeStyle = "rgba(180, 152, 92, 0.36)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, envX + 18, envY + 18, envW - 36, envH - 36, 16);
  ctx.strokeStyle = rgbCss(pal.accentStrong, 0.34);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Estampilla postal (se desvanece entre 0.95s y 1.18s para jamás solapar la tarjeta)
  if (stampAlpha > 0.01) {
    const stW = 98;
    const stH = 112;
    const stX = envX + envW - stW - 34;
    const stY = envY + 32;
    ctx.save();
    ctx.globalAlpha = stampAlpha;
    drawRoundedRect(ctx, stX, stY, stW, stH, 6);
    ctx.fillStyle = "hsl(38, 42%, 95%)";
    ctx.fill();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "hsl(352, 52%, 38%)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "hsl(352, 46%, 36%)";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(stX + 9, stY + 9, stW - 18, stH - 18);
    drawStar(ctx, stX + stW / 2, stY + 40, 8.5, "hsl(40, 62%, 52%)", 0.96);
    ctx.fillStyle = "hsl(352, 52%, 34%)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 18px ${DISPLAY_FONT}`;
    ctx.fillText("25 DIC", stX + stW / 2, stY + 75);
    ctx.font = `500 12px ${UI_FONT}`;
    ctx.fillText("POSTAL", stX + stW / 2, stY + 94);
    ctx.restore();
  }

  // Etiqueta del destinatario "PARA / Ti"
  const toLabel = (state.recipientText || "Ti").trim() || "Ti";
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = rgbCss(baseInvierno.inkMuted);
  ctx.font = `600 19px ${UI_FONT}`;
  setLetterSpacing(ctx, "4.5px");
  ctx.fillText("PARA", CX, envY + envH * 0.7);
  setLetterSpacing(ctx, "0px");
  ctx.fillStyle = rgbCss(baseInvierno.envText);
  const toSize = toLabel.length > 16 ? 48 : 60;
  ctx.font = `600 ${toSize}px ${DISPLAY_FONT}`;
  ctx.fillText(toLabel, CX, envY + envH * 0.83);
  ctx.restore();

  // Solapa triangular frontal cerrada
  if (flapP < 0.48) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envX + 4, envY + 4);
    ctx.lineTo(envX + envW - 4, envY + 4);
    ctx.lineTo(CX, flapTipY);
    ctx.closePath();
    ctx.fillStyle = rgbCss(baseInvierno.envFlap);
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 152, 92, 0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Sello de cera con anticipación de compresión antes de estallar
  const sealCx = CX;
  const sealCy = envY + envH * 0.53;
  if (sealBreakP < 1) {
    let sealScale = 1 + Math.sin(tSec * 6.8) * 0.03;
    if (sealAnticipate > 0) {
      sealScale = lerp(1.03, 0.85, Math.sin(sealAnticipate * Math.PI * 0.5));
    } else if (sealBreakP > 0) {
      sealScale = lerp(0.85, 1.48, easeOutExpo(sealBreakP));
    }
    const sealAlpha = tSec < tSealPop ? 1 : clamp01(1 - sealBreakP);
    const sealR = 58 * sealScale;

    if (sealAnticipate > 0) {
      const hGrad = ctx.createRadialGradient(sealCx, sealCy, 18, sealCx, sealCy, 118);
      hGrad.addColorStop(0, rgbCss(pal.accent, 0.45 * sealAnticipate));
      hGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 118, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.globalAlpha = envAlpha * sealAlpha;
    ctx.shadowColor = "rgba(0,0,0,0.36)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 9;
    const sGrad = ctx.createRadialGradient(sealCx - sealR * 0.3, sealCy - sealR * 0.32, 4, sealCx, sealCy, sealR);
    sGrad.addColorStop(0, rgbCss(baseInvierno.sealHighlight));
    sGrad.addColorStop(0.62, rgbCss(baseInvierno.seal));
    sGrad.addColorStop(1, rgbCss(baseInvierno.sealDark));
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.arc(sealCx, sealCy, sealR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = envAlpha * sealAlpha;
    ctx.strokeStyle = "rgba(255, 232, 188, 0.46)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sealCx, sealCy, sealR * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, sealCx, sealCy, sealR * 0.24, "hsla(44, 88%, 90%, 0.96)", 1);
    ctx.restore();
  }

  // Estallido parabólico de 32 chispas doradas y marfil al romperse el lacre en el Tiempo 7
  for (let i = 0; i < sealSparks.length; i++) {
    const sp = sealSparks[i];
    const age = tSec - (tSealPop + sp.delay);
    if (age <= 0 || age > 1.05) continue;
    const fade = 1 - age / 1.05;
    const sx = sealCx + sp.vx * age;
    const sy = sealCy + sp.vy * age + 185 * age * age;
    drawStar(ctx, sx, sy, sp.r * fade, sp.gold ? rgbCss(pal.accent) : "#fff6de", fade * envAlpha);
  }

  ctx.restore();
}

/* ==========================================================================
   ACTO 2: Carrusel horizontal de las 20 bolas de nieve + placa de mensaje
   ========================================================================== */
function drawCarouselGlobe(slide, { dist, globeAlpha, tSec, carouselVel, arriveAge, timing, beat }) {
  const absDist = Math.abs(dist);
  const slotSpacing = 550;
  const gx = CX + dist * slotSpacing;
  const baseScale = lerp(1.0, 0.68, clamp01(absDist));
  const arcDip = Math.min(1.5, dist * dist) * 68;
  const gy = 635 + arcDip;

  // Squash & stretch que conserva volumen durante el desplazamiento + balanceo pendular + pulso 162 BPM
  const stretch = Math.min(0.052, Math.abs(carouselVel) * 0.015);
  const beatFocus = clamp01(1 - absDist * 1.4);
  const beatBounce = beat ? (0.022 * beat.downbeatHit + 0.009 * beat.halfTimeHit) * beatFocus : 0;
  const scaleX = (baseScale * (1 + stretch)) / (1 + beatBounce);
  const scaleY = (baseScale / (1 + stretch)) * (1 + beatBounce);

  const dragTilt = clamp01(Math.abs(carouselVel) / 6) * Math.sign(-carouselVel) * 0.052;
  const settleTilt = absDist < 0.35 && arriveAge < 1.15
    ? springDamped(arriveAge, 20, 4.0) * 0.058
    : 0;
  const tiltRad = dist * 0.045 + dragTilt + settleTilt;

  const gr = 232;
  const collarY = gr - 26;
  const collarH = 26;
  const baseY = collarY + collarH - 2;
  const baseH = 78;

  // Sombra suave bajo el pedestal en el plano horizontal
  drawGroundShadow(ctx, gx, gy + baseY + baseH + 34 * baseScale, 195 * baseScale, 26 * baseScale, 0.36 * globeAlpha);

  ctx.save();
  ctx.globalAlpha = globeAlpha;
  ctx.translate(gx, gy);
  ctx.rotate(tiltRad);
  ctx.scale(scaleX / baseScale, scaleY / baseScale);
  ctx.scale(baseScale, baseScale);

  // Halo detrás de la bola protagonista
  if (absDist < 0.6) {
    const heroGlow = (1 - absDist / 0.6) * 0.24;
    const hGrad = ctx.createRadialGradient(0, 0, gr * 0.4, 0, 0, gr * 1.48);
    hGrad.addColorStop(0, rgbCss(slide.palette.accent, heroGlow));
    hGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(0, 0, gr * 1.48, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sombra y cielo de la cúpula de cristal
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.beginPath();
  ctx.arc(0, 0, gr, 0, Math.PI * 2);
  const skyGrad = ctx.createRadialGradient(0, -gr * 0.45, 22, 0, 0, gr);
  skyGrad.addColorStop(0, rgbCss(slide.palette.globeSkyBottom));
  skyGrad.addColorStop(1, rgbCss(slide.palette.globeSkyTop));
  ctx.fillStyle = skyGrad;
  ctx.fill();
  ctx.restore();

  // Cálculo determinista del actor para que las escenas móviles crucen el centro en su hold
  const centerStart = timing.act1Dur + slide.index * timing.slotDur;
  const relT = tSec - centerStart;
  const magicLevel = absDist < 0.85
    ? clamp01(1 - Math.max(0, absDist - 0.15) / 0.7) * 0.92 + 0.08
    : 0.14;

  let motionPhase;
  const mover = MOVER_START_OFFSETS[slide.scene.id];
  if (mover) {
    motionPhase = mover.offset + relT * mover.speed;
  } else {
    motionPhase = tSec * 1.65;
  }

  const actorTf = computeGlobeActorTransform(slide.scene.id, {
    tSec,
    motionPhase,
    magicLevel
  });

  const imgOrigin = -gr;
  const imgSize = gr * 2;
  const viewScale = imgSize / 220;

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, gr - 2.5, 0, Math.PI * 2);
  ctx.clip();

  if (slide.assets.bgImg) {
    ctx.drawImage(slide.assets.bgImg, imgOrigin, imgOrigin, imgSize, imgSize);
  }
  if (slide.assets.actorImg) {
    ctx.save();
    ctx.globalAlpha = globeAlpha * clamp01(actorTf.opacity);
    ctx.translate(imgOrigin, imgOrigin);
    ctx.scale(viewScale, viewScale);
    if (Math.abs(actorTf.tx) > 0.001 || Math.abs(actorTf.ty) > 0.001) {
      ctx.translate(actorTf.tx, actorTf.ty);
    }
    const hasRot = Math.abs(actorTf.rotateDeg) > 0.001;
    const hasScale = Math.abs(actorTf.scaleX - 1) > 0.001 || Math.abs(actorTf.scaleY - 1) > 0.001;
    if (hasRot || hasScale) {
      ctx.translate(actorTf.pivotX, actorTf.pivotY);
      if (hasRot) ctx.rotate((actorTf.rotateDeg * Math.PI) / 180);
      if (hasScale) ctx.scale(actorTf.scaleX, actorTf.scaleY);
      ctx.translate(-actorTf.pivotX, -actorTf.pivotY);
    }
    ctx.drawImage(slide.assets.actorImg, 0, 0, 220, 220);
    ctx.restore();
  }
  if (slide.assets.fgImg) {
    ctx.drawImage(slide.assets.fgImg, imgOrigin, imgOrigin, imgSize, imgSize);
  }

  // FX de escena sólo en la bola protagonista / entrando (sin saltos bruscos)
  if (absDist < 0.85) {
    const fxAlpha = clamp01((0.85 - absDist) / 0.35);
    ctx.save();
    ctx.globalAlpha = globeAlpha * fxAlpha;
    drawGlobeSceneFx(ctx, slide.scene.id, {
      tSec,
      motionPhase,
      magicLevel,
      actorTx: actorTf.tx,
      actorTy: actorTf.ty,
      originX: imgOrigin,
      originY: imgOrigin,
      scale: viewScale,
      goldColor: slide.goldColor
    });
    ctx.restore();
  }

  // Nieve interna determinista con remolino inercial proporcional al movimiento
  const swirlBoost = Math.min(1, Math.abs(carouselVel) * 0.28 + (absDist < 0.35 && arriveAge < 0.8 ? (1 - arriveAge / 0.8) * 0.65 : 0));
  const swRad = gr * 0.9;
  for (let i = 0; i < slide.particles.length; i++) {
    const p = slide.particles[i];
    const fallCycle = (((p.baseY + tSec * p.fallSpeed) % 2) + 2) % 2 - 1;
    const basePx = p.baseX * swRad + Math.sin(tSec * p.driftFreq + p.phase) * p.driftAmp * swRad;
    const basePy = fallCycle * swRad;
    const swirlAng = swirlBoost * (0.48 * Math.sin(tSec * 4.5 + p.phase) - Math.sign(carouselVel || 1) * 0.42);
    const cosA = Math.cos(swirlAng);
    const sinA = Math.sin(swirlAng);
    const px = basePx * cosA - basePy * sinA;
    const py = basePx * sinA + basePy * cosA;
    if (px * px + py * py > (gr - 6) * (gr - 6)) continue;

    const twinkle = slide.snowStyle.id === "aurora" ? 0.55 + 0.45 * Math.sin(tSec * 4 + p.phase) : 1;
    if (p.isStar) {
      drawStar(ctx, px, py, p.r * 1.15, p.color, globeAlpha * p.alpha * twinkle);
    } else if (p.isSoft) {
      ctx.beginPath();
      ctx.arc(px, py, p.r * 1.25, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = globeAlpha * p.alpha * 0.36;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, p.r * 0.58, 0, Math.PI * 2);
      ctx.globalAlpha = globeAlpha * p.alpha;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = globeAlpha * p.alpha * twinkle;
      ctx.fill();
    }
  }
  ctx.globalAlpha = globeAlpha;

  // Brillo especular curvo del vidrio
  const sheenShift = Math.sin(tSec * 1.3 + slide.index) * 26 - carouselVel * 14;
  const specGrad = ctx.createRadialGradient(-gr * 0.34 + sheenShift, -gr * 0.48, 12, -gr * 0.34 + sheenShift, -gr * 0.48, gr * 0.84);
  specGrad.addColorStop(0, "rgba(255,255,255,0.38)");
  specGrad.addColorStop(0.45, "rgba(255,255,255,0.08)");
  specGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = specGrad;
  ctx.fillRect(-gr, -gr, gr * 2, gr * 2);
  ctx.restore();

  // Aro dorado del cristal (más luminoso en la bola protagonista)
  ctx.beginPath();
  ctx.arc(0, 0, gr, 0, Math.PI * 2);
  ctx.strokeStyle = absDist < 0.3
    ? "rgba(244, 224, 174, 0.78)"
    : "rgba(220, 200, 152, 0.42)";
  ctx.lineWidth = absDist < 0.3 ? 3.8 : 2.6;
  ctx.stroke();

  // Pedestal con placa
  drawPedestal(ctx, 0, collarY, collarH, baseY, baseH, slide.base.id, slide.plateText, 1);

  ctx.restore();
}

function drawMessagePlaque(slide, offsetFrac, alpha, beat) {
  if (!slide || alpha <= 0.01) return;

  const shiftX = -offsetFrac * 150;
  const cardW = 900;
  const cardX = CX - cardW / 2;
  const cardY = 1046;
  const isFull = state.msgMode === "trabajo";
  const textToShow = isFull ? slide.fullMessage : `“${slide.shortMessage}”`;

  // Cálculo dinámico de altura según deseo corto o mensaje completo
  ctx.save();
  let bodySize = isFull ? 30 : 38;
  let bodyLines = [];
  if (isFull) {
    for (let attempt = 0; attempt < 4; attempt++) {
      ctx.font = `400 ${bodySize}px ${DISPLAY_FONT}`;
      bodyLines = wrapCanvasLines(ctx, textToShow, cardW - 116);
      if (bodyLines.length <= 7) break;
      bodySize -= 2;
    }
  } else {
    ctx.font = `italic ${bodySize}px ${DISPLAY_FONT}`;
    bodyLines = wrapCanvasLines(ctx, textToShow, cardW - 112).slice(0, 4);
  }
  const bodyLH = Math.round(bodySize * (isFull ? 1.44 : 1.38));
  const cardH = Math.max(410, Math.min(620, 276 + bodyLines.length * bodyLH));
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(shiftX, (1 - alpha) * 20);

  // Sombra + cristal oscuro aterciopelado
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.44)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.fillStyle = "rgba(10, 14, 24, 0.58)";
  ctx.fill();
  ctx.restore();

  // Resplandor superior dorado y borde fino
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.clip();
  const topSheen = ctx.createRadialGradient(CX, cardY, 20, CX, cardY, cardW * 0.6);
  topSheen.addColorStop(0, rgbCss(slide.palette.accent, 0.16));
  topSheen.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topSheen;
  ctx.fillRect(cardX, cardY, cardW, 180);
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
  ctx.strokeStyle = rgbCss(slide.palette.accent, 0.4);
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, 22);
  ctx.strokeStyle = rgbCss(slide.palette.accent, 0.16);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Etiqueta de categoría + número
  const numStr = String(slide.index + 1).padStart(2, "0");
  const pillLabel = `${slide.categoryLabel}  ·  ${numStr} / ${slides.length}`;
  ctx.font = `600 17px ${UI_FONT}`;
  const pillW = Math.max(198, ctx.measureText(pillLabel).width + 64);
  const pillY = cardY + 46;
  drawRoundedRect(ctx, CX - pillW / 2, pillY, pillW, 38, 19);
  ctx.fillStyle = rgbCss(slide.palette.accent, 0.16);
  ctx.fill();
  ctx.strokeStyle = rgbCss(slide.palette.accent, 0.42);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = rgbCss(slide.palette.accent);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setLetterSpacing(ctx, "2.8px");
  ctx.fillText(pillLabel, CX, pillY + 19);
  setLetterSpacing(ctx, "0px");

  // Nombre de la bola + ubicación
  ctx.fillStyle = "#faf5ea";
  const nameSize = slide.scene.name.length > 26 ? 40 : 46;
  ctx.font = `600 ${nameSize}px ${DISPLAY_FONT}`;
  ctx.fillText(slide.scene.name, CX, cardY + 128);

  ctx.fillStyle = rgbCss(slide.palette.accent, 0.92);
  ctx.font = `600 20px ${UI_FONT}`;
  setLetterSpacing(ctx, "3.6px");
  ctx.fillText(String(slide.scene.location || "").toUpperCase(), CX, cardY + 174);
  setLetterSpacing(ctx, "0px");

  // Separador dorado animado con estrella central
  const divY = cardY + 214;
  const lineHalf = 148 * easeOutCubic(alpha);
  ctx.strokeStyle = rgbCss(slide.palette.accent, 0.48);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(CX - lineHalf, divY);
  ctx.lineTo(CX - 22, divY);
  ctx.moveTo(CX + 22, divY);
  ctx.lineTo(CX + lineHalf, divY);
  ctx.stroke();
  drawStar(
    ctx,
    CX,
    divY,
    7.5 * (0.65 + 0.35 * alpha) * (beat ? 1 + 0.24 * beat.beatHit : 1),
    rgbCss(slide.palette.accent),
    0.96
  );

  // Mensaje emparejado debajo de cada bola
  ctx.fillStyle = "rgba(250, 245, 234, 0.96)";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.font = isFull ? `400 ${bodySize}px ${DISPLAY_FONT}` : `italic ${bodySize}px ${DISPLAY_FONT}`;
  const textBlockH = bodyLines.length * bodyLH;
  const spaceBottom = cardY + cardH - 36;
  const spaceTop = divY + 26;
  const startY = spaceTop + Math.max(0, (spaceBottom - spaceTop - textBlockH) * 0.42);
  bodyLines.forEach((line, idx) => {
    ctx.fillText(line, CX, startY + idx * bodyLH);
  });

  ctx.restore();
}

function drawAct2Carousel(tSec, timing, car, beat) {
  if (!car.active) return;

  // Renderizar sólo bolas visibles (máx 3) ordenadas por |dist| descendente para Z-order perfecto
  const visible = [];
  for (let i = 0; i < slides.length; i++) {
    const dist = i - car.pos;
    if (Math.abs(dist) <= 1.65) visible.push({ slide: slides[i], dist });
  }
  visible.sort((a, b) => Math.abs(b.dist) - Math.abs(a.dist));

  const exitFade = clamp01(1 - car.exitProgress * 1.15);
  for (const item of visible) {
    const absDist = Math.abs(item.dist);
    const globeAlpha = clamp01((1 - Math.min(1, absDist) * 0.48) * (absDist > 1.2 ? (1.65 - absDist) / 0.45 : 1)) * exitFade;
    if (globeAlpha <= 0.01) continue;
    drawCarouselGlobe(item.slide, {
      dist: item.dist,
      globeAlpha,
      tSec,
      carouselVel: car.vel,
      arriveAge: item.slide.index === car.activeIdx ? car.arriveAge : 10,
      timing,
      beat
    });
  }

  // Placa de mensaje con transición cruzada suave sincronizada con el carrusel
  const baseIdx = Math.max(0, Math.min(slides.length - 1, Math.floor(car.pos)));
  const frac = car.pos - baseIdx;
  if (car.pos < 0) {
    const alpha = clamp01(1 + car.pos) * exitFade;
    drawMessagePlaque(slides[0], car.pos * 0.6, alpha, beat);
  } else if (baseIdx >= slides.length - 1) {
    drawMessagePlaque(slides[slides.length - 1], Math.max(0, frac), exitFade, beat);
  } else {
    const outAlpha = clamp01(1 - frac * 1.75) * exitFade;
    const inAlpha = clamp01((frac - 0.34) / 0.62) * exitFade;
    if (outAlpha > 0.01) drawMessagePlaque(slides[baseIdx], frac, outAlpha, beat);
    if (inAlpha > 0.01) drawMessagePlaque(slides[baseIdx + 1], frac - 1, inAlpha, beat);
  }
}

/* ==========================================================================
   ACTO 3: Tarjeta genérica final + "Con cariño, Bryan"
   ========================================================================== */
function drawAct3Finale(pal, tSec, timing, beat) {
  const { act2End, act3Dur } = timing;
  if (tSec < act2End - 0.1) return;

  const ft = Math.max(0, tSec - (act2End - 0.1));
  const enterU = clamp01(ft / (timing.beatDur * 2.0));
  const enterEased = easeOutBack(enterU, 0.65);
  const cardAlpha = clamp01(ft / (timing.beatDur * 1.15));
  const cardBeat = beat && ft > timing.beatDur * 2.2 ? 1 + beat.halfTimeHit * 0.005 : 1;
  const scale = lerp(0.9, 1.0, enterEased) * cardBeat;

  const cardW = 900;
  const cardH = 1240;
  const cardX = CX - cardW / 2;
  const cardY = 330;
  const cardCy = cardY + cardH / 2;

  ctx.save();
  ctx.globalAlpha = cardAlpha;
  ctx.translate(CX, cardCy);
  ctx.scale(scale, scale);
  ctx.translate(-CX, -cardCy + (1 - enterEased) * 44);

  // Tarjeta de papel algodón con sombra editorial
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.52)";
  ctx.shadowBlur = 58;
  ctx.shadowOffsetY = 26;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  const paperGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  paperGrad.addColorStop(0, rgbCss(baseInvierno.paper));
  paperGrad.addColorStop(1, rgbCss(baseInvierno.paperEdge));
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.restore();

  // Textura pre-horneada de papel algodón
  if (paperGrainPattern) {
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
    ctx.clip();
    ctx.fillStyle = paperGrainPattern;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.restore();
  }

  // Doble borde dorado
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.strokeStyle = "rgba(205, 172, 102, 0.54)";
  ctx.lineWidth = 2.4;
  ctx.stroke();

  drawRoundedRect(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 30);
  ctx.strokeStyle = rgbCss(baseInvierno.accentStrong, 0.42);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Emblema superior: estrella polar giratoria + chispas
  const crestY = cardY + 136;
  const crestP = easeOutBack((ft - 0.28) / 0.65, 1.4);
  if (crestP > 0) {
    ctx.save();
    ctx.translate(CX, crestY);
    ctx.rotate((1 - Math.min(1, crestP)) * -0.55 + Math.sin(ft * 1.1) * 0.06);
    ctx.scale(crestP, crestP);
    drawStar(ctx, 0, 0, 26, rgbCss(baseInvierno.accentStrong), 0.96);
    drawStar(ctx, 0, 0, 12, "#fff9e4", 0.9);
    ctx.restore();
  }
  for (let i = 0; i < crestSparks.length; i++) {
    const sp = crestSparks[i];
    const age = ft - (0.34 + sp.delay);
    if (age <= 0 || age > 0.95) continue;
    const fade = 1 - age / 0.95;
    drawStar(ctx, CX + sp.vx * age, crestY + sp.vy * age, sp.r * fade, sp.gold ? rgbCss(baseInvierno.accentStrong) : "#ffffff", fade * 0.9);
  }

  // Subtítulo superior
  const kickerP = easeOutCubic((ft - 0.45) / 0.48);
  if (kickerP > 0) {
    ctx.save();
    ctx.globalAlpha = cardAlpha * kickerP;
    ctx.fillStyle = rgbCss(baseInvierno.inkMuted);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 20px ${UI_FONT}`;
    setLetterSpacing(ctx, "5px");
    ctx.fillText("PARA TI EN ESTA NAVIDAD", CX, cardY + 236);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  // Título "¡Feliz Navidad!" con velo de escarcha que se disuelve
  const greetY = cardY + 322;
  ctx.save();
  ctx.fillStyle = rgbCss(baseInvierno.ink);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 72px ${DISPLAY_FONT}`;
  ctx.fillText("¡Feliz Navidad!", CX, greetY);
  ctx.restore();

  if (ft < 1.65) {
    const wipeP = easeOutCubic((ft - 0.6) / 0.98);
    const veilAlpha = clamp01(1 - wipeP);
    if (veilAlpha > 0.01) {
      const boxW = 680;
      const boxH = 112;
      const boxX = CX - boxW / 2;
      const boxY = greetY - boxH / 2;
      ctx.save();
      ctx.globalAlpha = cardAlpha * veilAlpha * 0.95;
      drawRoundedRect(ctx, boxX + boxW * wipeP * 0.48, boxY, boxW * (1 - wipeP * 0.48), boxH, 18);
      const fGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
      fGrad.addColorStop(0, rgbCss(baseInvierno.frostTint));
      fGrad.addColorStop(0.55, rgbCss(baseInvierno.frostDeep));
      fGrad.addColorStop(1, rgbCss(baseInvierno.frostTint));
      ctx.fillStyle = fGrad;
      ctx.fill();
      ctx.restore();
    }
  }
  for (let i = 0; i < frostSparks.length; i++) {
    const sp = frostSparks[i];
    const age = ft - (0.65 + sp.delay);
    if (age <= 0 || age > 0.9) continue;
    const fade = 1 - age / 0.9;
    drawStar(ctx, CX + sp.x + sp.vx * age, greetY + sp.y + sp.vy * age, sp.r * fade, sp.gold ? rgbCss(pal.accentStrong) : "#ffffff", fade * 0.92);
  }

  // Divisor dorado expansivo
  const divP = easeOutCubic((ft - 1.02) / 0.5);
  const divY = cardY + 418;
  if (divP > 0) {
    ctx.save();
    ctx.globalAlpha = cardAlpha * divP;
    const half = 185 * divP;
    ctx.strokeStyle = rgbCss(baseInvierno.accentStrong, 0.56);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(CX - half, divY);
    ctx.lineTo(CX - 26, divY);
    ctx.moveTo(CX + 26, divY);
    ctx.lineTo(CX + half, divY);
    ctx.stroke();
    drawStar(ctx, CX, divY, 9 * (0.6 + 0.4 * divP), rgbCss(baseInvierno.accentStrong), 0.96);
    ctx.restore();
  }

  // Mensaje genérico universal
  const msgText = (state.closingText || DEFAULT_CLOSING_MESSAGE).trim() || DEFAULT_CLOSING_MESSAGE;
  const bodyP = easeOutCubic((ft - 1.18) / 0.65);
  if (bodyP > 0) {
    ctx.save();
    ctx.globalAlpha = cardAlpha * bodyP;
    ctx.translate(0, (1 - bodyP) * 18);
    let mSize = 35;
    let mLines = [];
    for (let attempt = 0; attempt < 5; attempt++) {
      ctx.font = `400 ${mSize}px ${DISPLAY_FONT}`;
      mLines = wrapCanvasLines(ctx, msgText, cardW - 156);
      if (mLines.length <= 7) break;
      mSize -= 2;
    }
    const mLH = Math.round(mSize * 1.54);
    const totalMH = mLines.length * mLH;
    const blockStart = divY + 62 + Math.max(0, (360 - totalMH) * 0.35);
    ctx.fillStyle = rgbCss(baseInvierno.ink);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    mLines.forEach((line, idx) => {
      ctx.fillText(line, CX, blockStart + idx * mLH);
    });
    ctx.restore();
  }

  // Firma "CON CARIÑO, / Bryan" con rebote suave y destello dorado diagonal
  const senderLabel = (state.senderText || "Bryan").trim() || "Bryan";
  const sigTopY = cardY + 908;
  const sigLineP = easeOutCubic((ft - 1.6) / 0.5);
  if (sigLineP > 0) {
    ctx.save();
    ctx.globalAlpha = cardAlpha * sigLineP;
    const hw = 186 * sigLineP;
    ctx.strokeStyle = "rgba(180, 152, 92, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CX - hw, sigTopY);
    ctx.lineTo(CX + hw, sigTopY);
    ctx.stroke();

    ctx.fillStyle = rgbCss(baseInvierno.inkMuted);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `600 20px ${UI_FONT}`;
    setLetterSpacing(ctx, "4px");
    ctx.fillText("CON CARIÑO,", CX, sigTopY + 34);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  const sigNameP = clamp01((ft - 1.72) / 0.58);
  if (sigNameP > 0) {
    const sScale = lerp(0.84, 1.0, easeOutBack(sigNameP, 1.35));
    const sigNameY = sigTopY + 114;
    ctx.save();
    ctx.globalAlpha = cardAlpha * sigNameP;
    ctx.translate(CX, sigNameY);
    ctx.scale(sScale, sScale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sFont = senderLabel.length > 18 ? 60 : 80;
    ctx.font = `italic 600 ${sFont}px ${DISPLAY_FONT}`;

    // Brillo dorado animado cruzando la firma cada ~2.4s
    const sweepCycle = ((Math.max(0, ft - 2.15)) % 2.6) / 1.4;
    if (sweepCycle <= 1 && ft > 2.15) {
      const sx = lerp(-280, 280, sweepCycle);
      const tGrad = ctx.createLinearGradient(sx - 80, -35, sx + 80, 35);
      tGrad.addColorStop(0, rgbCss(baseInvierno.ink));
      tGrad.addColorStop(0.5, rgbCss(baseInvierno.accentStrong));
      tGrad.addColorStop(1, rgbCss(baseInvierno.ink));
      ctx.fillStyle = tGrad;
    } else {
      ctx.fillStyle = rgbCss(baseInvierno.ink);
    }
    ctx.fillText(senderLabel, 0, 0);
    ctx.restore();
  }

  // Pie de página y estrellas de esquina centelleantes
  const footP = easeOutCubic((ft - 1.95) / 0.5);
  if (footP > 0) {
    ctx.save();
    ctx.globalAlpha = cardAlpha * footP * 0.72;
    ctx.fillStyle = rgbCss(baseInvierno.inkMuted);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 18px ${UI_FONT}`;
    setLetterSpacing(ctx, "5.5px");
    ctx.fillText(`✦  NAVIDAD ${YEAR}  ✦`, CX, cardY + cardH - 72);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  if (ft > 1.8 && ft <= act3Dur + 0.2) {
    const tw = 0.4 + 0.55 * Math.abs(Math.sin(ft * 2.4));
    drawStar(ctx, cardX + 54, cardY + 54, 6.5, rgbCss(baseInvierno.accentStrong), cardAlpha * tw * 0.78);
    drawStar(ctx, cardX + cardW - 54, cardY + 54, 6.5, rgbCss(baseInvierno.accentStrong), cardAlpha * (1.1 - tw * 0.5) * 0.72);
    drawStar(ctx, cardX + 54, cardY + cardH - 54, 5.5, rgbCss(baseInvierno.accentStrong), cardAlpha * (1.0 - tw * 0.4) * 0.65);
    drawStar(ctx, cardX + cardW - 54, cardY + cardH - 54, 5.5, rgbCss(baseInvierno.accentStrong), cardAlpha * tw * 0.72);
  }

  ctx.restore();
}

/* ==========================================================================
   Renderizado de un fotograma completo + actualización de UI
   ========================================================================== */
function renderFrame(tSecRaw, { skipDomSync = false } = {}) {
  const timing = getTiming();
  const tSec = Math.max(0, Math.min(timing.totalDur, tSecRaw));
  const beat = getBeatState(tSec, timing.bpm);
  const car = getCarouselState(tSec, timing);
  const pal = sampleSkyPalette(tSec, timing, car);

  drawBackdropAndParallax(pal, tSec, car.active ? car.vel : 0, beat);
  drawTopHeader(pal, tSec, timing, car);

  if (tSec < timing.act1Dur + 0.05) {
    drawAct1Envelope(pal, tSec, timing, beat);
  }
  if (tSec >= timing.act1Dur - timing.slideDur * 1.1 && tSec < timing.act2End + 0.05) {
    drawAct2Carousel(tSec, timing, car, beat);
  }
  if (tSec >= timing.act2End - 0.1) {
    drawAct3Finale(pal, tSec, timing, beat);
  }

  if (skipDomSync) return;

  // Atributos de inspección y etiquetas de estado
  let actKey = "envelope";
  let globeAttr = "-1";
  let badgeText = "Acto 1 · Sobre Para Ti";
  if (tSec >= timing.act2End - 0.1) {
    actKey = "finale";
    badgeText = `Acto 3 · Con cariño, ${(state.senderText || "Bryan").trim() || "Bryan"}`;
  } else if (tSec >= timing.act1Dur - 0.05) {
    actKey = "carousel";
    globeAttr = String(car.activeIdx);
    const s = slides[car.activeIdx];
    badgeText = `Bola ${car.activeIdx + 1}/20 · ${s.scene.name}`;
  }

  canvas.dataset.act = actKey;
  canvas.dataset.globeIndex = globeAttr;

  scrubber.max = timing.totalDur.toFixed(2);
  scrubber.value = tSec.toFixed(2);
  timeLabel.textContent = `${formatTime(tSec)} / ${formatTime(timing.totalDur)}`;
  actBadge.textContent = badgeText;

  if (beatDot) {
    const dotScale = state.playing || state.exporting ? (1 + beat.beatHit * 0.65) : 1;
    beatDot.style.transform = `scale(${dotScale.toFixed(2)})`;
    beatDot.style.opacity = state.playing || state.exporting ? (0.45 + beat.beatHit * 0.55).toFixed(2) : "0.4";
  }

  jumpEnvelopeBtn.classList.toggle("is-active", actKey === "envelope");
  jumpCarouselBtn.classList.toggle("is-active", actKey === "carousel");
  jumpFinaleBtn.classList.toggle("is-active", actKey === "finale");
}

function updatePlayButtonUi() {
  playPauseBtn.textContent = state.playing ? "Pausar" : (state.tSec >= getTiming().totalDur - 0.05 ? "Repetir" : "Reproducir");
}

function setControlsLocked(locked) {
  playPauseBtn.disabled = locked || !state.ready;
  replayBtn.disabled = locked || !state.ready;
  prevGlobeBtn.disabled = locked || !state.ready;
  nextGlobeBtn.disabled = locked || !state.ready;
  scrubber.disabled = locked || !state.ready;
  jumpEnvelopeBtn.disabled = locked || !state.ready;
  jumpCarouselBtn.disabled = locked || !state.ready;
  jumpFinaleBtn.disabled = locked || !state.ready;
  exportVideoBtn.disabled = locked || !state.ready;
  cleanModeBtn.disabled = locked || !state.ready;
  paceSelect.disabled = locked;
  if (bpmInput) bpmInput.disabled = locked;
  msgModeSelect.disabled = locked;
  toInput.disabled = locked;
  senderInput.disabled = locked;
  closingInput.disabled = locked;
}

function jumpToTime(sec, keepPlaying = false) {
  const timing = getTiming();
  state.tSec = Math.max(0, Math.min(timing.totalDur, sec));
  state.playing = keepPlaying;
  state.lastRafTs = 0;
  renderFrame(state.tSec);
  updatePlayButtonUi();
}

function jumpToGlobe(index) {
  const timing = getTiming();
  const idx = Math.max(0, Math.min(slides.length - 1, index));
  const target = timing.act1Dur + idx * timing.slotDur + Math.min(0.28, timing.holdDur * 0.25);
  jumpToTime(target, false);
}

function animationLoop(now) {
  if (state.playing && !state.exporting) {
    if (!state.lastRafTs) state.lastRafTs = now;
    const dt = Math.min(0.06, Math.max(0, (now - state.lastRafTs) / 1000));
    state.lastRafTs = now;
    state.tSec += dt;
    const timing = getTiming();
    if (state.tSec >= timing.totalDur) {
      state.tSec = timing.totalDur;
      state.playing = false;
      updatePlayButtonUi();
      showCleanExitBarTemporarily(4500);
    }
    renderFrame(state.tSec);
  }
  requestAnimationFrame(animationLoop);
}

/* ==========================================================================
   Modo pantalla limpia para grabación directa
   ========================================================================== */
function showCleanExitBarTemporarily(ms = 2600) {
  if (!document.body.classList.contains("is-clean-mode")) return;
  cleanExitBar.classList.remove("is-dimmed");
  clearTimeout(state.cleanBarTimer);
  if (state.playing) {
    state.cleanBarTimer = setTimeout(() => {
      cleanExitBar.classList.add("is-dimmed");
    }, ms);
  }
}

function enterCleanMode() {
  document.body.classList.add("is-clean-mode");
  cleanExitBar.hidden = false;
  jumpToTime(0, true);
  showCleanExitBarTemporarily(1800);
}

function exitCleanMode() {
  document.body.classList.remove("is-clean-mode");
  cleanExitBar.hidden = true;
  cleanExitBar.classList.remove("is-dimmed");
  clearTimeout(state.cleanBarTimer);
}

/* ==========================================================================
   Exportación nativa 1080 × 1920 @ 30 fps CFR vía WebCodecs H.264 MP4 Fast-Start
   (con respaldo MediaRecorder sin fragmentación si WebCodecs no está disponible)
   ========================================================================== */
function waitForVideoMetadata(videoEl, timeoutMs = 2500) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      videoEl.removeEventListener("loadedmetadata", finish);
      videoEl.removeEventListener("error", finish);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    videoEl.addEventListener("loadedmetadata", finish);
    videoEl.addEventListener("error", finish);
  });
}

async function finalizeExportedBlob({ blob, mimeType, ext, expectedDurSec, bpm, modeLabel }) {
  if (state.exportUrl) {
    URL.revokeObjectURL(state.exportUrl);
  }
  state.exportBlob = blob;
  state.exportMime = mimeType;
  state.exportExt = ext;
  state.exportUrl = URL.createObjectURL(blob);

  const metaReady = waitForVideoMetadata(exportPreviewVideo, 2500);
  exportPreviewVideo.src = state.exportUrl;
  exportPreviewVideo.load();
  await metaReady;
  exportPreviewVideo.play().catch(() => {});

  const decodedDur = Number.isFinite(exportPreviewVideo.duration) && exportPreviewVideo.duration > 0
    ? exportPreviewVideo.duration
    : expectedDurSec;
  const vw = exportPreviewVideo.videoWidth || W;
  const vh = exportPreviewVideo.videoHeight || H;
  const mb = (blob.size / (1024 * 1024)).toFixed(2);
  const durLabel = `${decodedDur.toFixed(1).replace(/\.0$/, "")} s`;

  exportVideoMeta.textContent = `Video ${vw} × ${vh} · ${durLabel} · ${bpm} BPM · ${ext.toUpperCase()} (${mb} MB) · 30 fps`;
  exportDownloadBtn.textContent = `Descargar video .${ext.toUpperCase()} (1080p)`;

  try {
    const testFile = new File([blob], `historia-navidad-1080p-bryan.${ext}`, { type: mimeType });
    exportShareBtn.hidden = !(navigator.canShare && navigator.canShare({ files: [testFile] }));
  } catch (err) {
    exportShareBtn.hidden = true;
  }

  exportProgressFill.style.width = "100%";
  exportResultBox.hidden = false;
  setExportStatus(`¡Listo! ${modeLabel} ${vw} × ${vh} · ${durLabel} a ${bpm} BPM en ${ext.toUpperCase()}.`);
}

async function exportVideo1080p() {
  if (state.exporting || !state.ready) return;
  const hasWebCodecs = typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";
  const hasRecorder = typeof MediaRecorder !== "undefined";

  if (!hasWebCodecs && !hasRecorder) {
    setExportStatus("Tu navegador no admite grabar video (WebCodecs/MediaRecorder). Usa Chrome, Edge o Safari actualizado.", true);
    return;
  }
  if (!hasWebCodecs && typeof canvas.captureStream !== "function") {
    setExportStatus("Tu navegador no admite captura directa del lienzo. Prueba el modo pantalla limpia.", true);
    return;
  }

  state.playing = false;
  state.exporting = true;
  state.cancelExportRequested = false;
  setControlsLocked(true);
  setExportStatus("");
  exportResultBox.hidden = true;
  exportProgressBox.hidden = false;
  exportProgressFill.style.width = "0%";

  const timing = getTiming();
  const fps = 30;
  const totalFrames = Math.max(1, Math.round(timing.totalDur * fps));
  exportProgressLabel.textContent = `Codificando MP4 1080p… 0% (0 / ${totalFrames} fotogramas)`;

  let encodedResult = null;
  let webCodecsFailedErr = null;

  // Ruta principal: WebCodecs H.264 + Muxer ISO-BMFF MP4 Fast-Start (exactamente 30 fps CFR)
  if (hasWebCodecs) {
    try {
      const encoded = await encodeCanvasToMp4({
        canvas,
        width: W,
        height: H,
        fps,
        totalFrames,
        bitrate: 4_800_000,
        keyFrameInterval: 60,
        renderFrameAt: (tSec, _dt, frameIdx) => {
          state.tSec = tSec;
          renderFrame(tSec, { skipDomSync: frameIdx % 10 !== 0 && frameIdx !== totalFrames - 1 });
        },
        onProgress: ({ pct, frame, totalFrames: tf }) => {
          exportProgressFill.style.width = `${pct}%`;
          exportProgressLabel.textContent = `Codificando MP4 1080p… ${pct}% (${frame} / ${tf} fotogramas)`;
        },
        shouldCancel: () => state.cancelExportRequested
      });

      if (encoded && encoded.cancelled) {
        setExportStatus("Codificación cancelada.");
        state.exporting = false;
        exportProgressBox.hidden = true;
        setControlsLocked(false);
        updatePlayButtonUi();
        return;
      }
      if (encoded) encodedResult = encoded;
    } catch (err) {
      webCodecsFailedErr = err;
    }
  }

  if (encodedResult) {
    await finalizeExportedBlob({
      blob: encodedResult.blob,
      mimeType: encodedResult.mimeType,
      ext: encodedResult.ext,
      expectedDurSec: encodedResult.durationSec,
      bpm: timing.bpm,
      modeLabel: "MP4 Fast-Start"
    });
    state.exporting = false;
    exportProgressBox.hidden = true;
    setControlsLocked(false);
    updatePlayButtonUi();
    return;
  }

  // Ruta de respaldo: MediaRecorder sin timeslice (un solo archivo continuo, sin fragmentos de 3 s)
  if (state.cancelExportRequested) {
    setExportStatus("Codificación cancelada.");
    state.exporting = false;
    exportProgressBox.hidden = true;
    setControlsLocked(false);
    updatePlayButtonUi();
    return;
  }
  if (!hasRecorder || typeof canvas.captureStream !== "function") {
    setExportStatus(
      `No se pudo codificar en MP4 1080p: ${webCodecsFailedErr?.message || "navegador no compatible"}.`,
      true
    );
    state.exporting = false;
    exportProgressBox.hidden = true;
    setControlsLocked(false);
    updatePlayButtonUi();
    return;
  }

  const durationMs = Math.round(timing.totalDur * 1000);
  const mimeType = pickSupportedVideoMime();
  const options = { videoBitsPerSecond: 4_800_000 };
  if (mimeType) options.mimeType = mimeType;

  state.tSec = 0;
  renderFrame(0);
  exportProgressLabel.textContent = "Grabando respaldo 1080p… 0%";

  let stream;
  let recorder;
  try {
    stream = canvas.captureStream(fps);
    try {
      recorder = new MediaRecorder(stream, options);
    } catch (err) {
      recorder = new MediaRecorder(stream);
    }
  } catch (err) {
    state.exporting = false;
    setControlsLocked(false);
    exportProgressBox.hidden = true;
    setExportStatus(`No se pudo iniciar la grabación: ${err.message || err}`, true);
    return;
  }

  const chunks = [];
  const resolvedMime = recorder.mimeType || mimeType || "video/webm";
  const resolvedExt = resolvedMime.includes("mp4") ? "mp4" : "webm";

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let fallbackBlob = null;
  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      stream.getTracks().forEach((tr) => tr.stop());
      resolve();
    };

    recorder.onerror = (ev) => {
      setExportStatus(`Error al grabar el video: ${ev.error?.message || "desconocido"}.`, true);
      finish();
    };

    recorder.onstop = () => {
      if (state.cancelExportRequested) {
        setExportStatus("Grabación cancelada.");
        finish();
        return;
      }
      if (chunks.length === 0) {
        setExportStatus("El video grabado quedó vacío. Intenta nuevamente o usa el modo pantalla limpia.", true);
        finish();
        return;
      }
      fallbackBlob = new Blob(chunks, { type: resolvedMime });
      finish();
    };

    const startTs = performance.now();
    try {
      // Sin timeslice para emitir un único archivo completo y evitar cortes de 3 s
      recorder.start();
    } catch (err) {
      setExportStatus(`No se pudo iniciar MediaRecorder: ${err.message || err}`, true);
      finish();
      return;
    }

    const stepRecord = (now) => {
      if (settled) return;
      if (state.cancelExportRequested) {
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      const elapsedMs = now - startTs;
      const clampedMs = Math.min(durationMs, elapsedMs);
      state.tSec = clampedMs / 1000;
      renderFrame(state.tSec);

      const pct = Math.min(99, Math.round((clampedMs / durationMs) * 100));
      exportProgressFill.style.width = `${pct}%`;
      exportProgressLabel.textContent = `Grabando respaldo 1080p… ${pct}%`;

      if (elapsedMs >= durationMs) {
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      requestAnimationFrame(stepRecord);
    };
    requestAnimationFrame(stepRecord);
  });

  if (fallbackBlob) {
    await finalizeExportedBlob({
      blob: fallbackBlob,
      mimeType: resolvedMime,
      ext: resolvedExt,
      expectedDurSec: timing.totalDur,
      bpm: timing.bpm,
      modeLabel: "Historia"
    });
  }

  state.exporting = false;
  exportProgressBox.hidden = true;
  setControlsLocked(false);
  updatePlayButtonUi();
}

function downloadExportedVideo() {
  if (!state.exportUrl) return;
  const senderSlug = String(state.senderText || "bryan")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "bryan";
  const a = document.createElement("a");
  a.href = state.exportUrl;
  a.download = `historia-navidad-1080p-${senderSlug}.${state.exportExt}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast("Descargando video 1080p…");
}

async function shareExportedVideo() {
  if (!state.exportBlob) return;
  const fileName = `historia-navidad-1080p-bryan.${state.exportExt}`;
  try {
    const file = new File([state.exportBlob], fileName, { type: state.exportMime });
    await navigator.share({
      title: "Historia de Navidad",
      text: "Feliz Navidad — 20 bolas de nieve animadas",
      files: [file]
    });
  } catch (err) {
    if (err && err.name !== "AbortError") {
      downloadExportedVideo();
    }
  }
}

/* ==========================================================================
   Eventos de interfaz e inicialización
   ========================================================================== */
function syncTimingLabel() {
  const timing = getTiming();
  const durStr = timing.totalDur.toFixed(1).replace(/\.0$/, "");
  specDuration.textContent = `${durStr} s`;
  if (specBpm) specBpm.textContent = `${timing.bpm} BPM (4/4)`;
  if (paceSelect) {
    const beatDur = 60 / timing.bpm;
    const fmt = (p) => Math.round((p.act1Beats + slides.length * p.beatsPerGlobe + p.act3Beats) * beatDur);
    const opts = {
      rapido: `Rápido (~${fmt(PACE_PRESETS.rapido)} s · ½ compás/bola)`,
      historia: `Historia (~${fmt(PACE_PRESETS.historia)} s · 1 compás/bola · ${timing.bpm} BPM)`,
      pausado: `Pausado (~${fmt(PACE_PRESETS.pausado)} s · 6 tiempos/bola)`
    };
    Array.from(paceSelect.options).forEach((opt) => {
      if (opts[opt.value]) opt.textContent = opts[opt.value];
    });
  }
  scrubber.max = timing.totalDur.toFixed(2);
  if (state.tSec > timing.totalDur) state.tSec = timing.totalDur;
  if (state.ready) renderFrame(state.tSec);
}

playPauseBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  if (state.tSec >= getTiming().totalDur - 0.05) {
    state.tSec = 0;
  }
  state.playing = !state.playing;
  state.lastRafTs = 0;
  updatePlayButtonUi();
});

canvas.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  if (document.body.classList.contains("is-clean-mode")) {
    showCleanExitBarTemporarily(2600);
    return;
  }
  playPauseBtn.click();
});

replayBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  jumpToTime(0, true);
});

prevGlobeBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  const timing = getTiming();
  const car = getCarouselState(state.tSec, timing);
  if (state.tSec < timing.act1Dur) {
    jumpToGlobe(0);
  } else if (state.tSec >= timing.act2End) {
    jumpToGlobe(slides.length - 1);
  } else {
    jumpToGlobe(Math.max(0, car.activeIdx - 1));
  }
});

nextGlobeBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  const timing = getTiming();
  const car = getCarouselState(state.tSec, timing);
  if (state.tSec < timing.act1Dur) {
    jumpToGlobe(0);
  } else if (car.activeIdx >= slides.length - 1) {
    jumpToTime(timing.act2End + 1.8, false);
  } else {
    jumpToGlobe(car.activeIdx + 1);
  }
});

scrubber.addEventListener("input", () => {
  if (!state.ready || state.exporting) return;
  state.playing = false;
  state.tSec = parseFloat(scrubber.value) || 0;
  state.lastRafTs = 0;
  renderFrame(state.tSec);
  updatePlayButtonUi();
});

jumpEnvelopeBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  jumpToTime(0, false);
});

jumpCarouselBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  jumpToGlobe(0);
});

jumpFinaleBtn.addEventListener("click", () => {
  if (!state.ready || state.exporting) return;
  const timing = getTiming();
  jumpToTime(timing.act2End + Math.min(2.6, timing.act3Dur * 0.52), false);
});

exportVideoBtn.addEventListener("click", exportVideo1080p);
cancelExportBtn.addEventListener("click", () => {
  state.cancelExportRequested = true;
});
exportDownloadBtn.addEventListener("click", downloadExportedVideo);
exportShareBtn.addEventListener("click", shareExportedVideo);

cleanModeBtn.addEventListener("click", enterCleanMode);
cleanReplayBtn.addEventListener("click", () => {
  jumpToTime(0, true);
  showCleanExitBarTemporarily(1800);
});
cleanExitBtn.addEventListener("click", exitCleanMode);

document.addEventListener("pointermove", () => {
  if (document.body.classList.contains("is-clean-mode")) {
    showCleanExitBarTemporarily(2200);
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && document.body.classList.contains("is-clean-mode")) {
    exitCleanMode();
  }
});

paceSelect.addEventListener("change", () => {
  state.paceKey = paceSelect.value in PACE_PRESETS ? paceSelect.value : "historia";
  syncTimingLabel();
});

if (bpmInput) {
  bpmInput.addEventListener("input", () => {
    const val = Number(bpmInput.value);
    if (!Number.isFinite(val) || val < 60 || val > 220) return;
    state.bpm = Math.round(val);
    syncTimingLabel();
  });
  bpmInput.addEventListener("change", () => {
    const val = Math.max(60, Math.min(220, Math.round(Number(bpmInput.value) || DEFAULT_BPM)));
    bpmInput.value = String(val);
    state.bpm = val;
    syncTimingLabel();
  });
}

msgModeSelect.addEventListener("change", () => {
  state.msgMode = msgModeSelect.value === "trabajo" ? "trabajo" : "wishes";
  if (state.ready) renderFrame(state.tSec);
});

toInput.addEventListener("input", () => {
  state.recipientText = toInput.value;
  if (state.ready) renderFrame(state.tSec);
});

senderInput.addEventListener("input", () => {
  state.senderText = senderInput.value;
  if (state.ready) renderFrame(state.tSec);
});

closingInput.addEventListener("input", () => {
  state.closingText = closingInput.value;
  if (state.ready) renderFrame(state.tSec);
});

// Fondo sutil ambiental de la página de estudio (misma estética del sitio)
function initStudioAmbientCanvas() {
  const bg = document.getElementById("ambient-canvas");
  if (!bg) return;
  const bctx = bg.getContext("2d");
  const rng = mulberry32(hashString("story-page-bg"));
  let flakes = [];
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    bg.width = Math.floor(window.innerWidth * dpr);
    bg.height = Math.floor(window.innerHeight * dpr);
    bg.style.width = `${window.innerWidth}px`;
    bg.style.height = `${window.innerHeight}px`;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: 42 }, () => ({
      x: rng() * window.innerWidth,
      y: rng() * window.innerHeight,
      r: 0.9 + rng() * 2.1,
      vy: 12 + rng() * 22,
      alpha: 0.16 + rng() * 0.34,
      phase: rng() * Math.PI * 2
    }));
  };
  resize();
  window.addEventListener("resize", resize);
  const draw = (now) => {
    const t = now / 1000;
    if (!document.body.classList.contains("is-clean-mode")) {
      bctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const y = (f.y + f.vy * t) % (window.innerHeight + 16) - 8;
        const x = f.x + Math.sin(t * 0.8 + f.phase) * 16;
        bctx.beginPath();
        bctx.arc(x, y, f.r, 0, Math.PI * 2);
        bctx.fillStyle = i % 6 === 0 ? "#e2c16b" : "#ffffff";
        bctx.globalAlpha = f.alpha;
        bctx.fill();
      }
      bctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

async function boot() {
  initStudioAmbientCanvas();
  syncTimingLabel();
  // Pintar primer frame del sobre de inmediato mientras cargan las 20 escenas
  renderFrame(0.32);

  await loadAllGlobeAssets(slides, (done, total) => {
    reelLoadingText.textContent = `${done} / ${total} escenas listas`;
    reelLoadingFill.style.width = `${Math.round((done / total) * 100)}%`;
  });

  state.ready = true;
  reelLoading.classList.add("is-done");
  setControlsLocked(false);

  // Muestra inicial atractiva en el sobre "Para Ti" y arranca la reproducción
  state.tSec = 0;
  renderFrame(0);
  state.playing = true;
  state.lastRafTs = 0;
  updatePlayButtonUi();
  requestAnimationFrame(animationLoop);
}

boot();
