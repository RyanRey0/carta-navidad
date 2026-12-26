/* ==========================================================================
   Codificador WebCodecs H.264 + Muxer ISO-BMFF MP4 Fast-Start (cero dependencias)
   - Genera archivos MP4 con ftyp + moov ANTES de mdat (Fast-Start)
   - Duración exacta en mvhd / tkhd / mdhd a tasa de fotogramas constante (CFR)
   - Compatible con iOS, Android, WhatsApp, Instagram, TikTok, Windows y macOS
   - Convierte Annex-B a AVCC y sintetiza avcC automáticamente si hace falta
   ========================================================================== */

const ASCII = new TextEncoder();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toUint8Array(buf) {
  if (!buf) return null;
  if (buf instanceof Uint8Array) return buf;
  if (ArrayBuffer.isView(buf)) {
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  if (buf instanceof ArrayBuffer) return new Uint8Array(buf);
  return null;
}

function u8(val) {
  return new Uint8Array([val & 0xff]);
}

function u16(val) {
  const b = new Uint8Array(2);
  new DataView(b.buffer).setUint16(0, val >>> 0, false);
  return b;
}

function u32(val) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, val >>> 0, false);
  return b;
}

function u64(val) {
  const b = new Uint8Array(8);
  const dv = new DataView(b.buffer);
  const hi = Math.floor(val / 0x100000000);
  const lo = val >>> 0;
  dv.setUint32(0, hi >>> 0, false);
  dv.setUint32(4, lo, false);
  return b;
}

function fourcc(str) {
  return ASCII.encode(str.slice(0, 4));
}

function concatBytes(parts) {
  let total = 0;
  for (let i = 0; i < parts.length; i++) total += parts[i].byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    out.set(parts[i], offset);
    offset += parts[i].byteLength;
  }
  return out;
}

function box(type, ...payloads) {
  const body = concatBytes(payloads);
  return concatBytes([u32(8 + body.byteLength), fourcc(type), body]);
}

function fullBox(type, version, flags, ...payloads) {
  const vf = new Uint8Array([
    version & 0xff,
    (flags >>> 16) & 0xff,
    (flags >>> 8) & 0xff,
    flags & 0xff
  ]);
  return box(type, vf, ...payloads);
}

function readU32BE(bytes, off) {
  return (
    (bytes[off] << 24) |
    (bytes[off + 1] << 16) |
    (bytes[off + 2] << 8) |
    bytes[off + 3]
  ) >>> 0;
}

function buildAvcC(sps, pps) {
  if (!sps || sps.length < 4 || !pps || pps.length < 1) return null;
  const header = new Uint8Array([
    1,       // configurationVersion
    sps[1],  // AVCProfileIndication
    sps[2],  // profile_compatibility
    sps[3],  // AVCLevelIndication
    0xff,    // 6 bits reserved (1) + lengthSizeMinusOne (3 -> 4-byte lengths)
    0xe1     // 3 bits reserved (1) + numOfSequenceParameterSets (1)
  ]);
  return concatBytes([header, u16(sps.length), sps, u8(1), u16(pps.length), pps]);
}

function hasStartCodeAt(bytes, idx) {
  if (idx + 3 <= bytes.length && bytes[idx] === 0 && bytes[idx + 1] === 0 && bytes[idx + 2] === 1) {
    return 3;
  }
  if (
    idx + 4 <= bytes.length &&
    bytes[idx] === 0 &&
    bytes[idx + 1] === 0 &&
    bytes[idx + 2] === 0 &&
    bytes[idx + 3] === 1
  ) {
    return 4;
  }
  return 0;
}

function splitAnnexBNalus(bytes) {
  const nalus = [];
  let i = 0;
  let start = -1;
  while (i < bytes.length) {
    const sc = hasStartCodeAt(bytes, i);
    if (sc > 0) {
      if (start !== -1 && i > start) {
        nalus.push(bytes.slice(start, i));
      }
      i += sc;
      start = i;
      continue;
    }
    i += 1;
  }
  if (start !== -1 && bytes.length > start) {
    nalus.push(bytes.slice(start));
  }
  return nalus;
}

function isValidAvccBuffer(bytes) {
  if (!bytes || bytes.length < 6) return false;
  // 4-byte Annex-B start code (00 00 00 01); un NALU H.264 válido nunca mide 1 byte
  if (bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 0 && bytes[3] === 1) {
    return false;
  }
  let pos = 0;
  let count = 0;
  while (pos < bytes.length) {
    if (pos + 4 > bytes.length) return false;
    const len = readU32BE(bytes, pos);
    if (len < 2 || pos + 4 + len > bytes.length) return false;
    pos += 4 + len;
    count += 1;
  }
  return count > 0 && pos === bytes.length;
}

