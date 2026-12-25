/* ==========================================================================
   Motor compartido de animación para las 16 bolas de nieve (vista en vivo y
   video vertical 9:16). Divide cada SVG en capas bg / actor / fg, calcula
   transformaciones suaves aceleradas al agitar y dibuja FX en Canvas.
   ========================================================================== */

const DEFAULT_TRANSFORM = Object.freeze({
  tx: 0,
  ty: 0,
  rotateDeg: 0,
  pivotX: 110,
  pivotY: 110,
  scaleX: 1,
  scaleY: 1,
  opacity: 1
});

function wrapCentered(offset, minVal, maxVal) {
  const span = maxVal - minVal;
  if (span <= 0) return 0;
  return ((((offset - minVal) % span) + span) % span) + minVal;
}

function drawMiniStar(ctx, x, y, r, color, alpha) {
  if (alpha <= 0.01 || r <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
    ctx.lineTo(x + Math.cos(a + Math.PI / 4) * r * 0.52, y + Math.sin(a + Math.PI / 4) * r * 0.52);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Divide un SVG inline (220×220) en tres capas SVG independientes usando el
 * hijo directo <g data-anim-role="actor">, clonando <defs> en cada capa para
 * conservar todos los gradientes url(#...) y el orden Z exacto.
 */
export function splitGlobeSvgLayers(svgMarkup) {
  const raw = String(svgMarkup || "").trim();
  if (!raw || typeof DOMParser === "undefined" || typeof XMLSerializer === "undefined") {
    return { bgSvg: raw, actorSvg: null, fgSvg: null };
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "image/svg+xml");
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
      return { bgSvg: raw, actorSvg: null, fgSvg: null };
    }

    const children = Array.from(svg.childNodes).filter((n) => n.nodeType === 1);
    const actorIdx = children.findIndex(
      (el) => el.getAttribute && el.getAttribute("data-anim-role") === "actor"
    );
    if (actorIdx === -1) {
      return { bgSvg: raw, actorSvg: null, fgSvg: null };
    }

    const defsNodes = children.filter((el) => el.nodeName.toLowerCase() === "defs");
    const serializer = new XMLSerializer();

    const buildLayerSvg = (nodes) => {
      if (nodes.length === 0) return null;
      const cloneSvg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      Array.from(svg.attributes).forEach((attr) => {
        cloneSvg.setAttribute(attr.name, attr.value);
      });
      defsNodes.forEach((d) => cloneSvg.appendChild(d.cloneNode(true)));
      nodes.forEach((n) => cloneSvg.appendChild(n.cloneNode(true)));
      return serializer.serializeToString(cloneSvg);
    };

    const bgNodes = children.slice(0, actorIdx).filter((el) => el.nodeName.toLowerCase() !== "defs");
    const actorNodes = [children[actorIdx]];
    const fgNodes = children.slice(actorIdx + 1).filter((el) => el.nodeName.toLowerCase() !== "defs");

    return {
      bgSvg: buildLayerSvg(bgNodes),
      actorSvg: buildLayerSvg(actorNodes),
      fgSvg: buildLayerSvg(fgNodes)
    };
  } catch (err) {
    return { bgSvg: raw, actorSvg: null, fgSvg: null };
  }
}

/**
 * Velocidad continua (unidades/s) integrada en motionPhase para que los actores
 * móviles aceleren suavemente al agitar sin retroceder jamás.
 */
export function getGlobeMotionSpeed(sceneId, magicLevel = 0) {
  const m = Math.max(0, Math.min(1, magicLevel));
  switch (sceneId) {
    case "tren":
      return m > 0.05 ? 10 + m * 54 : 0;
    case "londres-bigben":
      return m > 0.05 ? 8 + m * 44 : 0;
    case "trineo":
      return m > 0.05 ? 12 + m * 58 : 0;
    case "arequipa-colca":
      return m > 0.05 ? 10 + m * 46 : 0;
    case "faro":
      return 0.55 + m * 1.45;
    case "aurora-aldea":
      return 0.65 + m * 1.35;
    case "muneco":
      return 0.7 + m * 1.8;
    default:
      return 0.6 + m * 1.4;
  }
}

/**
 * Transformación pura y determinista del actor en coordenadas viewBox 220×220.
 */
export function computeGlobeActorTransform(sceneId, { tSec = 0, motionPhase = 0, magicLevel = 0 } = {}) {
  const m = Math.max(0, Math.min(1, magicLevel));
  const tf = { ...DEFAULT_TRANSFORM };

  switch (sceneId) {
    case "tren":
      tf.tx = wrapCentered(motionPhase, -185, 175);
      tf.ty = m > 0.05
        ? -Math.abs(Math.sin(tSec * (6 + m * 7))) * (1.2 + m * 1.6)
        : Math.sin(tSec * 3.5) * 0.35;
      break;
    case "londres-bigben":
      tf.tx = wrapCentered(motionPhase, -120, 165);
      tf.ty = m > 0.05 ? -Math.abs(Math.sin(tSec * 9)) * (0.8 + m * 0.9) : 0;
      break;
    case "trineo":
      tf.tx = wrapCentered(motionPhase, -165, 175);
      tf.ty = Math.sin(tSec * (2.2 + m * 1.8)) * (2.6 + m * 4.5) - m * 4;
      tf.rotateDeg = Math.cos(tSec * (2.2 + m * 1.8)) * (1.8 + m * 3.2);
      tf.pivotX = 106;
      tf.pivotY = 74;
      break;
    case "muneco":
      tf.rotateDeg = Math.sin(tSec * (2.2 + m * 3.6)) * (2.2 + m * 5.2);
      tf.ty = m > 0.1 ? -Math.abs(Math.sin(tSec * (3.2 + m * 3.2))) * (m * 6.5) : 0;
      tf.pivotX = 110;
      tf.pivotY = 164;
      break;
    case "faro":
      tf.rotateDeg = Math.sin(motionPhase * 1.8) * (7 + m * 11);
      tf.scaleX = 0.88 + 0.2 * Math.abs(Math.cos(motionPhase * 1.8));
      tf.opacity = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(motionPhase * 3.2));
      tf.pivotX = 94;
      tf.pivotY = 88;
      break;
    case "aurora-aldea":
      tf.tx = Math.sin(motionPhase * 1.1) * (6 + m * 11);
      tf.ty = Math.cos(motionPhase * 0.9) * (2.5 + m * 4.5);
      tf.scaleY = 1 + Math.sin(motionPhase * 1.5) * (0.08 + m * 0.14);
      tf.opacity = 0.78 + 0.22 * Math.sin(motionPhase * 1.9);
      tf.pivotX = 110;
      tf.pivotY = 74;
      break;
    case "machu-picchu":
      tf.tx = Math.sin(motionPhase * 0.9) * (8 + m * 14);
      tf.ty = Math.cos(motionPhase * 0.7) * 2.5;
      tf.opacity = 0.68 + 0.28 * (0.5 + 0.5 * Math.sin(motionPhase * 1.4));
      break;
    case "cusco":
      tf.scaleX = 1 + Math.sin(tSec * (2.6 + m * 2.4)) * (0.015 + m * 0.025);
      tf.scaleY = tf.scaleX;
      tf.pivotX = 110;
      tf.pivotY = 150;
      break;
    case "lima-barranco":
      tf.opacity = 0.82 + 0.18 * Math.sin(tSec * (2.8 + m * 2.6));
      break;
    case "paris-eiffel":
      tf.opacity = 0.65 + 0.35 * Math.abs(Math.sin(tSec * (2.5 + m * 4.5)));
      break;
    case "roma-coliseo":
      tf.opacity = 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(tSec * (2.4 + m * 3)));
      break;
    case "japon-fuji":
      tf.scaleX = 1 + Math.sin(tSec * (1.8 + m * 2.2)) * (0.04 + m * 0.07);
      tf.scaleY = tf.scaleX;
      tf.opacity = 0.82 + 0.18 * Math.sin(tSec * 2.2);
      tf.pivotX = 84;
      tf.pivotY = 64;
      break;
    case "ny-navidad":
      tf.opacity = 0.76 + 0.24 * Math.abs(Math.sin(tSec * (2.6 + m * 3.4)));
      break;
    case "cabana":
      tf.tx = Math.sin(tSec * (2 + m * 2)) * 2.5;
      tf.ty = -Math.abs(Math.sin(tSec * 1.8)) * (2 + m * 3);
      tf.opacity = 0.5 + 0.35 * Math.sin(tSec * 2.4);
      break;
    case "arbol":
      tf.scaleX = 1 + Math.sin(tSec * (2.4 + m * 2.5)) * (0.014 + m * 0.024);
      tf.scaleY = tf.scaleX;
      tf.pivotX = 110;
      tf.pivotY = 105;
      break;
    case "farol-bosque":
      tf.scaleX = 1 + Math.sin(tSec * (2.2 + m * 2.8)) * (0.06 + m * 0.14);
      tf.scaleY = tf.scaleX;
      tf.opacity = 0.78 + 0.22 * Math.sin(tSec * 2.6);
      tf.pivotX = 110;
      tf.pivotY = 126;
      break;
    case "arequipa-misti":
      tf.scaleX = 1 + Math.sin(tSec * (2.5 + m * 2.5)) * (0.015 + m * 0.025);
      tf.scaleY = tf.scaleX;
      tf.opacity = 0.85 + 0.15 * Math.sin(tSec * (2.8 + m * 2.4));
      tf.pivotX = 110;
      tf.pivotY = 152;
      break;
    case "arequipa-yanahuara":
      tf.rotateDeg = Math.sin(tSec * (2.1 + m * 2.4)) * (2.2 + m * 4.2);
      tf.opacity = 0.84 + 0.16 * Math.sin(tSec * (2.5 + m * 2.2));
      tf.pivotX = 110;
      tf.pivotY = 92;
      break;
    case "arequipa-catalina":
      tf.opacity = 0.8 + 0.2 * Math.sin(tSec * (2.6 + m * 2.8));
      break;
    case "arequipa-colca":
      tf.tx = wrapCentered(motionPhase, -165, 165);
      tf.ty = Math.sin(tSec * (2.0 + m * 1.8)) * (3 + m * 5) - m * 3;
      tf.rotateDeg = Math.cos(tSec * (2.0 + m * 1.8)) * (3 + m * 4.5);
      tf.pivotX = 110;
      tf.pivotY = 66;
      break;
    default:
      break;
  }

  return tf;
}

