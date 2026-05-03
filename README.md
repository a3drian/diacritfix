# Diacritfix

Small Node.js tool that **detects encoding**, **normalises** Romanian letters in subtitle **cue text**, and writes the file back as **UTF-8** under the **same path** (via a temporary file and rename).

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer

## Install

```bash
npm install
```

Optional global CLI name on your PATH (from this directory):

```bash
npm link
```

That exposes the **`fix-srt`** command (see [`package.json`](package.json) `"bin"`).

## Usage

### Command line

```bash
node src/cli.mjs path/to/subtitles.srt
```

After `npm link`:

```bash
fix-srt path/to/subtitles.srt
```

The programme **overwrites the given file**. Make a copy first if you need the original bytes unchanged.

### Windows (drag and drop)

Double-click is not enough—you must drop a file onto the batch script:

1. Drag an `.srt` file onto **[`fix-srt.bat`](fix-srt.bat)** in this repo (same folder as `src`).
2. **`node`** must be on your PATH (same as running from Command Prompt).
3. The script switches to its own directory so `src\cli.mjs` resolves correctly.
4. On success it prints a short confirmation and **`pause`**s so the window stays open; on failure it **`pause`**s so you can read the error.

## Behaviour

1. **Read** the `.srt` as raw bytes (no UTF-8 assumption).
2. **Decode**: BOM handling (UTF-8 / UTF-16 LE·BE), strict UTF-8 when valid, then [`chardet`](https://www.npmjs.com/package/chardet) matches plus fallbacks (`windows-1250`, `ISO-8859-2`, `windows-1252`, `ISO-8859-1`), with a final safe decode so arbitrary binary still yields text.
3. **Replace** only **subtitle text lines** (lines after each `-->` timestamp line). Cue numbers and timestamps are left as-is.
4. **Write** UTF-8 without BOM back to the same filename.

## Romanian character mappings

| From | To |
|------|-----|
| ª (U+00AA) | Ș (U+0218) |
| º (U+00BA) | ș (U+0219) |
| þ (U+00FE) | ț (U+021B) |
| Þ (U+00DE) | Ț (U+021A) |
| ã (U+00E3) | ă (U+0103) |
| Ã (U+00C3) | Ă (U+0102) |
| Ţ (U+0162) | Ț (U+021A) |
| ţ (U+0163) | ț (U+021B) |
| Ş (U+015E) | Ș (U+0218) |
| ş (U+015F) | ș (U+0219) |

These cover common Latin-1 mojibake and ISO-8859-2–style Romanian subtitles.

## Tests

```bash
npm test
```
