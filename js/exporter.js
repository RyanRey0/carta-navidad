/* ==========================================================================
   Exportador vertical 9:16:
   - Imagen PNG de alta resolución (1080 × 1920)
   - Video animado de 8 segundos (720 × 1280 @ 30 fps) vía WebCodecs H.264
     MP4 Fast-Start (con respaldo MediaRecorder sin fragmentación), iniciando
     con la apertura del sobre lacrado y continuando con las capas animadas.
   ========================================================================== */

import { SNOW_STYLES, WISHES, hashString, mulberry32 } from "./catalog.js";
import {
  splitGlobeSvgLayers,
  getGlobeMotionSpeed,
  computeGlobeActorTransform,
  drawGlobeSceneFx
} from "./globe-anim.js";
import { encodeCanvasToMp4 } from "./mp4-muxer.js?v=20261226b";

const DISPLAY_FONT = '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
const UI_FONT = '"Avenir Next", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawStar(ctx, x, y, r, color, alpha) {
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

export function wrapCanvasLines(ctx, text, maxWidth) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        let chunk = "";
        for (let c = 0; c < word.length; c++) {
          const nextChunk = chunk + word[c];
          if (chunk && ctx.measureText(nextChunk).width > maxWidth) {
            lines.push(chunk);
            chunk = word[c];
          } else {
            chunk = nextChunk;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function loadInlineSvgImage(svgMarkup, sizePx) {
  return new Promise((resolve, reject) => {
    const sized = String(svgMarkup || "")
      .trim()
      .replace(/width="100%"/, `width="${sizePx}"`)
      .replace(/height="100%"/, `height="${sizePx}"`);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

export function getBaseCanvasPalette(baseId) {
  if (baseId === "laton") {
    return {
      collar: ["hsl(38, 42%, 52%)", "hsl(44, 68%, 78%)", "hsl(38, 44%, 46%)"],
      base: ["hsl(36, 40%, 26%)", "hsl(42, 54%, 56%)", "hsl(38, 36%, 30%)"],
      plateText: "hsl(28, 38%, 13%)",
      plateLine: "hsla(28, 38%, 14%, 0.36)"
    };
  }
  if (baseId === "porcelana") {
    return {
      collar: ["hsl(40, 48%, 54%)", "hsl(43, 66%, 72%)", "hsl(39, 44%, 48%)"],
      base: ["hsl(38, 20%, 78%)", "hsl(40, 38%, 95%)", "hsl(38, 22%, 82%)"],
      plateText: "hsl(210, 28%, 22%)",
      plateLine: "hsla(40, 48%, 48%, 0.5)"
    };
  }
  if (baseId === "pizarra") {
    return {
      collar: ["hsl(208, 18%, 56%)", "hsl(210, 28%, 82%)", "hsl(208, 18%, 50%)"],
      base: ["hsl(214, 30%, 11%)", "hsl(212, 22%, 26%)", "hsl(214, 26%, 14%)"],
      plateText: "hsla(44, 54%, 84%, 0.96)",
      plateLine: "hsla(208, 30%, 74%, 0.38)"
    };
  }
  return {
    collar: ["hsl(38, 42%, 44%)", "hsl(42, 68%, 62%)", "hsl(38, 46%, 38%)"],
    base: ["hsl(24, 34%, 14%)", "hsl(28, 32%, 26%)", "hsl(24, 34%, 14%)"],
    plateText: "hsla(42, 72%, 78%, 0.95)",
    plateLine: "hsla(42, 60%, 66%, 0.35)"
  };
}

function readThemePalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    bgDeep: styles.getPropertyValue("--bg-deep").trim() || "#0d1a24",
    bgMid: styles.getPropertyValue("--bg-mid").trim() || "#19303f",
    bgGlow: styles.getPropertyValue("--bg-glow").trim() || "rgba(224,187,102,0.16)",
    accent: styles.getPropertyValue("--accent").trim() || "#e0bb66",
    accentStrong: styles.getPropertyValue("--accent-strong").trim() || "#d3a13b",
    accentLine: styles.getPropertyValue("--accent-line").trim() || "rgba(218,180,90,0.45)",
    paper: styles.getPropertyValue("--paper").trim() || "#f6f0e6",
    paperEdge: styles.getPropertyValue("--paper-edge").trim() || "#dfd2c0",
    ink: styles.getPropertyValue("--ink").trim() || "#1c2a36",
    inkMuted: styles.getPropertyValue("--ink-muted").trim() || "#556470",
    globeSkyTop: styles.getPropertyValue("--globe-sky-top").trim() || "#102334",
    globeSkyBottom: styles.getPropertyValue("--globe-sky-bottom").trim() || "#284c66",
    frostTint: styles.getPropertyValue("--frost-tint").trim() || "#e7f1f8",
    frostDeep: styles.getPropertyValue("--frost-deep").trim() || "#bfd3e2",
    seal: styles.getPropertyValue("--seal").trim() || "#9a1d2e",
    sealHighlight: styles.getPropertyValue("--seal-highlight").trim() || "#c7384d",
    sealDark: styles.getPropertyValue("--seal-dark").trim() || "#5f101b",
    envBody: styles.getPropertyValue("--env-body").trim() || "#efe8dc",
    envFlap: styles.getPropertyValue("--env-flap").trim() || "#e6ddcf",
    envFold: styles.getPropertyValue("--env-fold").trim() || "#ddd2c1",
    envInner: styles.getPropertyValue("--env-inner").trim() || "#1c3244",
    envText: styles.getPropertyValue("--env-text").trim() || "#20323f"
  };
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("No se pudo exportar la imagen PNG."));
      }, "image/png");
    } else {
      try {
        const dataUrl = canvas.toDataURL("image/png");
        const parts = dataUrl.split(",");
        const binary = atob(parts[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        resolve(new Blob([bytes], { type: "image/png" }));
      } catch (err) {
        reject(err);
      }
    }
  });
}

function setLetterSpacing(ctx, value) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = value;
}

function getSceneCaption(globe) {
  if (!globe) return "";
  if (globe.location && globe.location.toLowerCase() !== globe.name.toLowerCase()) {
    return `${globe.name} · ${globe.location}`;
  }
  return globe.name || "";
}

