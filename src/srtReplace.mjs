function detectEOL(s) {
  return s.includes("\r\n") ? "\r\n" : "\n";
}

/** @param {{ from: string, to: string }[]} rules longest-first */
function applyReplacementRules(text, rules) {
  let out = text;
  for (const { from, to } of rules) {
    if (from.length === 0) continue;
    out = out.split(from).join(to);
  }
  return out;
}

/**
 * Merge preset + optional JSON pairs; later entries win for the same `from`.
 * Rules sorted by `from.length` descending.
 */
export function mergeReplacementRules(presetPairs, extraPairs) {
  const map = new Map();
  for (const p of presetPairs) map.set(p.from, p.to);
  for (const p of extraPairs) map.set(p.from, p.to);
  const merged = [...map.entries()].map(([from, to]) => ({ from, to }));
  merged.sort((a, b) => b.from.length - a.from.length);
  return merged;
}

export function parseMapJson(jsonText) {
  const data = JSON.parse(jsonText);
  if (Array.isArray(data)) {
    return data.map((row) => {
      if (row && typeof row.from === "string" && typeof row.to === "string") {
        return { from: row.from, to: row.to };
      }
      throw new Error('Map array entries must be { "from": "...", "to": "..." }');
    });
  }
  if (data && typeof data === "object") {
    return Object.entries(data).map(([from, to]) => {
      if (typeof to !== "string") {
        throw new Error("Map object values must be strings");
      }
      return { from, to };
    });
  }
  throw new Error("Map JSON must be an array or object");
}

/**
 * Apply replacement rules only to SRT cue text lines (not index or timestamp lines).
 */
export function replaceSrtText(s, rules) {
  const eol = detectEOL(s);
  const blocks = s.split(/\r?\n\r?\n/);
  const outBlocks = [];

  for (let i = 0; i < blocks.length; i++) {
    let block = blocks[i];
    const isLast = i === blocks.length - 1;
    if (isLast && block === "") continue;

    const lines = block.split(/\r?\n/);
    if (lines.length >= 2 && lines[1].includes("-->")) {
      const head = lines.slice(0, 2);
      const tail = lines.slice(2).map((line) => applyReplacementRules(line, rules));
      block = [...head, ...tail].join(eol);
    }
    outBlocks.push(block);
  }

  return outBlocks.join(eol + eol);
}
