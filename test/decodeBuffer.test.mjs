import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeBuffer } from "../src/decodeBuffer.mjs";
import { mergeReplacementRules, replaceSrtText } from "../src/srtReplace.mjs";
import { romanianPresetPairs } from "../src/presets/romanianCp1250.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("decodeBuffer never throws on arbitrary bytes (falls back)", () => {
  const buf = Buffer.from([0xff, 0xfe, 0xfd, 0x80, 0x81]);
  assert.doesNotThrow(() => decodeBuffer(buf));
});

test("decodeBuffer + preset normalises MARŢIANUL from ISO-8859-2 byte 0xDE", () => {
  const buf = Buffer.concat([
    Buffer.from("1\n00:00:00,000 --> 00:00:01,000\nMAR", "latin1"),
    Buffer.from([0xde]),
    Buffer.from("IANUL\n\n", "latin1"),
  ]);
  const { text } = decodeBuffer(buf);
  const rules = mergeReplacementRules(romanianPresetPairs, []);
  const out = replaceSrtText(text, rules);
  assert.match(out, /MAR\u021aIANUL/u);
});

test("decodeBuffer reads sample_the-martian fixture without error", () => {
  const buf = readFileSync(join(root, "test/fixtures/sample_the-martian.srt"));
  assert.doesNotThrow(() => decodeBuffer(buf));
});