function computeStoryLayout({ ctx, W, H, activeConfig, presentation, lastRevealedWish, seasonalRibbonText }) {
  const s = W / 1080;
  const year = new Date().getFullYear();
  const cardX = 78 * s;
  const cardY = 144 * s;
  const cardW = W - 156 * s;
  const cardH = 1626 * s;
  const gcx = W / 2;
  const gcy = 472 * s;
  const gr = 226 * s;
  const collarY = gcy + gr - 27 * s;
  const collarH = 26 * s;
  const baseY = collarY + collarH - 2 * s;
  const baseH = 76 * s;

  const sceneCaption = getSceneCaption(presentation.globe).toUpperCase();
  const captionY = baseY + baseH + 34 * s;

  const wishToShow = lastRevealedWish || WISHES[presentation.wishOrder[0]];
  let cursorY = captionY + 46 * s;
  ctx.font = `italic ${30 * s}px ${DISPLAY_FONT}`;
  const wishLines = wrapCanvasLines(ctx, `“${wishToShow}”`, cardW - 150 * s).slice(0, 3);
  const wishStartY = cursorY;
  const wishLH = 40 * s;
  cursorY += wishLines.length * wishLH + 34 * s;

  const greetStartY = cursorY;
  let greetSize = presentation.greeting.length > 26 ? 54 * s : 64 * s;
  ctx.font = `600 ${greetSize}px ${DISPLAY_FONT}`;
  let greetLines = wrapCanvasLines(ctx, presentation.greeting, cardW - 120 * s);
  if (greetLines.length > 2) {
    greetSize = 48 * s;
    ctx.font = `600 ${greetSize}px ${DISPLAY_FONT}`;
    greetLines = wrapCanvasLines(ctx, presentation.greeting, cardW - 120 * s);
  }
  const greetLH = Math.round(greetSize * 1.18);
  cursorY += greetLines.length * greetLH;

  const dividerY = cursorY + 20 * s;
  cursorY = dividerY + 42 * s;

  const bottomLimit = cardY + cardH - 112 * s;
  const availH = Math.max(200 * s, bottomLimit - cursorY);
  let bodyFontSize = 35 * s;
  let noteFontSize = 30 * s;
  let bodyLines = [];
  let noteLines = [];
  let estHeight = 0;

  for (let attempt = 0; attempt < 6; attempt++) {
    ctx.font = `400 ${bodyFontSize}px ${DISPLAY_FONT}`;
    bodyLines = wrapCanvasLines(ctx, presentation.message, cardW - 146 * s);
    ctx.font = `italic ${noteFontSize}px ${DISPLAY_FONT}`;
    noteLines = activeConfig.customNote
      ? wrapCanvasLines(ctx, activeConfig.customNote, cardW - 210 * s)
      : [];
    const bodyH = bodyLines.length * Math.round(bodyFontSize * 1.54);
    const noteH = noteLines.length > 0 ? noteLines.length * Math.round(noteFontSize * 1.46) + 74 * s : 0;
    const sigH = activeConfig.sender ? 128 * s : 0;
    estHeight = bodyH + noteH + sigH;
    if (estHeight <= availH) break;
    bodyFontSize = Math.max(23 * s, bodyFontSize - 3 * s);
    noteFontSize = Math.max(21 * s, noteFontSize - 2 * s);
  }

  let bodyStartY = cursorY;
  if (estHeight < availH - 56 * s) {
    bodyStartY += Math.min(44 * s, Math.round((availH - estHeight) * 0.28));
  }

  const bodyLH = Math.round(bodyFontSize * 1.54);
  const afterBodyY = bodyStartY + bodyLines.length * bodyLH;
  const noteLH = Math.round(noteFontSize * 1.46);
  const noteTopY = afterBodyY + 26 * s;
  const noteBoxH = noteLines.length > 0 ? noteLines.length * noteLH + 36 * s : 0;
  const afterNoteY = noteLines.length > 0 ? noteTopY + noteBoxH : afterBodyY;
  const sigTopY = Math.min(cardY + cardH - 186 * s, afterNoteY + 42 * s);

  return {
    s,
    year,
    W,
    H,
    cardX,
    cardY,
    cardW,
    cardH,
    gcx,
    gcy,
    gr,
    collarY,
    collarH,
    baseY,
    baseH,
    ribbonText: String(seasonalRibbonText || "FELIZ NAVIDAD").toUpperCase(),
    sceneCaption,
    captionY,
    wishLines,
    wishStartY,
    wishLH,
    greetSize,
    greetLines,
    greetStartY,
    greetLH,
    dividerY,
    bodyFontSize,
    bodyLines,
    bodyStartY,
    bodyLH,
    noteFontSize,
    noteLines,
    noteTopY,
    noteBoxH,
    noteLH,
    sigTopY,
    sender: activeConfig.sender || ""
  };
}