function scanAvccNalus(bytes) {
  const nalus = [];
  let pos = 0;
  while (pos + 4 <= bytes.length) {
    const len = readU32BE(bytes, pos);
    if (len === 0 || pos + 4 + len > bytes.length) break;
    nalus.push(bytes.subarray(pos + 4, pos + 4 + len));
    pos += 4 + len;
  }
  return nalus;
}

/**
 * Muxer ISO-BMFF minimalista y estricto (ftyp + moov + mdat) para vídeo H.264 CFR.
 */
export class Mp4VideoMuxer {
  constructor({ width, height, fps = 30 }) {
    if (!width || !height || !fps) {
      throw new Error("Mp4VideoMuxer requiere width, height y fps válidos.");
    }
    this.width = width;
    this.height = height;
    this.fps = fps;
    this.timescale = fps * 1000;
    this.frameTicks = 1000;
    this.avcC = null;
    this.sps = null;
    this.pps = null;
    this.samples = [];
  }

  addEncodedChunk(rawInput, { isKey = false, timestampUs = 0, durationUs = 0, avcC = null } = {}) {
    const raw = toUint8Array(rawInput);
    if (!raw || raw.byteLength === 0) return;

    const extAvcC = toUint8Array(avcC);
    if (extAvcC && extAvcC.byteLength >= 7 && extAvcC[0] === 1 && !this.avcC) {
      this.avcC = extAvcC.slice();
    }

    let sampleData;
    if (isValidAvccBuffer(raw)) {
      sampleData = raw.slice();
      if (!this.avcC) {
        for (const nalu of scanAvccNalus(sampleData)) {
          const nalType = nalu[0] & 0x1f;
          if (nalType === 7 && !this.sps) this.sps = nalu.slice();
          else if (nalType === 8 && !this.pps) this.pps = nalu.slice();
        }
      }
    } else {
      const nalus = splitAnnexBNalus(raw);
      const kept = [];
      for (const nalu of nalus) {
        if (nalu.byteLength === 0) continue;
        const nalType = nalu[0] & 0x1f;
        if (nalType === 7) {
          if (!this.sps) this.sps = nalu.slice();
          continue;
        }
        if (nalType === 8) {
          if (!this.pps) this.pps = nalu.slice();
          continue;
        }
        if (nalType === 9) {
          // Descartar AUD dentro del contenedor MP4
          continue;
        }
        kept.push(u32(nalu.byteLength), nalu);
      }
      if (kept.length === 0) return;
      sampleData = concatBytes(kept);
    }

    if (!this.avcC && this.sps && this.pps) {
      this.avcC = buildAvcC(this.sps, this.pps);
    }

    this.samples.push({
      data: sampleData,
      isKey: Boolean(isKey),
      timestampUs: Number.isFinite(timestampUs) ? timestampUs : this.samples.length * (1_000_000 / this.fps),
      durationUs: Number.isFinite(durationUs) ? durationUs : 1_000_000 / this.fps
    });
  }

  _buildFtyp() {
    return box(
      "ftyp",
      fourcc("isom"),
      u32(0x200),
      fourcc("isom"),
      fourcc("iso2"),
      fourcc("avc1"),
      fourcc("mp41")
    );
  }

  _computeTimingTables() {
    const count = this.samples.length;
    const totalDurationTicks = count * this.frameTicks;

    // Detectar si algún cuadro tiene PTS != DTS (B-frames)
    let hasReordering = false;
    let minOffset = 0;
    const rawOffsets = new Int32Array(count);

    for (let i = 0; i < count; i++) {
      const ptsTicks = Math.round((this.samples[i].timestampUs / 1_000_000) * this.timescale);
      const dtsTicks = i * this.frameTicks;
      const diff = ptsTicks - dtsTicks;
      rawOffsets[i] = diff;
      if (Math.abs(diff) > this.frameTicks * 0.25) hasReordering = true;
      if (diff < minOffset) minOffset = diff;
    }

    let cttsRuns = null;
    let edtsMediaTime = 0;
    if (hasReordering) {
      edtsMediaTime = Math.max(0, -minOffset);
      cttsRuns = [];
      for (let i = 0; i < count; i++) {
        const val = (rawOffsets[i] - minOffset) >>> 0;
        const last = cttsRuns[cttsRuns.length - 1];
        if (last && last.offset === val) last.count += 1;
        else cttsRuns.push({ count: 1, offset: val });
      }
    }

    const syncIndices = [];
    for (let i = 0; i < count; i++) {
      if (this.samples[i].isKey || i === 0) syncIndices.push(i + 1);
    }

    return { totalDurationTicks, cttsRuns, edtsMediaTime, syncIndices };
  }

