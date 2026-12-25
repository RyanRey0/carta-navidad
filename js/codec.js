/* ==========================================================================
   Codec compacto para enlaces estáticos de GitHub Pages:
   - Enlace único del equipo:   #e=z.<deflate-raw-base64url>  (o #e=u.<raw>)
   - Enlace individual directo: #c=z.<deflate-raw-base64url>  (o #c=u.<raw>)
   ========================================================================== */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  GLOBE_SCENES,
  THEMES,
  GLOBE_BASES,
  SNOW_STYLES,
  GLOBE_PLATES,
  MESSAGES,
  sanitizeText,
  hashEmail
} from "./catalog.js";

function bytesToBase64Url(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str) {
  const cleaned = String(str || "").trim().replace(/-/g, "+").replace(/_/g, "/");
  const pad = cleaned.length % 4 === 0 ? "" : "=".repeat(4 - (cleaned.length % 4));
  const binary = atob(cleaned + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressRawBytes(bytes) {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const cs = new CompressionStream("deflate-raw");
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(out);
  } catch (err) {
    return null;
  }
}

async function decompressRawBytes(bytes) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("El navegador no admite descompresión deflate-raw.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const out = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(out);
}

async function encodeCompactObject(obj) {
  const json = JSON.stringify(obj);
  const rawBytes = new TextEncoder().encode(json);
  const compressed = await compressRawBytes(rawBytes);
  // Delimitamos con letras alfanuméricas (z...E / u...E) para evitar que apps de chat
  // recorten un '-' o '_' al final del enlace.
  if (compressed && compressed.length < rawBytes.length) {
    return `z${bytesToBase64Url(compressed)}E`;
  }
  return `u${bytesToBase64Url(rawBytes)}E`;
}

async function decodeCompactObject(token) {
  const clean = String(token || "").trim();
  if (!clean) return null;
  try {
    let rawBytes;
    if (clean.startsWith("z.")) {
      // Compatibilidad con enlaces anteriores z.<b64>
      rawBytes = await decompressRawBytes(base64UrlToBytes(clean.slice(2)));
    } else if (clean.startsWith("u.")) {
      // Compatibilidad con enlaces anteriores u.<b64>
      rawBytes = base64UrlToBytes(clean.slice(2));
    } else if (clean.startsWith("z") && clean.endsWith("E") && clean.length > 2) {
      rawBytes = await decompressRawBytes(base64UrlToBytes(clean.slice(1, -1)));
    } else if (clean.startsWith("u") && clean.endsWith("E") && clean.length > 2) {
      rawBytes = base64UrlToBytes(clean.slice(1, -1));
    } else {
      rawBytes = base64UrlToBytes(clean);
    }
    const json = new TextDecoder("utf-8").decode(rawBytes);
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (err) {
    return null;
  }
}

function clampIdx(val, max) {
  return Number.isInteger(val) && val >= 0 && val < max ? val : 0;
}

export async function encodeTeamHash(roster) {
  const members = Array.isArray(roster.members) ? roster.members : [];
  const seed = sanitizeText(String(roster.seed || "nav2026"), 24) || "nav2026";
  const hasExplicitGid = Object.prototype.hasOwnProperty.call(roster || {}, "googleClientId");
  const googleClientId = hasExplicitGid
    ? sanitizeText(String(roster.googleClientId || ""), 120)
    : DEFAULT_GOOGLE_CLIENT_ID;

  const memberTuples = [];
  for (let i = 0; i < members.length; i++) {
    const m = members[i];
    const row = [
      sanitizeText(m.name || "", 48),
      sanitizeText(m.customNote || "", 280),
      clampIdx(m.sceneIdx, GLOBE_SCENES.length),
      clampIdx(m.themeIdx, THEMES.length),
      clampIdx(m.baseIdx, GLOBE_BASES.length),
      clampIdx(m.snowIdx, SNOW_STYLES.length),
      clampIdx(m.plateIdx, GLOBE_PLATES.length),
      Number.isInteger(m.msgIdx) && m.msgIdx >= 0 ? m.msgIdx : 0
    ];
    let eh = sanitizeText(String(m.emailHash || ""), 24);
    if (!eh && m.email) {
      eh = await hashEmail(m.email, seed);
    }
    if (eh) row.push(eh);
    memberTuples.push(row);
  }

  const compact = {
    v: 2,
    t: sanitizeText(roster.teamTitle || "Nuestro Equipo", 60),
    f: sanitizeText(roster.sender || "", 48),
    r: MESSAGES[roster.relation] ? roster.relation : "trabajo",
    s: seed,
    m: memberTuples
  };
  if (googleClientId === "") {
    compact.gid = "off";
  } else if (googleClientId !== DEFAULT_GOOGLE_CLIENT_ID) {
    compact.gid = googleClientId;
  }
  const payload = await encodeCompactObject(compact);
  return `#e=${payload}`;
}

export async function decodeTeamHash(hashStr) {
  const raw = String(hashStr || "").replace(/^#/, "");
  const token = raw.startsWith("e=") ? raw.slice(2) : raw;
  const obj = await decodeCompactObject(token);
  if (!obj || !Array.isArray(obj.m)) return null;
  const relation = MESSAGES[obj.r] ? obj.r : "trabajo";
  const poolLen = MESSAGES[relation].length;
  let googleClientId = DEFAULT_GOOGLE_CLIENT_ID;
  if (obj.gid === "off") {
    googleClientId = "";
  } else if (typeof obj.gid === "string" && obj.gid.trim()) {
    googleClientId = sanitizeText(obj.gid, 120);
  }
  return {
    teamTitle: sanitizeText(obj.t || "Nuestro Equipo", 60) || "Nuestro Equipo",
    sender: sanitizeText(obj.f || "", 48),
    relation,
    seed: sanitizeText(String(obj.s || "nav2026"), 24) || "nav2026",
    googleClientId,
    members: obj.m
      .filter((row) => Array.isArray(row) && typeof row[0] === "string" && row[0].trim().length > 0)
      .map((row) => ({
        name: sanitizeText(row[0], 48),
        email: "",
        emailHash: sanitizeText(typeof row[8] === "string" ? row[8] : "", 24),
        customNote: sanitizeText(row[1] || "", 280),
        sceneIdx: clampIdx(Number(row[2]), GLOBE_SCENES.length),
        themeIdx: clampIdx(Number(row[3]), THEMES.length),
        baseIdx: clampIdx(Number(row[4]), GLOBE_BASES.length),
        snowIdx: clampIdx(Number(row[5]), SNOW_STYLES.length),
        plateIdx: clampIdx(Number(row[6]), GLOBE_PLATES.length),
        msgIdx: clampIdx(Number(row[7]), poolLen)
      }))
  };
}

export async function encodeCardHash(card) {
  const relation = MESSAGES[card.relation] ? card.relation : "general";
  const compact = {
    v: 1,
    n: sanitizeText(card.recipient || card.name || "", 48),
    f: sanitizeText(card.sender || "", 48),
    r: relation,
    s: sanitizeText(String(card.seed || "nav2026"), 24),
    d: sanitizeText(card.customNote || "", 280),
    g: clampIdx(card.sceneIdx, GLOBE_SCENES.length),
    th: clampIdx(card.themeIdx, THEMES.length),
    b: clampIdx(card.baseIdx, GLOBE_BASES.length),
    sn: clampIdx(card.snowIdx, SNOW_STYLES.length),
    p: clampIdx(card.plateIdx, GLOBE_PLATES.length),
    mi: Number.isInteger(card.msgIdx) && card.msgIdx >= 0 ? card.msgIdx : 0
  };
  const payload = await encodeCompactObject(compact);
  return `#c=${payload}`;
}

export async function decodeCardHash(hashStr) {
  const raw = String(hashStr || "").replace(/^#/, "");
  const token = raw.startsWith("c=") ? raw.slice(2) : raw;
  const obj = await decodeCompactObject(token);
  if (!obj) return null;
  const relation = MESSAGES[obj.r] ? obj.r : "general";
  const poolLen = MESSAGES[relation].length;
  return {
    recipient: sanitizeText(obj.n || "", 48),
    sender: sanitizeText(obj.f || "", 48),
    relation,
    seed: sanitizeText(String(obj.s || "nav2026"), 24) || "nav2026",
    customNote: sanitizeText(obj.d || "", 280),
    sceneIdx: clampIdx(Number(obj.g), GLOBE_SCENES.length),
    themeIdx: clampIdx(Number(obj.th), THEMES.length),
    baseIdx: clampIdx(Number(obj.b), GLOBE_BASES.length),
    snowIdx: clampIdx(Number(obj.sn), SNOW_STYLES.length),
    plateIdx: clampIdx(Number(obj.p), GLOBE_PLATES.length),
    msgIdx: clampIdx(Number(obj.mi), poolLen)
  };
}

export async function parseLocationHash(hash) {
  const raw = String(hash || "").replace(/^#/, "");
  if (raw.startsWith("e=")) {
    const team = await decodeTeamHash(raw);
    if (team) return { mode: "team", team };
    return { mode: "team_error" };
  }
  if (raw.startsWith("c=")) {
    const card = await decodeCardHash(raw);
    if (card) return { mode: "card", card };
    return { mode: "card_error" };
  }
  return { mode: "demo" };
}

function resolveIndexBaseUrl(baseHref) {
  const url = new URL(baseHref);
  url.search = "";
  url.hash = "";
  if (/\/admin\.html$/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/admin\.html$/i, "/");
  } else if (/\/index\.html$/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\/index\.html$/i, "/");
  }
  return url.toString();
}

export async function buildTeamUrl(baseHref, roster) {
  const hash = await encodeTeamHash(roster);
  return `${resolveIndexBaseUrl(baseHref)}${hash}`;
}

export async function buildCardUrl(baseHref, card) {
  const hash = await encodeCardHash(card);
  return `${resolveIndexBaseUrl(baseHref)}${hash}`;
}
