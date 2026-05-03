import chardet from "chardet";
import iconv from "iconv-lite";

const MIN_CHARDET_MATCH = 0.05;

function stripUtf8Bom(buf) {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return buf.subarray(3);
  }
  return buf;
}

function decodeUtf16LE(buf) {
  return buf.toString("utf16le");
}

/** UTF-16 BE without BOM */
function decodeUtf16BE(buf) {
  const out = Buffer.alloc(buf.length);
  for (let i = 0; i + 1 < buf.length; i += 2) {
    out[i] = buf[i + 1];
    out[i + 1] = buf[i];
  }
  return out.toString("utf16le");
}

function tryDecodeUtf8(buffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return null;
  }
}

function resolveIconvEncoding(name) {
  if (!name || typeof name !== "string") return null;
  const trimmed = name.trim();
  const candidates = [
    trimmed,
    trimmed.replace(/_/g, "-"),
    trimmed.toLowerCase(),
    trimmed.replace(/_/g, "-").toLowerCase(),
  ];
  for (const c of candidates) {
    if (iconv.encodingExists(c)) return c;
  }
  const win = trimmed.match(/^windows[-\s]?(\d+)$/i);
  if (win) {
    const w = `windows-${win[1]}`;
    if (iconv.encodingExists(w)) return w;
  }
  const cs = trimmed.match(/^cp(\d+)$/i);
  if (cs) {
    const w = `windows-${cs[1]}`;
    if (iconv.encodingExists(w)) return w;
  }
  return null;
}

function replacementCharCount(text) {
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 0xfffd) n++;
  }
  return n;
}

/** Try common Central/Eastern European legacy encodings; prefer fewest U+FFFD. */
function decodeByFallbackScan(buffer) {
  const encodings = ["windows-1250", "ISO-8859-2", "windows-1252", "ISO-8859-1"];
  let best = null;
  let bestScore = Infinity;
  for (const enc of encodings) {
    if (!iconv.encodingExists(enc)) continue;
    const text = iconv.decode(buffer, enc);
    const score = replacementCharCount(text);
    if (score < bestScore) {
      bestScore = score;
      best = { text, sourceEncoding: enc };
    }
  }
  return best;
}

function decodeFromChardetCandidates(buffer) {
  const det = chardet.analyse(buffer);
  for (const match of det) {
    if (match.confidence < MIN_CHARDET_MATCH) continue;
    const enc = resolveIconvEncoding(match.name);
    if (!enc) continue;
    return { text: iconv.decode(buffer, enc), sourceEncoding: enc };
  }
  return null;
}

/**
 * Decode subtitle bytes to a JavaScript string without assuming UTF-8.
 * @param {Buffer} buffer
 * @returns {{ text: string, sourceEncoding: string }}
 */
export function decodeBuffer(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    const body = stripUtf8Bom(buffer);
    const text = tryDecodeUtf8(body);
    if (text !== null) return { text, sourceEncoding: "utf-8-bom" };
  }

  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return { text: decodeUtf16LE(buffer.subarray(2)), sourceEncoding: "utf-16le-bom" };
  }

  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    return { text: decodeUtf16BE(buffer.subarray(2)), sourceEncoding: "utf-16be-bom" };
  }

  const asUtf8 = tryDecodeUtf8(buffer);
  if (asUtf8 !== null) return { text: asUtf8, sourceEncoding: "utf-8" };

  const fromChardet = decodeFromChardetCandidates(buffer);
  if (fromChardet) return fromChardet;

  const fallback = decodeByFallbackScan(buffer);
  if (fallback) return fallback;

  return {
    text: iconv.decode(buffer, "ISO-8859-1"),
    sourceEncoding: "ISO-8859-1",
  };
}

/** Write subtitles as UTF-8 (no BOM). */
export function encodeUtf8(text) {
  return Buffer.from(text, "utf8");
}