  _buildMoov(chunkOffsets, timingInfo, useCo64) {
    const { totalDurationTicks, cttsRuns, edtsMediaTime, syncIndices } = timingInfo;
    const count = this.samples.length;
    const identityMatrix = concatBytes([
      u32(0x00010000), u32(0), u32(0),
      u32(0), u32(0x00010000), u32(0),
      u32(0), u32(0), u32(0x40000000)
    ]);

    const mvhd = fullBox(
      "mvhd", 0, 0,
      u32(0),                  // creation_time
      u32(0),                  // modification_time
      u32(this.timescale),     // timescale
      u32(totalDurationTicks), // duration
      u32(0x00010000),         // rate (1.0)
      u16(0x0100),             // volume (1.0)
      new Uint8Array(10),      // reserved
      identityMatrix,          // matrix (36 bytes)
      new Uint8Array(24),      // pre_defined
      u32(2)                   // next_track_ID
    );

    const tkhd = fullBox(
      "tkhd", 0, 3,            // enabled | in_movie
      u32(0),                  // creation_time
      u32(0),                  // modification_time
      u32(1),                  // track_ID
      u32(0),                  // reserved
      u32(totalDurationTicks), // duration
      new Uint8Array(8),       // reserved
      u16(0),                  // layer
      u16(0),                  // alternate_group
      u16(0),                  // volume (video)
      u16(0),                  // reserved
      identityMatrix,          // matrix (36 bytes)
      u32(this.width << 16),   // width (16.16 fixed-point)
      u32(this.height << 16)   // height (16.16 fixed-point)
    );

    const edts = cttsRuns
      ? box(
          "edts",
          fullBox(
            "elst", 0, 0,
            u32(1),
            u32(totalDurationTicks),
            u32(edtsMediaTime),
            u16(1),
            u16(0)
          )
        )
      : null;

    const mdhd = fullBox(
      "mdhd", 0, 0,
      u32(0),                  // creation_time
      u32(0),                  // modification_time
      u32(this.timescale),     // timescale
      u32(totalDurationTicks), // duration
      u16(0x55c4),             // language ("und")
      u16(0)                   // pre_defined
    );

    const hdlr = fullBox(
      "hdlr", 0, 0,
      u32(0),
      fourcc("vide"),
      new Uint8Array(12),
      ASCII.encode("VideoHandler\0")
    );

    const vmhd = fullBox(
      "vmhd", 0, 1,
      u16(0),
      new Uint8Array(6)
    );

    const dinf = box(
      "dinf",
      fullBox(
        "dref", 0, 0,
        u32(1),
        fullBox("url ", 0, 1)
      )
    );

    const avcCBox = box("avcC", this.avcC);
    const paspBox = box("pasp", u32(1), u32(1));
    const colrBox = box("colr", fourcc("nclx"), u16(1), u16(1), u16(1), u8(0));

    const avc1 = box(
      "avc1",
      new Uint8Array(6),       // reserved
      u16(1),                  // data_reference_index
      u16(0),                  // pre_defined
      u16(0),                  // reserved
      new Uint8Array(12),      // pre_defined
      u16(this.width),
      u16(this.height),
      u32(0x00480000),         // horizresolution (72 dpi)
      u32(0x00480000),         // vertresolution (72 dpi)
      u32(0),                  // reserved
      u16(1),                  // frame_count
      new Uint8Array(32),      // compressorname
      u16(0x0018),             // depth (24)
      u16(0xffff),             // pre_defined (-1)
      avcCBox,
      paspBox,
      colrBox
    );

    const stsd = fullBox("stsd", 0, 0, u32(1), avc1);

    const stts = fullBox(
      "stts", 0, 0,
      u32(1),
      u32(count),
      u32(this.frameTicks)
    );

    const stssParts = [u32(syncIndices.length)];
    for (let i = 0; i < syncIndices.length; i++) stssParts.push(u32(syncIndices[i]));
    const stss = fullBox("stss", 0, 0, ...stssParts);

    let ctts = null;
    if (cttsRuns) {
      const cttsParts = [u32(cttsRuns.length)];
      for (let i = 0; i < cttsRuns.length; i++) {
        cttsParts.push(u32(cttsRuns[i].count), u32(cttsRuns[i].offset));
      }
      ctts = fullBox("ctts", 0, 0, ...cttsParts);
    }

    const stsc = fullBox(
      "stsc", 0, 0,
      u32(1),
      u32(1), // first_chunk
      u32(1), // samples_per_chunk
      u32(1)  // sample_description_index
    );

    const stszBytes = new Uint8Array(8 + count * 4);
    const stszView = new DataView(stszBytes.buffer);
    stszView.setUint32(0, 0, false); // variable sample size
    stszView.setUint32(4, count, false);
    for (let i = 0; i < count; i++) {
      stszView.setUint32(8 + i * 4, this.samples[i].data.byteLength, false);
    }
    const stsz = fullBox("stsz", 0, 0, stszBytes);

    let stco;
    if (useCo64) {
      const coParts = [u32(count)];
      for (let i = 0; i < count; i++) coParts.push(u64(chunkOffsets[i]));
      stco = fullBox("co64", 0, 0, ...coParts);
    } else {
      const coBytes = new Uint8Array(4 + count * 4);
      const coView = new DataView(coBytes.buffer);
      coView.setUint32(0, count, false);
      for (let i = 0; i < count; i++) {
        coView.setUint32(4 + i * 4, chunkOffsets[i] >>> 0, false);
      }
      stco = fullBox("stco", 0, 0, coBytes);
    }

    const stblChildren = [stsd, stts, stss];
    if (ctts) stblChildren.push(ctts);
    stblChildren.push(stsc, stsz, stco);
    const stbl = box("stbl", ...stblChildren);
    const minf = box("minf", vmhd, dinf, stbl);
    const mdia = box("mdia", mdhd, hdlr, minf);
    const trakChildren = [tkhd];
    if (edts) trakChildren.push(edts);
    trakChildren.push(mdia);
    const trak = box("trak", ...trakChildren);

    return box("moov", mvhd, trak);
  }

