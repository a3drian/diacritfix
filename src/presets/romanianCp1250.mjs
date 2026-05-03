/**
 * Romanian subtitle fixes: wrong glyphs -> standard Romanian comma-below letters.
 *
 * Mojibake (legacy bytes read as Latin-1-style Unicode):
 *   \u00AA \u00BA \u00FE \u00DE \u00E3 \u00C3
 * ISO-8859-2 / Latin-2 legacy Romanian forms:
 *   \u0162 \u0163 \u015E \u015F
 *
 * Targets (correct Romanian): \u0218 \u0219 \u021A \u021B \u0103 \u0102
 *   (\u0218/\u0219 = S/s comma-below, \u021A/\u021B = T/t comma-below, \u0103/\u0102 = a/A breve)
 */
export const romanianPresetPairs = [
  { from: "\u00AA", to: "\u0218" }, // \u00AA -> \u0218   feminine ordinal indicator -> S comma-below
  { from: "\u00BA", to: "\u0219" }, // \u00BA -> \u0219   masculine ordinal indicator -> s comma-below
  { from: "\u00FE", to: "\u021B" }, // \u00FE -> \u021B   Latin small letter thorn -> t comma-below
  { from: "\u00DE", to: "\u021A" }, // \u00DE -> \u021A   Latin capital letter thorn -> T comma-below
  { from: "\u00E3", to: "\u0103" }, // \u00E3 -> \u0103   a with tilde -> a with breve
  { from: "\u00C3", to: "\u0102" }, // \u00C3 -> \u0102   A with tilde -> A with breve
  { from: "\u0162", to: "\u021A" }, // \u0162 -> \u021A   T with cedilla -> T comma-below (Latin-2 legacy)
  { from: "\u0163", to: "\u021B" }, // \u0163 -> \u021B   t with cedilla -> t comma-below
  { from: "\u015E", to: "\u0218" }, // \u015E -> \u0218   S with cedilla -> S comma-below
  { from: "\u015F", to: "\u0219" }, // \u015F -> \u0219   s with cedilla -> s comma-below
];
