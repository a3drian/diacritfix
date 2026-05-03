#!/usr/bin/env node
import { readFileSync, writeFileSync, unlinkSync, renameSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { randomBytes } from "node:crypto";
import { decodeBuffer, encodeUtf8 } from "./decodeBuffer.mjs";
import { mergeReplacementRules, replaceSrtText } from "./srtReplace.mjs";
import { romanianPresetPairs } from "./presets/romanianCp1250.mjs";

function atomicWriteFile(destPath, buffer) {
  const dir = dirname(destPath);
  const tmp = join(dir, `.${basename(destPath)}.${randomBytes(8).toString("hex")}.tmp`);
  writeFileSync(tmp, buffer);
  try {
    renameSync(tmp, destPath);
  } catch (err) {
    const retry =
      process.platform === "win32" &&
      (err.code === "EPERM" || err.code === "EEXIST" || err.code === "EBUSY");
    if (!retry) {
      try {
        unlinkSync(tmp);
      } catch {
        /* ignore */
      }
      throw err;
    }
    try {
      unlinkSync(destPath);
    } catch (e) {
      if (e.code !== "ENOENT") {
        try {
          unlinkSync(tmp);
        } catch {
          /* ignore */
        }
        throw e;
      }
    }
    renameSync(tmp, destPath);
  }
}

function main() {
  const inputPath = process.argv[2];
  if (!inputPath || process.argv.length > 3) {
    console.error("Usage: fix-srt <file.srt>");
    process.exitCode = 1;
    return;
  }

  const rules = mergeReplacementRules(romanianPresetPairs, []);

  let buffer;
  try {
    buffer = readFileSync(inputPath);
  } catch (e) {
    console.error(`Cannot read input: ${e.message}`);
    process.exitCode = 1;
    return;
  }

  const { text } = decodeBuffer(buffer);
  const transformed = replaceSrtText(text, rules);
  const outBuffer = encodeUtf8(transformed);

  try {
    atomicWriteFile(inputPath, outBuffer);
  } catch (e) {
    console.error(`Cannot write output: ${e.message}`);
    process.exitCode = 1;
  }
}

main();