  finalize() {
    if (this.samples.length === 0) {
      throw new Error("No se codificaron fotogramas de vídeo.");
    }
    if (!this.avcC) {
      throw new Error("Falta la configuración avcC (SPS/PPS) del flujo H.264.");
    }

    const ftyp = this._buildFtyp();
    const timingInfo = this._computeTimingTables();
    const count = this.samples.length;

    let totalMdatPayload = 0;
    for (let i = 0; i < count; i++) totalMdatPayload += this.samples[i].data.byteLength;

    // Pase 1: medir tamaño exacto de moov usando offsets de prueba
    const dummyOffsets = new Array(count).fill(0);
    let moovMeasure = this._buildMoov(dummyOffsets, timingInfo, false);
    let useLargeMdat = 8 + totalMdatPayload > 0xffffffff;
    let mdatHeaderLen = useLargeMdat ? 16 : 8;
    let useCo64 = ftyp.byteLength + moovMeasure.byteLength + mdatHeaderLen + totalMdatPayload > 0xffffffff;

    if (useCo64) {
      moovMeasure = this._buildMoov(dummyOffsets, timingInfo, true);
    }

    // Pase 2: escribir offsets absolutos reales dentro de mdat (Fast-Start: moov antes de mdat)
    const mdatDataStart = ftyp.byteLength + moovMeasure.byteLength + mdatHeaderLen;
    const chunkOffsets = new Array(count);
    let cursor = mdatDataStart;
    for (let i = 0; i < count; i++) {
      chunkOffsets[i] = cursor;
      cursor += this.samples[i].data.byteLength;
    }

    const moov = this._buildMoov(chunkOffsets, timingInfo, useCo64);
    const mdatHeader = useLargeMdat
      ? concatBytes([u32(1), fourcc("mdat"), u64(16 + totalMdatPayload)])
      : concatBytes([u32(8 + totalMdatPayload), fourcc("mdat")]);

    const parts = [ftyp, moov, mdatHeader];
    for (let i = 0; i < count; i++) parts.push(this.samples[i].data);
    return concatBytes(parts);
  }
}

/* ==========================================================================
   Detección y codificación determinista cuadro a cuadro vía WebCodecs H.264
   ========================================================================== */
const H264_CODEC_CANDIDATES = [
  "avc1.640028", // High@L4.0 (1080p@30)
  "avc1.4D4028", // Main@L4.0
  "avc1.420028", // Baseline@L4.0
  "avc1.42E028", // Constrained Baseline@L4.0
  "avc1.64002A", // High@L4.2
  "avc1.4D402A", // Main@L4.2
  "avc1.42002A"  // Baseline@L4.2
];