function drawNightBackdrop(ctx, pal, layout) {
  const { s, W, H, cardY, cardH, year, ribbonText } = layout;

  const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  bgGrad.addColorStop(0, pal.bgDeep);
  bgGrad.addColorStop(0.55, pal.bgMid);
  bgGrad.addColorStop(1, pal.bgDeep);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const glowGrad = ctx.createRadialGradient(W / 2, 180 * s, 40 * s, W / 2, 260 * s, 760 * s);
  glowGrad.addColorStop(0, pal.bgGlow);
  glowGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, W, H);

  // Top ribbon
  ctx.save();
  ctx.fillStyle = pal.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${22 * s}px ${UI_FONT}`;
  setLetterSpacing(ctx, `${4 * s}px`);
  ctx.fillText(ribbonText, W / 2, 88 * s);
  setLetterSpacing(ctx, "0px");
  ctx.restore();

  // Outer footer
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.86;
  ctx.font = `500 ${20 * s}px ${UI_FONT}`;
  setLetterSpacing(ctx, `${3 * s}px`);
  ctx.fillText(`FELICES FIESTAS · ${year}`, W / 2, cardY + cardH + 46 * s);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

function drawStationeryCardPaper(ctx, pal, layout, snowRng) {
  const { s, W, cardX, cardY, cardW, cardH, year } = layout;

  // Stationery Card
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
  ctx.shadowBlur = 58 * s;
  ctx.shadowOffsetY = 26 * s;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44 * s);
  const paperGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  paperGrad.addColorStop(0, pal.paper);
  paperGrad.addColorStop(1, pal.paperEdge);
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.restore();

  // Cotton grain specks
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44 * s);
  ctx.clip();
  for (let i = 0; i < 360; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.025)";
    ctx.fillRect(cardX + snowRng() * cardW, cardY + snowRng() * cardH, 2.4 * s, 2.4 * s);
  }
  ctx.restore();

  // Borders
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44 * s);
  ctx.strokeStyle = "rgba(205, 172, 102, 0.48)";
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  drawRoundedRect(ctx, cardX + 24 * s, cardY + 24 * s, cardW - 48 * s, cardH - 48 * s, 30 * s);
  ctx.strokeStyle = pal.accentLine;
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  // Internal card footer mark
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = pal.inkMuted;
  ctx.globalAlpha = 0.72;
  ctx.font = `500 ${18 * s}px ${UI_FONT}`;
  setLetterSpacing(ctx, `${5 * s}px`);
  ctx.fillText(`✦  NAVIDAD ${year}  ✦`, W / 2, cardY + cardH - 68 * s);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

function drawStaticBackdropAndCard(ctx, pal, layout, snowRng) {
  drawNightBackdrop(ctx, pal, layout);
  drawStationeryCardPaper(ctx, pal, layout, snowRng);
}

function drawEnvelopeOpening(ctx, pal, layout, { activeConfig, presentation, envelopeKickerText, tSec, sealSparks }) {
  const { s, W, H, gcx, year } = layout;
  const envW = 780 * s;
  const envH = 496 * s;
  const envX = (W - envW) / 2;
  const baseEnvY = H * 0.5 - envH * 0.48;

  const enterP = easeOutCubic(tSec / 0.45);
  const exitP = easeOutCubic((tSec - 1.6) / 0.75);
  const envAlpha = Math.max(0, Math.min(1, enterP * (1 - exitP)));
  if (envAlpha <= 0.01) return;

  const offsetY = (1 - enterP) * 28 * s + exitP * 130 * s;
  const envY = baseEnvY + offsetY;
  const flapP = easeOutCubic((tSec - 0.78) / 0.68);
  const peekP = easeOutCubic((tSec - 1.02) / 0.68);
  const sealBreakP = Math.max(0, Math.min(1, (tSec - 0.52) / 0.38));

  ctx.save();
  ctx.globalAlpha = envAlpha;

  // Kicker above envelope (fades cleanly as the flap opens upward)
  const kicker = String(envelopeKickerText || `Correspondencia · Navidad ${year}`).toUpperCase();
  const kickerAlpha = envAlpha * Math.max(0, 1 - flapP * 1.45);
  if (kickerAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = kickerAlpha;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `600 ${21 * s}px ${UI_FONT}`;
    setLetterSpacing(ctx, `${4 * s}px`);
    ctx.fillText(kicker, gcx, envY - 46 * s);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  // Back shadow & envelope body
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.46)";
  ctx.shadowBlur = 46 * s;
  ctx.shadowOffsetY = 24 * s;
  drawRoundedRect(ctx, envX, envY, envW, envH, 24 * s);
  ctx.fillStyle = pal.envBody;
  ctx.fill();
  ctx.restore();

  // Inner dark velvet lining
  ctx.save();
  drawRoundedRect(ctx, envX + 8 * s, envY + 8 * s, envW - 16 * s, envH - 16 * s, 18 * s);
  ctx.fillStyle = pal.envInner;
  ctx.fill();
  ctx.restore();

  // Flipped open top flap lining drawn behind the peeking letter
  const flapTipY = envY + envH * 0.54 - flapP * (envH * 0.98);
  if (flapP >= 0.5) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envX + 12 * s, envY + 12 * s);
    ctx.lineTo(envX + envW - 12 * s, envY + 12 * s);
    ctx.lineTo(gcx, flapTipY);
    ctx.closePath();
    ctx.fillStyle = pal.envInner;
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 188, 118, 0.36)";
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.restore();
  }

  // Rising cotton peek sheet with greeting
  if (peekP > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(envX - 20 * s, envY - 260 * s, envW + 40 * s, envH * 0.72 + 260 * s);
    ctx.clip();

    const sheetW = envW * 0.84;
    const sheetH = envH * 0.76;
    const sheetX = gcx - sheetW / 2;
    const sheetY = envY + envH * 0.24 - peekP * 205 * s;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 22 * s;
    ctx.shadowOffsetY = 8 * s;
    drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 16 * s);
    ctx.fillStyle = pal.paper;
    ctx.fill();
    ctx.restore();

    drawRoundedRect(ctx, sheetX + 14 * s, sheetY + 14 * s, sheetW - 28 * s, sheetH - 28 * s, 10 * s);
    ctx.strokeStyle = pal.accentLine;
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const greetText = presentation.greeting || "¡Hola, Feliz Navidad!";
    let gSize = greetText.length > 26 ? 34 * s : 40 * s;
    ctx.font = `600 ${gSize}px ${DISPLAY_FONT}`;
    const gLines = wrapCanvasLines(ctx, greetText, sheetW - 76 * s).slice(0, 2);
    gLines.forEach((line, i) => {
      ctx.fillText(line, gcx, sheetY + 76 * s + i * (gSize * 1.22));
    });
    const ruleY = sheetY + 76 * s + gLines.length * (gSize * 1.22) + 6 * s;
    ctx.strokeStyle = pal.accentStrong;
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(gcx - 56 * s, ruleY);
    ctx.lineTo(gcx + 56 * s, ruleY);
    ctx.stroke();

    ctx.restore();
  }

  // Front pocket folds (clipped cleanly to envelope rounded rect)
  ctx.save();
  drawRoundedRect(ctx, envX, envY, envW, envH, 24 * s);
  ctx.clip();

  // Side left fold
  ctx.beginPath();
  ctx.moveTo(envX, envY);
  ctx.lineTo(gcx, envY + envH * 0.56);
  ctx.lineTo(envX, envY + envH);
  ctx.closePath();
  ctx.fillStyle = pal.envFold;
  ctx.fill();

  // Side right fold
  ctx.beginPath();
  ctx.moveTo(envX + envW, envY);
  ctx.lineTo(gcx, envY + envH * 0.56);
  ctx.lineTo(envX + envW, envY + envH);
  ctx.closePath();
  ctx.fillStyle = pal.envFold;
  ctx.fill();

  // Bottom triangular fold
  ctx.beginPath();
  ctx.moveTo(envX, envY + envH);
  ctx.lineTo(gcx, envY + envH * 0.44);
  ctx.lineTo(envX + envW, envY + envH);
  ctx.closePath();
  ctx.fillStyle = pal.envBody;
  ctx.fill();
  ctx.strokeStyle = "rgba(180, 152, 92, 0.34)";
  ctx.lineWidth = 2 * s;
  ctx.stroke();

  // Inner dashed frame accent
  drawRoundedRect(ctx, envX + 18 * s, envY + 18 * s, envW - 36 * s, envH - 36 * s, 16 * s);
  ctx.strokeStyle = pal.accentLine;
  ctx.lineWidth = 1.4 * s;
  ctx.globalAlpha = envAlpha * 0.55;
  ctx.stroke();
  ctx.globalAlpha = envAlpha;

  ctx.restore();

  // Postage stamp (top-right, fades out as the envelope opens like CSS .env-stamp)
  const stampAlpha = tSec <= 0.65 ? envAlpha : envAlpha * Math.max(0, 1 - (tSec - 0.65) / 0.25);
  if (stampAlpha > 0.01) {
    const stW = 94 * s;
    const stH = 108 * s;
    const stX = envX + envW - stW - 32 * s;
    const stY = envY + 30 * s;
    ctx.save();
    ctx.globalAlpha = stampAlpha;
    drawRoundedRect(ctx, stX, stY, stW, stH, 6 * s);
    ctx.fillStyle = "hsl(38, 42%, 95%)";
    ctx.fill();
    ctx.setLineDash([5 * s, 4 * s]);
    ctx.strokeStyle = "hsl(352, 52%, 38%)";
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "hsl(352, 46%, 36%)";
    ctx.lineWidth = 1.3 * s;
    ctx.strokeRect(stX + 9 * s, stY + 9 * s, stW - 18 * s, stH - 18 * s);
    drawStar(ctx, stX + stW / 2, stY + 38 * s, 8 * s, "hsl(40, 62%, 52%)", 0.96);
    ctx.fillStyle = "hsl(352, 52%, 34%)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${17 * s}px ${DISPLAY_FONT}`;
    ctx.fillText("25 DIC", stX + stW / 2, stY + 72 * s);
    ctx.font = `500 ${11 * s}px ${UI_FONT}`;
    ctx.fillText("POSTAL", stX + stW / 2, stY + 90 * s);
    ctx.restore();
  }

  // Recipient label ("PARA / Nombre") on bottom fold
  const recipientText = activeConfig.recipient || "Ti";
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = pal.inkMuted;
  ctx.font = `600 ${18 * s}px ${UI_FONT}`;
  setLetterSpacing(ctx, `${4 * s}px`);
  ctx.fillText("PARA", gcx, envY + envH * 0.72);
  setLetterSpacing(ctx, "0px");
  ctx.fillStyle = pal.envText;
  const rFont = recipientText.length > 18 ? 38 * s : 46 * s;
  ctx.font = `600 ${rFont}px ${DISPLAY_FONT}`;
  ctx.fillText(recipientText, gcx, envY + envH * 0.83);
  ctx.restore();

  // Front top triangular flap before halfway flip
  if (flapP < 0.5) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envX + 4 * s, envY + 4 * s);
    ctx.lineTo(envX + envW - 4 * s, envY + 4 * s);
    ctx.lineTo(gcx, flapTipY);
    ctx.closePath();
    ctx.fillStyle = pal.envFlap;
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 152, 92, 0.36)";
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.restore();
  }

  // Glossy 3D wax seal breaking at t = 0.52..0.90s
  const sealCx = gcx;
  const sealCy = envY + envH * 0.53;
  if (sealBreakP < 1) {
    const pulseScale = tSec < 0.52
      ? 1 + Math.sin(tSec * 7.5) * 0.035
      : 1 + sealBreakP * 0.34;
    const sealAlpha = tSec < 0.52 ? 1 : Math.max(0, 1 - sealBreakP);
    const sealR = 54 * s * pulseScale;

    ctx.save();
    ctx.globalAlpha = envAlpha * sealAlpha;
    ctx.shadowColor = "rgba(0,0,0,0.34)";
    ctx.shadowBlur = 18 * s;
    ctx.shadowOffsetY = 8 * s;
    const sGrad = ctx.createRadialGradient(sealCx - sealR * 0.3, sealCy - sealR * 0.32, 4 * s, sealCx, sealCy, sealR);
    sGrad.addColorStop(0, pal.sealHighlight);
    sGrad.addColorStop(0.62, pal.seal);
    sGrad.addColorStop(1, pal.sealDark);
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.arc(sealCx, sealCy, sealR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = envAlpha * sealAlpha;
    ctx.strokeStyle = "rgba(255, 232, 188, 0.42)";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(sealCx, sealCy, sealR * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, sealCx, sealCy, sealR * 0.23, "hsla(44, 88%, 88%, 0.96)", 1);
    ctx.restore();
  }

  // Radial wax-seal sparkle burst
  for (let i = 0; i < sealSparks.length; i++) {
    const sp = sealSparks[i];
    const age = tSec - sp.delay;
    if (age <= 0 || age > 0.9) continue;
    const fade = 1 - age / 0.9;
    const sx = sealCx + sp.vx * age;
    const sy = sealCy + sp.vy * age + 42 * s * age * age;
    drawStar(ctx, sx, sy, sp.r * fade, sp.gold ? pal.accent : "#fff6de", fade * envAlpha);
  }

  ctx.restore();
}

