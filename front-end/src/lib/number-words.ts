/**
 * Integer → Persian words. Used under money fields ("۱,۲۰۰,۰۰۰" →
 * "یک میلیون و دویست هزار تومان"). Covers magnitudes up to a trillion-plus
 * via the standard Persian scale words. Amounts are whole Toman (integers),
 * so fractional input is floored.
 */

const YEKAN = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const DAH = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
];
const DAHGAN = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const SADGAN = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
const SCALE = ["", "هزار", "میلیون", "میلیارد", "بیلیون", "بیلیارد", "تریلیون"];

function threeDigitsToWords(value: number): string {
  const parts: string[] = [];

  const hundreds = Math.floor(value / 100);
  if (hundreds > 0) parts.push(SADGAN[hundreds]);

  const remainder = value % 100;
  if (remainder >= 10 && remainder < 20) {
    parts.push(DAH[remainder - 10]);
  } else {
    const tens = Math.floor(remainder / 10);
    const ones = remainder % 10;
    if (tens > 0) parts.push(DAHGAN[tens]);
    if (ones > 0) parts.push(YEKAN[ones]);
  }

  return parts.join(" و ");
}

/** Convert a whole number to its Persian words (e.g. 1200000 → "یک میلیون و دویست هزار"). */
export function numberToPersianWords(value: number): string {
  if (!Number.isFinite(value)) return "";

  const rounded = Math.trunc(value);
  if (rounded === 0) return "صفر";

  const sign = rounded < 0 ? "منفی " : "";
  let rest = Math.abs(rounded);

  const groups: number[] = [];
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }

  const words: string[] = [];
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index];
    if (group === 0) continue;

    const groupWords = threeDigitsToWords(group);
    const scale = SCALE[index];
    words.push(scale ? `${groupWords} ${scale}` : groupWords);
  }

  return sign + words.join(" و ");
}

/** Convert an integer Toman amount to words with the unit (e.g. "… تومان"). */
export function tomanToWords(value: number): string {
  return `${numberToPersianWords(value)} تومان`;
}