export async function findSupportedH264EncoderConfig({
  width,
  height,
  fps = 30,
  bitrate = 4_800_000,
  hardwareAcceleration = "no-preference"
}) {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") {
    return null;
  }

  // Preferir formato AVCC directo; reintentar sin avc (Annex-B) si ningún perfil lo admite
  const modes = [{ avc: { format: "avc" } }, {}];
  for (const extra of modes) {
    for (const codec of H264_CODEC_CANDIDATES) {
      const cfg = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        hardwareAcceleration,
        ...extra
      };
      try {
        const res = await VideoEncoder.isConfigSupported(cfg);
        if (res && res.supported) {
          return res.config || cfg;
        }
      } catch (err) {
        // Probar siguiente candidato
      }
    }
  }
  return null;
}

async function runWebCodecsPass({
  canvas,
  width,
  height,
  fps,
  totalFrames,
  config,
  keyFrameInterval,
  renderFrameAt,
  onProgress,
  shouldCancel
}) {
  const muxer = new Mp4VideoMuxer({ width, height, fps });
  let encoderError = null;
  const frameDurationUs = Math.round(1_000_000 / fps);

  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      try {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        const desc = meta?.decoderConfig?.description || null;
        muxer.addEncodedChunk(bytes, {
          isKey: chunk.type === "key",
          timestampUs: chunk.timestamp,
          durationUs: chunk.duration || frameDurationUs,
          avcC: desc
        });
      } catch (err) {
        if (!encoderError) encoderError = err;
      }
    },
    error: (err) => {
      if (!encoderError) encoderError = err || new Error("Error en VideoEncoder.");
    }
  });

  try {
    encoder.configure(config);

    for (let i = 0; i < totalFrames; i++) {
      if (shouldCancel && shouldCancel()) {
        return { cancelled: true };
      }
      if (encoderError) throw encoderError;

      while (encoder.encodeQueueSize >= 8) {
        if (shouldCancel && shouldCancel()) return { cancelled: true };
        if (encoderError) throw encoderError;
        await sleep(12);
      }

      const tSec = i / fps;
      renderFrameAt(tSec, 1 / fps, i);

      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(i * (1_000_000 / fps)),
        duration: frameDurationUs
      });
      try {
        encoder.encode(frame, { keyFrame: i % keyFrameInterval === 0 });
      } finally {
        frame.close();
      }

      if (onProgress) {
        onProgress({
          pct: Math.min(98, Math.round(((i + 1) / totalFrames) * 98)),
          frame: i + 1,
          totalFrames
        });
      }

      // Ceder el bucle de eventos cada 3 fotogramas para mantener fluida la UI y cancelar al instante
      if ((i + 1) % 3 === 0) {
        await sleep(0);
      }
    }

    if (shouldCancel && shouldCancel()) return { cancelled: true };
    if (encoderError) throw encoderError;

    await encoder.flush();
    if (encoderError) throw encoderError;

    const mp4Bytes = muxer.finalize();
    return {
      cancelled: false,
      blob: new Blob([mp4Bytes], { type: "video/mp4" }),
      mimeType: "video/mp4",
      ext: "mp4",
      durationSec: muxer.samples.length / fps,
      frameCount: muxer.samples.length,
      codec: config.codec,
      encoderMode: "webcodecs"
    };
  } finally {
    try {
      if (encoder.state !== "closed") encoder.close();
    } catch (err) {}
  }
}

export async function encodeCanvasToMp4({
  canvas,
  width,
  height,
  fps = 30,
  totalFrames,
  bitrate = 4_800_000,
  keyFrameInterval = 60,
  renderFrameAt,
  onProgress,
  shouldCancel
}) {
  const hwModes = ["no-preference", "prefer-software"];
  let lastErr = null;
  let foundAnyConfig = false;

  for (const hw of hwModes) {
    const config = await findSupportedH264EncoderConfig({
      width,
      height,
      fps,
      bitrate,
      hardwareAcceleration: hw
    });
    if (!config) continue;
    foundAnyConfig = true;

    try {
      return await runWebCodecsPass({
        canvas,
        width,
        height,
        fps,
        totalFrames,
        config,
        keyFrameInterval,
        renderFrameAt,
        onProgress,
        shouldCancel
      });
    } catch (err) {
      lastErr = err;
    }
  }

  if (!foundAnyConfig) return null;
  throw lastErr || new Error("No se pudo codificar el vídeo H.264 con WebCodecs.");
}