function drawGlobePedestal(ctx, layout, presentation) {
  const { s, gcx, collarY, collarH, baseY, baseH } = layout;
  const bpal = getBaseCanvasPalette(presentation.base.id);

  const collarW = 310 * s;
  const collarGrad = ctx.createLinearGradient(gcx - collarW / 2, 0, gcx + collarW / 2, 0);
  collarGrad.addColorStop(0, bpal.collar[0]);
  collarGrad.addColorStop(0.5, bpal.collar[1]);
  collarGrad.addColorStop(1, bpal.collar[2]);
  drawRoundedRect(ctx, gcx - collarW / 2, collarY, collarW, collarH, 11 * s);
  ctx.fillStyle = collarGrad;
  ctx.fill();

  const baseTopW = 312 * s;
  const baseBotW = 362 * s;
  const baseGrad = ctx.createLinearGradient(gcx - baseBotW / 2, 0, gcx + baseBotW / 2, 0);
  baseGrad.addColorStop(0, bpal.base[0]);
  baseGrad.addColorStop(0.46, bpal.base[1]);
  baseGrad.addColorStop(1, bpal.base[2]);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 22 * s;
  ctx.shadowOffsetY = 12 * s;
  ctx.beginPath();
  ctx.moveTo(gcx - baseTopW / 2, baseY);
  ctx.lineTo(gcx + baseTopW / 2, baseY);
  ctx.lineTo(gcx + baseBotW / 2, baseY + baseH);
  ctx.lineTo(gcx - baseBotW / 2, baseY + baseH);
  ctx.closePath();
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.restore();

  const plateText = (presentation.plateText || `Navidad ${layout.year}`).toUpperCase();
  ctx.save();
  ctx.font = `600 ${18 * s}px ${DISPLAY_FONT}`;
  const plateW = Math.min(280 * s, ctx.measureText(plateText).width + 44 * s);
  ctx.strokeStyle = bpal.plateLine;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(gcx - plateW / 2, baseY + 19 * s);
  ctx.lineTo(gcx + plateW / 2, baseY + 19 * s);
  ctx.moveTo(gcx - plateW / 2, baseY + baseH - 19 * s);
  ctx.lineTo(gcx + plateW / 2, baseY + baseH - 19 * s);
  ctx.stroke();
  ctx.fillStyle = bpal.plateText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  setLetterSpacing(ctx, `${2 * s}px`);
  ctx.fillText(plateText, gcx, baseY + baseH / 2 + 1 * s);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

function drawGlobeParticlesSnapshot(ctx, layout, presentation, snowRng) {
  const { s, gcx, gcy, gr } = layout;
  const snowStyle = presentation.snowStyle || SNOW_STYLES[0];
  const auroraPalette = ["#eef8ff", "#b8eee6", "#f2df9c", "#d0e8f8"];
  const goldColor = presentation.theme.sparkColors[0] || "#f2d38a";
  const pCount = Math.min(115, Math.round(snowStyle.count * 0.72));

  for (let i = 0; i < pCount; i++) {
    const a = snowRng() * Math.PI * 2;
    const d = Math.sqrt(snowRng()) * (gr * 0.88);
    const px = gcx + Math.cos(a) * d;
    const py = gcy + Math.sin(a) * d * 0.92;
    if (snowStyle.id === "estrellas" && i % 3 === 0) {
      drawStar(ctx, px, py, (3.6 + snowRng() * 2.5) * s, i % 7 === 0 ? goldColor : "#ffffff", 0.72 + snowRng() * 0.25);
    } else if (snowStyle.id === "esponjosa") {
      const sr = (4.2 + snowRng() * 5.2) * s;
      ctx.beginPath();
      ctx.arc(px, py, sr, 0, Math.PI * 2);
      ctx.fillStyle = i % 10 === 0 ? goldColor : "#ffffff";
      ctx.globalAlpha = 0.28 + snowRng() * 0.28;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, sr * 0.52, 0, Math.PI * 2);
      ctx.globalAlpha = 0.72;
      ctx.fill();
    } else if (snowStyle.id === "aurora") {
      ctx.beginPath();
      ctx.arc(px, py, (2.2 + snowRng() * 3.4) * s, 0, Math.PI * 2);
      ctx.fillStyle = auroraPalette[i % auroraPalette.length];
      ctx.globalAlpha = 0.5 + snowRng() * 0.45;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(px, py, (2.2 + snowRng() * 3.8) * s, 0, Math.PI * 2);
      ctx.fillStyle = i % 9 === 0 ? goldColor : "#ffffff";
      ctx.globalAlpha = 0.52 + snowRng() * 0.42;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function easeOutCubic(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export async function renderStoryPngBlob({ activeConfig, presentation, lastRevealedWish, seasonalRibbonText }) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const pal = readThemePalette();
  const snowRng = mulberry32(hashString(`story-bg|${activeConfig.recipient}|${activeConfig.seed}|${presentation.globe.id}`));
  const layout = computeStoryLayout({ ctx, W, H, activeConfig, presentation, lastRevealedWish, seasonalRibbonText });
  const { s, gcx, gcy, gr, cardW, cardX } = layout;

  drawStaticBackdropAndCard(ctx, pal, layout, snowRng);

  // Outer ambient snowflakes
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc(snowRng() * W, snowRng() * H, 1.5 + snowRng() * 4.2, 0, Math.PI * 2);
    ctx.fillStyle = i % 8 === 0 ? pal.accent : "#ffffff";
    ctx.globalAlpha = 0.16 + snowRng() * 0.42;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Globe dome backdrop
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 32 * s;
  ctx.shadowOffsetY = 18 * s;
  ctx.beginPath();
  ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
  const skyGrad = ctx.createRadialGradient(gcx, gcy - gr * 0.45, 24 * s, gcx, gcy, gr);
  skyGrad.addColorStop(0, pal.globeSkyBottom);
  skyGrad.addColorStop(1, pal.globeSkyTop);
  ctx.fillStyle = skyGrad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(gcx, gcy, gr - 2 * s, 0, Math.PI * 2);
  ctx.clip();
  try {
    const svgImg = await loadInlineSvgImage(presentation.globe.sceneSvg, Math.round(gr * 2));
    ctx.drawImage(svgImg, gcx - gr, gcy - gr, gr * 2, gr * 2);
  } catch (err) {
    // Mantener cielo si falla SVG
  }
  drawGlobeParticlesSnapshot(ctx, layout, presentation, snowRng);

  const specGrad = ctx.createRadialGradient(gcx - gr * 0.34, gcy - gr * 0.5, 8 * s, gcx - gr * 0.34, gcy - gr * 0.5, gr * 0.78);
  specGrad.addColorStop(0, "rgba(255,255,255,0.34)");
  specGrad.addColorStop(0.45, "rgba(255,255,255,0.08)");
  specGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = specGrad;
  ctx.fillRect(gcx - gr, gcy - gr, gr * 2, gr * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(232, 214, 172, 0.58)";
  ctx.lineWidth = 3 * s;
  ctx.stroke();

  drawGlobePedestal(ctx, layout, presentation);

  // Scene location caption
  if (layout.sceneCaption) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = pal.accentStrong;
    ctx.font = `600 ${17 * s}px ${UI_FONT}`;
    setLetterSpacing(ctx, `${2.6 * s}px`);
    ctx.fillText(layout.sceneCaption, gcx, layout.captionY);
    setLetterSpacing(ctx, "0px");
    ctx.restore();
  }

  // Wish
  ctx.fillStyle = pal.inkMuted;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.font = `italic ${30 * s}px ${DISPLAY_FONT}`;
  layout.wishLines.forEach((line, idx) => {
    ctx.fillText(line, gcx, layout.wishStartY + idx * layout.wishLH);
  });

  // Greeting
  ctx.fillStyle = pal.ink;
  ctx.font = `600 ${layout.greetSize}px ${DISPLAY_FONT}`;
  layout.greetLines.forEach((line, idx) => {
    ctx.fillText(line, gcx, layout.greetStartY + idx * layout.greetLH);
  });

  // Divider
  ctx.strokeStyle = pal.accentLine;
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(gcx - 140 * s, layout.dividerY);
  ctx.lineTo(gcx - 24 * s, layout.dividerY);
  ctx.moveTo(gcx + 24 * s, layout.dividerY);
  ctx.lineTo(gcx + 140 * s, layout.dividerY);
  ctx.stroke();
  drawStar(ctx, gcx, layout.dividerY, 8 * s, pal.accentStrong, 0.92);

  // Body
  ctx.fillStyle = pal.ink;
  ctx.font = `400 ${layout.bodyFontSize}px ${DISPLAY_FONT}`;
  layout.bodyLines.forEach((line, idx) => {
    ctx.fillText(line, gcx, layout.bodyStartY + idx * layout.bodyLH);
  });

  // Custom note
  if (layout.noteLines.length > 0) {
    const boxW = cardW - 160 * s;
    const boxX = gcx - boxW / 2;
    drawRoundedRect(ctx, boxX, layout.noteTopY, boxW, layout.noteBoxH, 16 * s);
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.fill();
    ctx.fillStyle = pal.accentStrong;
    ctx.fillRect(boxX, layout.noteTopY, 6 * s, layout.noteBoxH);

    ctx.fillStyle = pal.ink;
    ctx.textAlign = "left";
    ctx.font = `italic ${layout.noteFontSize}px ${DISPLAY_FONT}`;
    layout.noteLines.forEach((line, idx) => {
      ctx.fillText(line, boxX + 26 * s, layout.noteTopY + 18 * s + idx * layout.noteLH);
    });
    ctx.textAlign = "center";
  }

  // Signature
  if (layout.sender) {
    ctx.strokeStyle = "rgba(180, 152, 92, 0.34)";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(gcx - 160 * s, layout.sigTopY);
    ctx.lineTo(gcx + 160 * s, layout.sigTopY);
    ctx.stroke();

    ctx.fillStyle = pal.inkMuted;
    ctx.font = `500 ${18 * s}px ${UI_FONT}`;
    setLetterSpacing(ctx, `${3 * s}px`);
    ctx.fillText("CON CARIÑO,", gcx, layout.sigTopY + 26 * s);
    setLetterSpacing(ctx, "0px");

    ctx.fillStyle = pal.ink;
    ctx.font = `italic ${44 * s}px ${DISPLAY_FONT}`;
    ctx.fillText(layout.sender, gcx, layout.sigTopY + 60 * s);
  }

  // Ensure cardX is referenced cleanly for symmetry
  void cardX;
  return canvasToPngBlob(canvas);
}

export function pickSupportedVideoMime() {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const candidates = [
    "video/mp4;codecs=avc1.640028",
    "video/mp4;codecs=avc1.4D4028",
    "video/mp4;codecs=avc1.420028",
    "video/mp4;codecs=avc1.64002A",
    "video/mp4;codecs=avc1",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch (err) {}
  }
  return "";
}

export async function renderStoryVideoBlob({
  activeConfig,
  presentation,
  lastRevealedWish,
  seasonalRibbonText,
  envelopeKickerText = "",
  durationMs = 8000,
  onProgress
}) {
  const hasWebCodecs = typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined";
  const hasRecorder = typeof MediaRecorder !== "undefined";
  if (!hasWebCodecs && !hasRecorder) {
    throw new Error("Tu navegador no admite grabar video (WebCodecs/MediaRecorder). Prueba en Chrome, Safari o Edge actualizado.");
  }

  const W = 720;
  const H = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  if (!hasWebCodecs && typeof canvas.captureStream !== "function") {
    throw new Error("Tu navegador no admite captura de video desde lienzo.");
  }

  const ctx = canvas.getContext("2d");
  const pal = readThemePalette();
  const baseRng = mulberry32(hashString(`video-base|${activeConfig.recipient}|${activeConfig.seed}|${presentation.globe.id}`));
  const layout = computeStoryLayout({ ctx, W, H, activeConfig, presentation, lastRevealedWish, seasonalRibbonText });
  const { s, gcx, gcy, gr, cardW } = layout;

  // Split offscreen cached layers: night backdrop vs cotton card paper
  const nightBgCanvas = document.createElement("canvas");
  nightBgCanvas.width = W;
  nightBgCanvas.height = H;
  drawNightBackdrop(nightBgCanvas.getContext("2d"), pal, layout);

  const cardPaperCanvas = document.createElement("canvas");
  cardPaperCanvas.width = W;
  cardPaperCanvas.height = H;
  drawStationeryCardPaper(cardPaperCanvas.getContext("2d"), pal, layout, baseRng);

  // Split globe SVG into bg / actor / fg layers once for animated video playback
  const targetSvgPx = Math.round(gr * 2);
  const split = splitGlobeSvgLayers(presentation.globe.sceneSvg);
  const loadOptSvg = async (markup) => {
    if (!markup) return null;
    try { return await loadInlineSvgImage(markup, targetSvgPx); } catch (err) { return null; }
  };
  let bgImg = await loadOptSvg(split.bgSvg);
  let actorImg = await loadOptSvg(split.actorSvg);
  let fgImg = await loadOptSvg(split.fgSvg);
  if (!bgImg && !actorImg && !fgImg) {
    bgImg = await loadOptSvg(presentation.globe.sceneSvg);
  }
  const skyGrad = ctx.createRadialGradient(gcx, gcy - gr * 0.45, 16 * s, gcx, gcy, gr);
  skyGrad.addColorStop(0, pal.globeSkyBottom);
  skyGrad.addColorStop(1, pal.globeSkyTop);
  const viewScale = (gr * 2) / 220;
  let videoMotionPhase = 0;

  // Ambient snowflakes state
  const ambientFlakes = Array.from({ length: 78 }, (_, i) => ({
    x: baseRng() * W,
    y: baseRng() * H,
    r: (1.6 + baseRng() * 3.4) * s,
    vy: (48 + baseRng() * 88) * s,
    vx: (baseRng() - 0.5) * 26 * s,
    phase: baseRng() * Math.PI * 2,
    drift: 1.1 + baseRng() * 1.4,
    alpha: 0.22 + baseRng() * 0.52,
    gold: i % 8 === 0
  }));

  // Globe swirling snow particles state
  const snowStyle = presentation.snowStyle || SNOW_STYLES[0];
  const auroraPalette = ["#eef8ff", "#b8eee6", "#f2df9c", "#d0e8f8"];
  const goldColor = presentation.theme.sparkColors[0] || "#f2d38a";
  const globeParticles = Array.from({ length: Math.min(125, Math.round(snowStyle.count * 0.76)) }, (_, i) => {
    const angle = baseRng() * Math.PI * 2;
    const dist = Math.sqrt(baseRng()) * (gr * 0.88);
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.92,
      vx: (baseRng() - 0.5) * 90 * s,
      vy: (-40 - baseRng() * 85) * s,
      r: (snowStyle.id === "esponjosa" ? 3.2 + baseRng() * 3.8 : 1.9 + baseRng() * 2.5) * s,
      alpha: 0.52 + baseRng() * 0.44,
      phase: baseRng() * Math.PI * 2,
      isStar: snowStyle.id === "estrellas" && i % 3 === 0,
      isSoft: snowStyle.id === "esponjosa",
      color: snowStyle.id === "aurora"
        ? auroraPalette[i % auroraPalette.length]
        : (i % 8 === 0 ? goldColor : "#ffffff")
    };
  });

  // Wax-seal radial sparkle burst when seal breaks (0.52s..1.42s)
  const sealSparks = Array.from({ length: 26 }, () => {
    const ang = baseRng() * Math.PI * 2;
    const speed = (95 + baseRng() * 195) * s;
    return {
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 35 * s,
      r: (3.0 + baseRng() * 4.4) * s,
      delay: 0.52 + baseRng() * 0.14,
      gold: baseRng() > 0.35
    };
  });

  // Frost shimmer sparks when greeting reveals (2.75s..4.40s)
  const frostSparks = Array.from({ length: 34 }, () => ({
    x: gcx + (baseRng() - 0.5) * (cardW - 140 * s),
    y: layout.greetStartY + baseRng() * (layout.greetLH * layout.greetLines.length),
    r: (2.2 + baseRng() * 3.6) * s,
    vx: (baseRng() - 0.5) * 70 * s,
    vy: (-25 - baseRng() * 55) * s,
    delay: 2.75 + baseRng() * 0.7,
    gold: baseRng() > 0.55
  }));

  const drawFrame = (tSec, dt) => {
      // 1. Night backdrop (always visible across all acts)
      ctx.drawImage(nightBgCanvas, 0, 0);

      // 2. Ambient falling snow behind envelope & card
      for (let i = 0; i < ambientFlakes.length; i++) {
        const f = ambientFlakes[i];
        const fy = (f.y + f.vy * tSec) % (H + 24 * s) - 12 * s;
        const fx = (f.x + f.vx * tSec + Math.sin(tSec * f.drift + f.phase) * 20 * s + W) % W;
        ctx.beginPath();
        ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold ? pal.accent : "#ffffff";
        ctx.globalAlpha = f.alpha * (0.72 + 0.28 * Math.sin(tSec * 2.5 + f.phase));
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Act 1: Wax-sealed envelope opening (0.00s .. 2.38s)
      if (tSec < 2.38) {
        drawEnvelopeOpening(ctx, pal, layout, {
          activeConfig,
          presentation,
          envelopeKickerText,
          tSec,
          sealSparks
        });
      }

      // Acts 2 & 3: Stationery card entrance, animated globe, frost melt & text reveal (1.62s .. 8.00s)
      if (tSec >= 1.62) {
        const cardEnter = easeOutCubic((tSec - 1.62) / 0.76);
        const cardScale = 0.86 + 0.14 * cardEnter;

        ctx.save();
        ctx.globalAlpha = cardEnter;
        ctx.translate(gcx, H / 2);
        ctx.scale(cardScale, cardScale);
        ctx.translate(-gcx, -H / 2 + (1 - cardEnter) * 70 * s);

        ctx.drawImage(cardPaperCanvas, 0, 0);

        // 3. Globe wobble (2.32s .. 3.75s)
        let wobbleRad = 0;
        let turbulence = 0.22;
        if (tSec >= 2.32 && tSec <= 3.75) {
          const wt = tSec - 2.32;
          wobbleRad = Math.sin(wt * 26) * Math.exp(-wt * 2.7) * 0.088;
          turbulence = 0.25 + Math.exp(-wt * 1.45) * 1.25;
        }

        ctx.save();
        ctx.translate(gcx, layout.baseY + layout.baseH * 0.65);
        ctx.rotate(wobbleRad);
        ctx.translate(-gcx, -(layout.baseY + layout.baseH * 0.65));

        // Globe drop shadow + sky gradient
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.28)";
        ctx.shadowBlur = 24 * s;
        ctx.shadowOffsetY = 12 * s;
        ctx.beginPath();
        ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
        ctx.fillStyle = skyGrad;
        ctx.fill();
        ctx.restore();

        // Update & draw animated globe layers + FX + swirling snow inside dome
        const videoMagic = tSec < 2.25 ? 0.12 : Math.min(1, 0.18 + (tSec - 2.25) / 0.55);
        videoMotionPhase += dt * getGlobeMotionSpeed(presentation.globe.id, videoMagic);
        const actorTf = computeGlobeActorTransform(presentation.globe.id, {
          tSec,
          motionPhase: videoMotionPhase,
          magicLevel: videoMagic
        });
        const imgOriginX = gcx - gr;
        const imgOriginY = gcy - gr;
        const imgSize = gr * 2;

        ctx.save();
        ctx.beginPath();
        ctx.arc(gcx, gcy, gr - 2 * s, 0, Math.PI * 2);
        ctx.clip();

        if (bgImg) {
          ctx.drawImage(bgImg, imgOriginX, imgOriginY, imgSize, imgSize);
        }
        if (actorImg) {
          ctx.save();
          ctx.globalAlpha = cardEnter * Math.max(0, Math.min(1, actorTf.opacity));
          ctx.translate(imgOriginX, imgOriginY);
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
          ctx.drawImage(actorImg, 0, 0, 220, 220);
          ctx.restore();
        }
        if (fgImg) {
          ctx.drawImage(fgImg, imgOriginX, imgOriginY, imgSize, imgSize);
        }

        if (cardEnter > 0.14) {
          ctx.save();
          drawGlobeSceneFx(ctx, presentation.globe.id, {
            tSec,
            motionPhase: videoMotionPhase,
            magicLevel: videoMagic,
            actorTx: actorTf.tx,
            actorTy: actorTf.ty,
            originX: imgOriginX,
            originY: imgOriginY,
            scale: viewScale,
            goldColor
          });
          ctx.restore();
        }

        const swMax = gr - 5 * s;
        for (let i = 0; i < globeParticles.length; i++) {
          const p = globeParticles[i];
          if (turbulence > 0.35) {
            const swirl = turbulence * 125 * s;
            p.vx += (-p.y / gr) * swirl * dt;
            p.vy += (p.x / gr) * swirl * 0.65 * dt - 32 * turbulence * s * dt;
          }
          p.vx += Math.sin(tSec * 2.2 + p.phase) * 24 * s * dt;
          p.vy += (snowStyle.gravity + p.r * 5) * s * dt;
          const drag = Math.pow(0.975, dt * 60);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const dist = Math.hypot(p.x, p.y);
          if (dist > swMax) {
            const nx = p.x / dist;
            const ny = p.y / dist;
            p.x = nx * swMax;
            p.y = ny * swMax;
            const dot = p.vx * nx + p.vy * ny;
            p.vx -= 1.3 * dot * nx;
            p.vy -= 1.3 * dot * ny;
          }

          const px = gcx + p.x;
          const py = gcy + p.y;
          const twinkle = snowStyle.id === "aurora"
            ? 0.55 + 0.45 * Math.sin(tSec * 4 + p.phase)
            : 1;
          if (p.isStar) {
            drawStar(ctx, px, py, p.r, p.color, cardEnter * p.alpha * twinkle);
          } else if (p.isSoft) {
            ctx.beginPath();
            ctx.arc(px, py, p.r * 1.15, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = cardEnter * p.alpha * 0.42;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(px, py, p.r * 0.56, 0, Math.PI * 2);
            ctx.globalAlpha = cardEnter * p.alpha;
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = cardEnter * p.alpha * twinkle;
            ctx.fill();
          }
        }
        ctx.globalAlpha = cardEnter;

        // Specular glass sheen + gentle sweep
        const sheenShift = Math.sin(tSec * 1.4) * gr * 0.14;
        const specGrad = ctx.createRadialGradient(
          gcx - gr * 0.34 + sheenShift,
          gcy - gr * 0.5,
          8 * s,
          gcx - gr * 0.34 + sheenShift,
          gcy - gr * 0.5,
          gr * 0.8
        );
        specGrad.addColorStop(0, "rgba(255,255,255,0.36)");
        specGrad.addColorStop(0.45, "rgba(255,255,255,0.08)");
        specGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = specGrad;
        ctx.fillRect(gcx - gr, gcy - gr, gr * 2, gr * 2);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(232, 214, 172, 0.6)";
        ctx.lineWidth = 2.8 * s;
        ctx.stroke();

        drawGlobePedestal(ctx, layout, presentation);
        ctx.restore();

        // 4. Scene caption
        const capA = easeOutCubic((tSec - 2.3) / 0.55);
        if (layout.sceneCaption && capA > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * capA;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = pal.accentStrong;
          ctx.font = `600 ${17 * s}px ${UI_FONT}`;
          setLetterSpacing(ctx, `${2.6 * s}px`);
          ctx.fillText(layout.sceneCaption, gcx, layout.captionY);
          setLetterSpacing(ctx, "0px");
          ctx.restore();
        }

        // 5. Greeting reveal with dissolving frost veil (2.70s .. 3.85s)
        ctx.save();
        ctx.fillStyle = pal.ink;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.font = `600 ${layout.greetSize}px ${DISPLAY_FONT}`;
        layout.greetLines.forEach((line, idx) => {
          ctx.fillText(line, gcx, layout.greetStartY + idx * layout.greetLH);
        });
        ctx.restore();

        if (tSec < 3.85) {
          const wipeP = easeOutCubic((tSec - 2.7) / 1.05);
          const veilAlpha = Math.max(0, 1 - wipeP);
          if (veilAlpha > 0.01) {
            const boxW = cardW - 110 * s;
            const boxH = layout.greetLines.length * layout.greetLH + 28 * s;
            const boxX = gcx - boxW / 2;
            const boxY = layout.greetStartY - 14 * s;
            ctx.save();
            ctx.globalAlpha = cardEnter * veilAlpha * 0.94;
            drawRoundedRect(ctx, boxX + boxW * wipeP * 0.45, boxY, boxW * (1 - wipeP * 0.45), boxH, 16 * s);
            const fGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
            fGrad.addColorStop(0, pal.frostTint);
            fGrad.addColorStop(0.55, pal.frostDeep);
            fGrad.addColorStop(1, pal.frostTint);
            ctx.fillStyle = fGrad;
            ctx.fill();
            ctx.restore();
          }
        }

        // Crystalline sparks during frost melt
        for (let i = 0; i < frostSparks.length; i++) {
          const sp = frostSparks[i];
          const age = tSec - sp.delay;
          if (age <= 0 || age > 0.95) continue;
          const fade = 1 - age / 0.95;
          drawStar(ctx, sp.x + sp.vx * age, sp.y + sp.vy * age, sp.r * fade, sp.gold ? pal.accent : "#ffffff", cardEnter * fade * 0.95);
        }

        // 6. Staggered wish + divider + message + note + signature (~3.4s reading hold after 4.65s)
        const wishP = easeOutCubic((tSec - 3.15) / 0.6);
        if (wishP > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * wishP;
          ctx.translate(0, (1 - wishP) * 14 * s);
          ctx.fillStyle = pal.inkMuted;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.font = `italic ${30 * s}px ${DISPLAY_FONT}`;
          layout.wishLines.forEach((line, idx) => {
            ctx.fillText(line, gcx, layout.wishStartY + idx * layout.wishLH);
          });
          ctx.restore();
        }

        const divP = easeOutCubic((tSec - 3.4) / 0.5);
        if (divP > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * divP;
          const half = 140 * s * divP;
          ctx.strokeStyle = pal.accentLine;
          ctx.lineWidth = 2 * s;
          ctx.beginPath();
          ctx.moveTo(gcx - half, layout.dividerY);
          ctx.lineTo(gcx - 24 * s, layout.dividerY);
          ctx.moveTo(gcx + 24 * s, layout.dividerY);
          ctx.lineTo(gcx + half, layout.dividerY);
          ctx.stroke();
          drawStar(ctx, gcx, layout.dividerY, 8 * s * (0.6 + 0.4 * divP), pal.accentStrong, cardEnter * 0.92);
          ctx.restore();
        }

        const bodyP = easeOutCubic((tSec - 3.6) / 0.65);
        if (bodyP > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * bodyP;
          ctx.translate(0, (1 - bodyP) * 16 * s);
          ctx.fillStyle = pal.ink;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.font = `400 ${layout.bodyFontSize}px ${DISPLAY_FONT}`;
          layout.bodyLines.forEach((line, idx) => {
            ctx.fillText(line, gcx, layout.bodyStartY + idx * layout.bodyLH);
          });
          ctx.restore();
        }

        const noteP = easeOutCubic((tSec - 3.85) / 0.6);
        if (layout.noteLines.length > 0 && noteP > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * noteP;
          ctx.translate(0, (1 - noteP) * 14 * s);
          const boxW = cardW - 160 * s;
          const boxX = gcx - boxW / 2;
          drawRoundedRect(ctx, boxX, layout.noteTopY, boxW, layout.noteBoxH, 16 * s);
          ctx.fillStyle = "rgba(255,255,255,0.48)";
          ctx.fill();
          ctx.fillStyle = pal.accentStrong;
          ctx.fillRect(boxX, layout.noteTopY, 6 * s, layout.noteBoxH);

          ctx.fillStyle = pal.ink;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.font = `italic ${layout.noteFontSize}px ${DISPLAY_FONT}`;
          layout.noteLines.forEach((line, idx) => {
            ctx.fillText(line, boxX + 26 * s, layout.noteTopY + 18 * s + idx * layout.noteLH);
          });
          ctx.restore();
        }

        const sigP = easeOutCubic((tSec - 4.05) / 0.6);
        if (layout.sender && sigP > 0) {
          ctx.save();
          ctx.globalAlpha = cardEnter * sigP;
          ctx.translate(0, (1 - sigP) * 12 * s);
          ctx.strokeStyle = "rgba(180, 152, 92, 0.34)";
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.moveTo(gcx - 160 * s, layout.sigTopY);
          ctx.lineTo(gcx + 160 * s, layout.sigTopY);
          ctx.stroke();

          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillStyle = pal.inkMuted;
          ctx.font = `500 ${18 * s}px ${UI_FONT}`;
          setLetterSpacing(ctx, `${3 * s}px`);
          ctx.fillText("CON CARIÑO,", gcx, layout.sigTopY + 26 * s);
          setLetterSpacing(ctx, "0px");

          ctx.fillStyle = pal.ink;
          ctx.font = `italic ${44 * s}px ${DISPLAY_FONT}`;
          ctx.fillText(layout.sender, gcx, layout.sigTopY + 60 * s);
          ctx.restore();
        }

        // Gentle decorative corner star twinkle after reveal
        if (tSec > 4.45) {
          const tw = 0.35 + 0.55 * Math.abs(Math.sin(tSec * 2.2));
          drawStar(ctx, layout.cardX + 46 * s, layout.cardY + 46 * s, 5.5 * s, pal.accentStrong, tw * 0.7);
          drawStar(ctx, layout.cardX + layout.cardW - 46 * s, layout.cardY + 46 * s, 5.5 * s, pal.accentStrong, (1 - tw * 0.5) * 0.7);
        }

        ctx.restore();
      }
  };

  // Primary path: deterministic Fast-Start H.264 MP4 via WebCodecs (exact 30 fps CFR)
  if (hasWebCodecs) {
    try {
      const fps = 30;
      const totalFrames = Math.max(1, Math.round((durationMs / 1000) * fps));
      const encoded = await encodeCanvasToMp4({
        canvas,
        width: W,
        height: H,
        fps,
        totalFrames,
        bitrate: 3_200_000,
        keyFrameInterval: 60,
        renderFrameAt: (tSec, dt) => drawFrame(tSec, dt),
        onProgress: ({ pct }) => {
          if (typeof onProgress === "function") onProgress(pct);
        }
      });
      if (encoded && !encoded.cancelled) {
        if (typeof onProgress === "function") onProgress(100);
        return {
          blob: encoded.blob,
          mimeType: encoded.mimeType,
          ext: encoded.ext,
          durationSec: Math.round(encoded.durationSec)
        };
      }
    } catch (err) {
      if (!hasRecorder || typeof canvas.captureStream !== "function") {
        throw err;
      }
    }
  }

  // Fallback: non-fragmented MediaRecorder (no timeslice -> single complete container)
  if (!hasRecorder || typeof canvas.captureStream !== "function") {
    throw new Error("Tu navegador no admite grabar video (WebCodecs/MediaRecorder). Prueba en Chrome, Safari o Edge actualizado.");
  }

  const mimeType = pickSupportedVideoMime();
  const options = { videoBitsPerSecond: 3_200_000 };
  if (mimeType) options.mimeType = mimeType;

  const stream = canvas.captureStream(30);
  let recorder;
  try {
    recorder = new MediaRecorder(stream, options);
  } catch (err) {
    recorder = new MediaRecorder(stream);
  }

  const chunks = [];
  const resolvedMime = recorder.mimeType || mimeType || "video/webm";
  const resolvedExt = resolvedMime.includes("mp4") ? "mp4" : "webm";

  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      stream.getTracks().forEach((tr) => tr.stop());
      reject(err);
    };

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onerror = (ev) => fail(ev.error || new Error("Error al grabar el video animado."));
    recorder.onstop = () => {
      if (settled) return;
      settled = true;
      stream.getTracks().forEach((tr) => tr.stop());
      if (chunks.length === 0) {
        reject(new Error("El video grabado quedó vacío. Intenta nuevamente."));
        return;
      }
      const blob = new Blob(chunks, { type: resolvedMime });
      if (typeof onProgress === "function") onProgress(100);
      resolve({
        blob,
        mimeType: resolvedMime,
        ext: resolvedExt,
        durationSec: Math.round(durationMs / 1000)
      });
    };

    videoMotionPhase = 0;
    drawFrame(0, 0.033);
    if (typeof onProgress === "function") onProgress(2);

    const startTime = performance.now();
    let lastTime = startTime;
    try {
      // Without timeslice, MediaRecorder emits one complete non-fragmented file
      recorder.start();
    } catch (err) {
      fail(err);
      return;
    }

    const tick = (now) => {
      if (settled) return;
      const elapsedMs = now - startTime;
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      const clampedMs = Math.min(durationMs, elapsedMs);
      drawFrame(clampedMs / 1000, dt);

      if (typeof onProgress === "function") {
        onProgress(Math.min(99, Math.round((clampedMs / durationMs) * 100)));
      }

      if (elapsedMs >= durationMs) {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
