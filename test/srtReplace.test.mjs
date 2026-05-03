import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { replaceSrtText, mergeReplacementRules } from "../src/srtReplace.mjs";
import { romanianPresetPairs } from "../src/presets/romanianCp1250.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

test("Romanian preset replaces only cue text lines", () => {
  const input = readFileSync(join(__dirname, "fixtures/preset-sample.srt"), "utf8");
  const rules = mergeReplacementRules(romanianPresetPairs, []);
  const out = replaceSrtText(input, rules);

  const blocks = out.split(/\r?\n\r?\n/).filter((b) => b.length > 0);
  assert.equal(blocks.length, 2);

  const firstLines = blocks[0].split(/\r?\n/);
  assert.equal(firstLines[0], "1");
  assert.equal(firstLines[1], "00:00:01,000 --> 00:00:02,000");
  assert.equal(firstLines[2], "ȘșțȚăĂ âÂîÎ");

  const secondLines = blocks[1].split(/\r?\n/);
  assert.equal(secondLines[0], "2");
  assert.equal(secondLines[1], "00:00:03,000 --> 00:00:04,000");
  assert.equal(secondLines[2], "Second șline țhere");
});

test("mergeReplacementRules: later pair overrides preset for same `from`", () => {
  const rules = mergeReplacementRules(romanianPresetPairs, [{ from: "ã", to: "X" }]);
  const out = replaceSrtText("1\n00:00:00,000 --> 00:00:01,000\nã\n", rules);
  assert.match(out, /X/);
  assert.doesNotMatch(out, /ă/);
});