/**
 * Aplica la transformación al elemento <g data-anim-role="actor"> del SVG en vivo
 * usando atributos SVG nativos para máxima compatibilidad entre navegadores.
 */
export function applySvgActorTransform(svgRoot, tf) {
  if (!svgRoot || !tf) return;
  const actor = svgRoot.querySelector('[data-anim-role="actor"]');
  if (!actor) return;

  const parts = [];
  if (Math.abs(tf.tx) > 0.001 || Math.abs(tf.ty) > 0.001) {
    parts.push(`translate(${tf.tx.toFixed(2)} ${tf.ty.toFixed(2)})`);
  }
  const hasRot = Math.abs(tf.rotateDeg) > 0.001;
  const hasScale = Math.abs(tf.scaleX - 1) > 0.001 || Math.abs(tf.scaleY - 1) > 0.001;
  if (hasRot || hasScale) {
    parts.push(`translate(${tf.pivotX.toFixed(1)} ${tf.pivotY.toFixed(1)})`);
    if (hasRot) parts.push(`rotate(${tf.rotateDeg.toFixed(2)})`);
    if (hasScale) parts.push(`scale(${tf.scaleX.toFixed(3)} ${tf.scaleY.toFixed(3)})`);
    parts.push(`translate(${(-tf.pivotX).toFixed(1)} ${(-tf.pivotY).toFixed(1)})`);
  }

  if (parts.length > 0) actor.setAttribute("transform", parts.join(" "));
  else actor.removeAttribute("transform");

  if (Math.abs(tf.opacity - 1) > 0.005) {
    actor.setAttribute("opacity", Math.max(0, Math.min(1, tf.opacity)).toFixed(3));
  } else {
    actor.removeAttribute("opacity");
  }
}

