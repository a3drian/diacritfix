/**
 * Romanian subtitle fixes: Latin-1/Windows mojibake (ªºþÞ…) plus ISO-8859-2 style ????.
 */
export const romanianPresetPairs = [
  { from: "\u00AA", to: "\u0218" }, // ª ? ?
  { from: "\u00BA", to: "\u0219" }, // º ? ?
  { from: "\u00FE", to: "\u021B" }, // þ ? ?
  { from: "\u00DE", to: "\u021A" }, // Þ ? ?
  { from: "\u00E3", to: "\u0103" }, // ã ? ?
  { from: "\u00C3", to: "\u0102" }, // Ã ? ?
  { from: "\u0162", to: "\u021A" }, // ? ? ? (Latin-2 / legacy)
  { from: "\u0163", to: "\u021B" }, // ? ? ?
  { from: "\u015E", to: "\u0218" }, // ? ? ?
  { from: "\u015F", to: "\u0219" }, // ? ? ?
];