function drawShootingStar(ctx, tSec, startX, startY, endX, endY, period, color) {
  const cycle = (tSec % period) / period;
  if (cycle > 0.34) return;
  const p = cycle / 0.34;
  const x = startX + (endX - startX) * p;
  const y = startY + (endY - startY) * p;
  const tx = startX + (endX - startX) * Math.max(0, p - 0.16);
  const ty = startY + (endY - startY) * Math.max(0, p - 0.16);
  const alpha = Math.sin(p * Math.PI) * 0.85;

  const grad = ctx.createLinearGradient(tx, ty, x, y);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(1, color);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(x, y);
  ctx.stroke();
  drawMiniStar(ctx, x, y, 2.2, "#fff8e0", alpha);
  ctx.restore();
}

function drawMiniFirework(ctx, tSec, cx, cy, period, delay, color) {
  const local = ((tSec + delay) % period) / period;
  if (local > 0.52) return;
  const p = local / 0.52;
  const ease = 1 - Math.pow(1 - p, 2);
  const radius = 3 + ease * 19;
  const alpha = (1 - p) * 0.92;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius + p * p * 5;
    ctx.beginPath();
    ctx.arc(px, py, 1.35 * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  drawMiniStar(ctx, cx, cy, 1.9 * (1 - p), "#fff8dd", alpha);
  ctx.restore();
}

/**
 * FX deterministas y sin asignaciones por escena dibujados en espacio viewBox 220×220.
 */
export function drawGlobeSceneFx(
  ctx,
  sceneId,
  { tSec = 0, motionPhase = 0, magicLevel = 0, actorTx = 0, actorTy = 0, originX = 0, originY = 0, scale = 1, goldColor = "#f2d38a" } = {}
) {
  const m = Math.max(0, Math.min(1, magicLevel));
  ctx.save();
  ctx.translate(originX, originY);
  ctx.scale(scale, scale);

  switch (sceneId) {
    case "tren": {
      const chimneyX = 147.5 + actorTx;
      const chimneyY = 88 + actorTy;
      const puffs = 7;
      const puffRate = 0.55 + m * 1.15;
      for (let i = 0; i < puffs; i++) {
        const age = ((tSec * puffRate + i / puffs) % 1);
        const px = chimneyX - age * (24 + m * 36) + Math.sin(tSec * 3.1 + i) * 3.5;
        const py = chimneyY - age * (26 + m * 18);
        const pr = 3.2 + age * (6.5 + m * 4.5);
        const alpha = (1 - age) * (0.28 + m * 0.34);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = "#f4f9ff";
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
      // Pulsing headlight glow attached to locomotive front
      const hx = 158 + actorTx;
      const hy = 108 + actorTy;
      const pulse = 0.65 + 0.35 * Math.sin(tSec * (4 + m * 4));
      const hGrad = ctx.createRadialGradient(hx, hy, 1, hx, hy, 18 + m * 14);
      hGrad.addColorStop(0, "rgba(255, 244, 188, 0.9)");
      hGrad.addColorStop(1, "rgba(255, 224, 128, 0)");
      ctx.globalAlpha = 0.48 * pulse + m * 0.3;
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(hx, hy, 18 + m * 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "trineo": {
      const tailX = 62 + actorTx;
      const tailY = 82 + actorTy;
      for (let i = 0; i < 10; i++) {
        const age = ((tSec * (1.2 + m * 1.4) + i / 10) % 1);
        const sx = tailX - age * (34 + m * 22);
        const sy = tailY + Math.sin(tSec * 5 + i * 1.3) * 4 + age * 6;
        drawMiniStar(ctx, sx, sy, (1.1 + (1 - age) * 1.8) * (0.8 + m * 0.4), i % 2 === 0 ? goldColor : "#fffdf2", (1 - age) * (0.45 + m * 0.5));
      }
      // Sky star twinkles
      drawMiniStar(ctx, 42, 48, 1.4, "#ffffff", 0.35 + 0.55 * Math.abs(Math.sin(tSec * 2.2)));
      drawMiniStar(ctx, 164, 38, 1.5, goldColor, 0.35 + 0.55 * Math.abs(Math.sin(tSec * 2.7 + 1.1)));
      drawMiniStar(ctx, 178, 72, 1.2, "#fff8de", 0.3 + 0.5 * Math.abs(Math.sin(tSec * 3.1 + 2.4)));
      break;
    }

    case "londres-bigben": {
      // Headlight glow following red double-decker bus
      const bx = 96 + actorTx;
      const by = 136 + actorTy;
      const bGrad = ctx.createRadialGradient(bx, by, 1, bx, by, 14 + m * 10);
      bGrad.addColorStop(0, "rgba(255, 240, 175, 0.85)");
      bGrad.addColorStop(1, "rgba(255, 226, 130, 0)");
      ctx.globalAlpha = 0.45 + m * 0.35;
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, 14 + m * 10, 0, Math.PI * 2);
      ctx.fill();

      // Animated Big Ben minute hand ticking softly around (136, 83)
      const angle = -Math.PI / 2 + tSec * (0.28 + m * 1.15);
      ctx.save();
      ctx.strokeStyle = "hsl(214, 34%, 18%)";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(136, 83);
      ctx.lineTo(136 + Math.cos(angle) * 7.2, 83 + Math.sin(angle) * 7.2);
      ctx.stroke();
      ctx.restore();

      // Shimmering Thames water reflections
      ctx.save();
      ctx.strokeStyle = "rgba(255, 232, 152, 0.58)";
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const y = 161 + i * 3;
        const shift = Math.sin(tSec * (2.2 + m) + i * 1.6) * 5;
        ctx.globalAlpha = 0.28 + 0.3 * Math.abs(Math.sin(tSec * 2.5 + i));
        ctx.beginPath();
        ctx.moveTo(46 + i * 24 + shift, y);
        ctx.lineTo(70 + i * 24 + shift, y);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "paris-eiffel": {
      const sparklePts = [
        [110, 34], [107, 58], [113, 66], [106, 78], [114, 88],
        [102, 102], [118, 102], [96, 118], [124, 118], [94, 128],
        [110, 128], [126, 128], [86, 148], [134, 148]
      ];
      for (let i = 0; i < sparklePts.length; i++) {
        const [px, py] = sparklePts[i];
        const tw = Math.sin(tSec * (3.8 + m * 5.2) + i * 1.9);
        if (tw > 0.2) {
          drawMiniStar(ctx, px, py, 1.3 + tw * (1.2 + m * 1.1), i % 3 === 0 ? goldColor : "#fffdf4", tw * (0.65 + m * 0.35));
        }
      }
      if (m > 0.15) {
        const bAngle = tSec * (1.3 + m * 1.5);
        ctx.save();
        ctx.translate(110, 34);
        ctx.rotate(bAngle);
        const beamGrad = ctx.createLinearGradient(0, 0, 72, 0);
        beamGrad.addColorStop(0, "rgba(255, 240, 178, 0.55)");
        beamGrad.addColorStop(1, "rgba(255, 240, 178, 0)");
        ctx.fillStyle = beamGrad;
        ctx.globalAlpha = m * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, -1.5);
        ctx.lineTo(72, -11);
        ctx.lineTo(72, 11);
        ctx.lineTo(0, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.rotate(Math.PI);
        ctx.beginPath();
        ctx.moveTo(0, -1.5);
        ctx.lineTo(72, -11);
        ctx.lineTo(72, 11);
        ctx.lineTo(0, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "machu-picchu": {
      const rayPulse = 0.32 + 0.28 * Math.sin(tSec * (2.2 + m * 2.5));
      ctx.save();
      ctx.translate(89, 95);
      ctx.rotate(motionPhase * 0.18);
      ctx.strokeStyle = goldColor;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = rayPulse * (0.55 + m * 0.65);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
        ctx.lineTo(Math.cos(a) * (13 + m * 9), Math.sin(a) * (13 + m * 9));
        ctx.stroke();
      }
      ctx.restore();
      if (m > 0.15) {
        drawShootingStar(ctx, tSec, 34, 46, 152, 24, 4.2, "#fff5cc");
      }
      break;
    }

    case "cusco": {
      const treeLights = [
        [107, 148, "#ff9982"], [113, 154, goldColor], [105, 160, "#fff4c6"], [110, 132, "#ffe596"]
      ];
      for (let i = 0; i < treeLights.length; i++) {
        const [lx, ly, col] = treeLights[i];
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(tSec * (3.2 + m * 2.5) + i * 1.4));
        drawMiniStar(ctx, lx, ly, 1.4 + m * 0.8, col, tw);
      }
      if (m > 0.15) {
        drawMiniFirework(ctx, tSec, 68, 42, 3.2, 0.2, goldColor);
        drawMiniFirework(ctx, tSec, 152, 44, 3.6, 1.5, "#ff9b8f");
      }
      break;
    }

    case "lima-barranco": {
      // Warm pulsing bridge lanterns
      const lPulse = 0.62 + 0.38 * Math.sin(tSec * (2.6 + m * 2.2));
      for (const lx of [76.2, 143.8]) {
        const lg = ctx.createRadialGradient(lx, 86, 1, lx, 86, 15 + m * 9);
        lg.addColorStop(0, "rgba(255, 242, 186, 0.78)");
        lg.addColorStop(1, "rgba(255, 214, 120, 0)");
        ctx.globalAlpha = lPulse * (0.45 + m * 0.35);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, 86, 15 + m * 9, 0, Math.PI * 2);
        ctx.fill();
      }
      // 7 golden wish fireflies drifting over the Puente de los Suspiros
      for (let i = 0; i < 7; i++) {
        const fx = 52 + ((i * 21 + tSec * (5 + m * 9)) % 116);
        const fy = 94 + Math.sin(tSec * (1.8 + m) + i * 1.7) * 14 - (i % 3) * 6;
        const alpha = 0.35 + 0.55 * Math.abs(Math.sin(tSec * 3.1 + i * 1.1));
        drawMiniStar(ctx, fx, fy, 1.2 + m * 0.7, "#ffeaa6", alpha * (0.65 + m * 0.35));
      }
      // Shimmering Pacific water lines
      ctx.save();
      ctx.strokeStyle = "rgba(255, 234, 166, 0.52)";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const shift = Math.sin(tSec * 2 + i * 1.5) * 4;
        ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(tSec * 2.4 + i));
        ctx.beginPath();
        ctx.moveTo(86 + i * 10 + shift, 148 + i * 4);
        ctx.lineTo(132 - i * 8 + shift, 148 + i * 4);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "roma-coliseo": {
      // Arch warm light pulses
      for (let i = 0; i < 5; i++) {
        const ax = 52 + i * 24;
        const tw = 0.3 + 0.65 * Math.abs(Math.sin(tSec * (2.6 + m * 2.8) + i * 1.3));
        drawMiniStar(ctx, ax, 134, 1.2 + m * 0.6, "#ffe8a0", tw * (0.5 + m * 0.4));
      }
      // Rising festive sparks near the Roman Christmas tree (161, 136)
      for (let i = 0; i < 5; i++) {
        const age = ((tSec * (0.55 + m * 0.65) + i / 5) % 1);
        const sx = 161 + Math.sin(tSec * 3.5 + i * 2) * 8;
        const sy = 152 - age * (28 + m * 16);
        drawMiniStar(ctx, sx, sy, 1.3 * (1 - age * 0.4), i % 2 === 0 ? goldColor : "#ff9b8f", (1 - age) * (0.45 + m * 0.5));
      }
      break;
    }

    case "japon-fuji": {
      // 6 warm lanterns / blossoms floating upward past the red pagoda
      for (let i = 0; i < 6; i++) {
        const age = ((tSec * (0.14 + m * 0.22) + i / 6) % 1);
        const lx = 48 + i * 26 + Math.sin(tSec * 1.6 + i * 1.8) * 10;
        const ly = 154 - age * 116;
        const alpha = Math.sin(age * Math.PI) * (0.52 + m * 0.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? "#ffd994" : "#ffd0d8";
        ctx.beginPath();
        ctx.arc(lx, ly, i % 2 === 0 ? 2.4 : 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 240, 190, 0.4)";
        ctx.beginPath();
        ctx.arc(lx, ly, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "ny-navidad": {
      // 3 tiny illuminated ice skaters gliding around Rockefeller rink (cx=110, cy=162, rx=44, ry=6.5)
      for (let i = 0; i < 3; i++) {
        const ang = tSec * (0.75 + m * 1.15) + (i * Math.PI * 2) / 3;
        const sx = 110 + Math.cos(ang) * 44;
        const sy = 162 + Math.sin(ang) * 6.5;
        const depth = 0.72 + 0.28 * Math.sin(ang);
        ctx.save();
        ctx.globalAlpha = 0.88 * depth;
        // Ice glint wake
        ctx.strokeStyle = "rgba(255,255,255,0.68)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - Math.cos(ang - 0.22) * 8, sy - Math.sin(ang - 0.22) * 1.6);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        // Skater body silhouette + glowing dot
        ctx.fillStyle = i === 0 ? "#e24d4d" : (i === 1 ? "#f2cf78" : "#80d6ee");
        ctx.beginPath();
        ctx.arc(sx, sy - 4.2, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#182838";
        ctx.beginPath();
        ctx.moveTo(sx - 2.1, sy - 0.4);
        ctx.lineTo(sx, sy - 4);
        ctx.lineTo(sx + 2.1, sy - 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawMiniStar(ctx, 110, 74, 2.3 + Math.sin(tSec * (3.5 + m * 3)) * 0.9, "#fff4bc", 0.78 + m * 0.22);
      break;
    }

    case "cabana": {
      // Soft chimney smoke puffs curling upward
      for (let i = 0; i < 5; i++) {
        const age = ((tSec * (0.28 + m * 0.38) + i / 5) % 1);
        const px = 125.5 + Math.sin(age * 6 + tSec * 2) * 5 + age * 8;
        const py = 111 - age * (36 + m * 14);
        ctx.beginPath();
        ctx.arc(px, py, 2.6 + age * 5.2, 0, Math.PI * 2);
        ctx.fillStyle = "#f2f7fc";
        ctx.globalAlpha = (1 - age) * (0.34 + m * 0.28);
        ctx.fill();
      }
      // Flickering warm window glow
      const wp = 0.65 + 0.35 * Math.sin(tSec * (3.6 + m * 2.5));
      ctx.save();
      ctx.fillStyle = "rgba(255, 224, 122, 0.26)";
      ctx.globalAlpha = wp;
      ctx.beginPath();
      ctx.arc(100, 143.5, 9, 0, Math.PI * 2);
      ctx.arc(120, 143.5, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (m > 0.15) {
        drawShootingStar(ctx, tSec, 38, 42, 134, 24, 4.4, "#fff6d2");
      }
      break;
    }

    case "arbol": {
      const ornPts = [
        [96, 96, goldColor], [122, 100, "#fff2c6"], [88, 122, "#ff9982"],
        [112, 120, goldColor], [134, 126, "#fff2c6"], [82, 144, goldColor],
        [104, 145, "#ff9982"], [128, 143, goldColor]
      ];
      for (let i = 0; i < ornPts.length; i++) {
        const [ox, oy, col] = ornPts[i];
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(tSec * (3.2 + m * 3.8) + i * 1.4));
        drawMiniStar(ctx, ox, oy, 1.4 + tw * (1 + m * 0.8), col, tw * (0.55 + m * 0.4));
      }
      drawMiniStar(ctx, 110, 58, 3.0 + Math.sin(tSec * 4) * 1.1, "#fff6cc", 0.75 + m * 0.25);
      // Rising gift sparkles
      for (let i = 0; i < 4; i++) {
        const age = ((tSec * (0.4 + m * 0.6) + i / 4) % 1);
        const gx = 82 + i * 18 + Math.sin(tSec * 3 + i) * 3;
        drawMiniStar(ctx, gx, 158 - age * (24 + m * 14), 1.3 * (1 - age * 0.4), goldColor, (1 - age) * (0.35 + m * 0.55));
      }
      break;
    }

    case "farol-bosque": {
      // 8 golden fireflies orbiting softly around the forest lantern (110, 126)
      for (let i = 0; i < 8; i++) {
        const a = tSec * (0.7 + m * 0.9) + (i * Math.PI * 2) / 8;
        const rx = 20 + (i % 3) * 12 + m * 10;
        const ry = 10 + (i % 2) * 8 + m * 6;
        const fx = 110 + Math.cos(a) * rx;
        const fy = 126 + Math.sin(a * 1.3 + i) * ry;
        const alpha = 0.35 + 0.6 * Math.abs(Math.sin(tSec * 3.2 + i * 1.5));
        drawMiniStar(ctx, fx, fy, 1.2 + m * 0.8, "#ffe7a0", alpha * (0.6 + m * 0.4));
      }
      break;
    }

    case "aurora-aldea": {
      // Vertical shimmering aurora curtains
      ctx.save();
      for (let i = 0; i < 7; i++) {
        const cx = 22 + i * 28 + Math.sin(motionPhase * 0.9 + i * 1.1) * 7;
        const height = 28 + Math.sin(tSec * 2 + i) * 10 + m * 14;
        const cGrad = ctx.createLinearGradient(cx, 54, cx, 54 + height);
        cGrad.addColorStop(0, "rgba(130, 240, 224, 0)");
        cGrad.addColorStop(0.45, i % 2 === 0 ? "rgba(128, 238, 220, 0.28)" : "rgba(242, 226, 152, 0.22)");
        cGrad.addColorStop(1, "rgba(130, 240, 224, 0)");
        ctx.globalAlpha = 0.45 + m * 0.45;
        ctx.fillStyle = cGrad;
        ctx.fillRect(cx - 5, 50, 10, height);
      }
      ctx.restore();
      drawMiniStar(ctx, 48, 36, 1.3, "#ffffff", 0.35 + 0.6 * Math.abs(Math.sin(tSec * 2.8)));
      drawMiniStar(ctx, 152, 34, 1.5, "#d8f6f2", 0.35 + 0.6 * Math.abs(Math.sin(tSec * 3.2 + 1.2)));
      break;
    }

    case "muneco": {
      // Golden sparkles radiating from the snowman's lantern
      const lx = 154 + actorTx;
      const ly = 127 + actorTy;
      const lGrad = ctx.createRadialGradient(lx, ly, 1, lx, ly, 16 + m * 12);
      lGrad.addColorStop(0, "rgba(255, 242, 180, 0.78)");
      lGrad.addColorStop(1, "rgba(255, 214, 118, 0)");
      ctx.globalAlpha = 0.45 + m * 0.4;
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, 16 + m * 12, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = tSec * (1.8 + m * 2.2) + (i * Math.PI * 2) / 6;
        const dist = 8 + ((tSec * (8 + m * 12) + i * 4) % 14);
        drawMiniStar(ctx, lx + Math.cos(a) * dist, ly + Math.sin(a) * dist, 1.2 + m * 0.6, "#fff2bd", (0.4 + m * 0.5) * (1 - dist / 24));
      }
      break;
    }

    case "faro": {
      // Bright pulsing lighthouse lantern core at (94, 84)
      const pulse = 0.6 + 0.4 * Math.sin(motionPhase * 3.2);
      const lGrad = ctx.createRadialGradient(94, 84, 1, 94, 84, 18 + m * 14);
      lGrad.addColorStop(0, "rgba(255, 250, 212, 0.96)");
      lGrad.addColorStop(1, "rgba(255, 224, 126, 0)");
      ctx.globalAlpha = 0.55 * pulse + m * 0.35;
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.arc(94, 84, 18 + m * 14, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering sea wave glints
      ctx.save();
      ctx.strokeStyle = "rgba(255, 232, 162, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const shift = Math.sin(tSec * (2 + m * 1.4) + i * 1.7) * 6;
        ctx.globalAlpha = 0.28 + 0.34 * Math.abs(Math.sin(tSec * 2.5 + i));
        ctx.beginPath();
        ctx.moveTo(114 + i * 10 + shift, 158 + i * 7);
        ctx.lineTo(156 + i * 8 + shift, 158 + i * 7);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "arequipa-misti": {
      // Twinkling Plaza tree lights
      const treeLights = [
        [106, 147, "#ff9982"], [114, 152, goldColor], [107, 159, "#fff4c6"], [110, 128, "#ffe596"]
      ];
      for (let i = 0; i < treeLights.length; i++) {
        const [lx, ly, col] = treeLights[i];
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(tSec * (3.2 + m * 2.4) + i * 1.3));
        drawMiniStar(ctx, lx, ly, 1.4 + m * 0.8, col, tw);
      }
      // Subtle snow mist drifting near Misti's summit
      for (let i = 0; i < 3; i++) {
        const mx = 86 + i * 24 + Math.sin(tSec * 1.1 + i * 1.8) * 14;
        const my = 72 + i * 6;
        ctx.beginPath();
        ctx.arc(mx, my, 12 + i * 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(235, 244, 255, 0.14)";
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(tSec + i);
        ctx.fill();
      }
      if (m > 0.15) {
        drawMiniFirework(ctx, tSec, 64, 40, 3.4, 0.2, goldColor);
        drawMiniFirework(ctx, tSec, 156, 44, 3.8, 1.6, "#ffe4ad");
      }
      break;
    }

    case "arequipa-yanahuara": {
      // Pulsing warm halos inside the 3 sillar arches
      const pulse = 0.64 + 0.36 * Math.sin(tSec * (2.6 + m * 2.4));
      const lanterns = [[50, 119, 13], [110, 114, 17], [170, 119, 13]];
      for (const [lx, ly, lr] of lanterns) {
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lr + m * 8);
        lg.addColorStop(0, "rgba(255, 242, 186, 0.72)");
        lg.addColorStop(1, "rgba(255, 214, 120, 0)");
        ctx.globalAlpha = pulse * (0.4 + m * 0.38);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, lr + m * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      drawMiniStar(ctx, 46, 38, 1.4, "#ffffff", 0.35 + 0.55 * Math.abs(Math.sin(tSec * 2.4)));
      drawMiniStar(ctx, 106, 24, 1.5, goldColor, 0.35 + 0.55 * Math.abs(Math.sin(tSec * 2.9 + 1.1)));
      if (m > 0.15) {
        drawShootingStar(ctx, tSec, 32, 50, 162, 24, 4.4, "#fff5cc");
      }
      break;
    }

    case "arequipa-catalina": {
      // Warm glow pools along the Santa Catalina lanterns
      const p = 0.62 + 0.38 * Math.sin(tSec * (2.8 + m * 2.4));
      for (const [lx, ly] of [[72, 92], [110, 99], [148, 92]]) {
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 15 + m * 9);
        lg.addColorStop(0, "rgba(255, 238, 174, 0.74)");
        lg.addColorStop(1, "rgba(255, 206, 112, 0)");
        ctx.globalAlpha = p * (0.42 + m * 0.35);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, 15 + m * 9, 0, Math.PI * 2);
        ctx.fill();
      }
      // 7 golden fireflies floating along the terracotta/cobalt courtyard
      for (let i = 0; i < 7; i++) {
        const fx = 52 + ((i * 22 + tSec * (4 + m * 8)) % 116);
        const fy = 104 + Math.sin(tSec * (1.8 + m) + i * 1.9) * 16;
        const alpha = 0.35 + 0.55 * Math.abs(Math.sin(tSec * 3.0 + i * 1.2));
        drawMiniStar(ctx, fx, fy, 1.2 + m * 0.7, "#ffeaa6", alpha * (0.65 + m * 0.35));
      }
      break;
    }

    case "arequipa-colca": {
      // Shimmering golden Andean wind glints trailing behind the soaring condor
      const tailX = 98 + actorTx;
      const tailY = 68 + actorTy;
      for (let i = 0; i < 8; i++) {
        const age = ((tSec * (0.95 + m * 1.1) + i / 8) % 1);
        const wx = tailX - age * (32 + m * 24);
        const wy = tailY + Math.sin(tSec * 4 + i * 1.4) * 3.5 + age * 4;
        drawMiniStar(ctx, wx, wy, (0.9 + (1 - age) * 1.4) * (0.8 + m * 0.35), i % 2 === 0 ? goldColor : "#e8f4ff", (1 - age) * (0.35 + m * 0.45));
      }
      // Soft moonlit Colca River reflection lines
      ctx.save();
      ctx.strokeStyle = "rgba(214, 240, 255, 0.56)";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const shift = Math.sin(tSec * 1.8 + i * 1.6) * 3;
        ctx.globalAlpha = 0.25 + 0.32 * Math.abs(Math.sin(tSec * 2.3 + i));
        ctx.beginPath();
        ctx.moveTo(104 + shift, 152 + i * 6);
        ctx.lineTo(116 + shift, 152 + i * 6);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}
