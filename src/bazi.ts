// Bazi (八字 / Four Pillars of Destiny) engine.
// We lean on `lunar-javascript` for the heavy astronomical lifting (solar terms,
// the sexagenary day count, late-night 子时 handling) and layer an English,
// Gen-Z-friendly interpretation model on top.
import { Solar } from "lunar-javascript";

export type Element = "Wood" | "Fire" | "Earth" | "Metal" | "Water";
export type Polarity = "Yang" | "Yin";

export interface Stem {
  cn: string;
  pinyin: string;
  element: Element;
  polarity: Polarity;
}

export interface Branch {
  cn: string;
  pinyin: string;
  element: Element;
  polarity: Polarity;
  zodiac: string;
  zodiacEmoji: string;
}

export interface Pillar {
  label: "Year" | "Month" | "Day" | "Hour";
  stem: Stem;
  branch: Branch;
}

export interface Chart {
  pillars: Pillar[];
  dayMaster: Stem; // the Day stem — "you"
  zodiac: string;
  zodiacEmoji: string;
  elementCounts: Record<Element, number>;
  dominant: Element;
  weakest: Element;
  missing: Element[];
  solarTimeUsed: Date;
  correctionMinutes: number;
}

const STEMS: Record<string, Stem> = {
  甲: { cn: "甲", pinyin: "Jiǎ", element: "Wood", polarity: "Yang" },
  乙: { cn: "乙", pinyin: "Yǐ", element: "Wood", polarity: "Yin" },
  丙: { cn: "丙", pinyin: "Bǐng", element: "Fire", polarity: "Yang" },
  丁: { cn: "丁", pinyin: "Dīng", element: "Fire", polarity: "Yin" },
  戊: { cn: "戊", pinyin: "Wù", element: "Earth", polarity: "Yang" },
  己: { cn: "己", pinyin: "Jǐ", element: "Earth", polarity: "Yin" },
  庚: { cn: "庚", pinyin: "Gēng", element: "Metal", polarity: "Yang" },
  辛: { cn: "辛", pinyin: "Xīn", element: "Metal", polarity: "Yin" },
  壬: { cn: "壬", pinyin: "Rén", element: "Water", polarity: "Yang" },
  癸: { cn: "癸", pinyin: "Guǐ", element: "Water", polarity: "Yin" },
};

const BRANCHES: Record<string, Branch> = {
  子: { cn: "子", pinyin: "Zǐ", element: "Water", polarity: "Yang", zodiac: "Rat", zodiacEmoji: "🐀" },
  丑: { cn: "丑", pinyin: "Chǒu", element: "Earth", polarity: "Yin", zodiac: "Ox", zodiacEmoji: "🐂" },
  寅: { cn: "寅", pinyin: "Yín", element: "Wood", polarity: "Yang", zodiac: "Tiger", zodiacEmoji: "🐅" },
  卯: { cn: "卯", pinyin: "Mǎo", element: "Wood", polarity: "Yin", zodiac: "Rabbit", zodiacEmoji: "🐇" },
  辰: { cn: "辰", pinyin: "Chén", element: "Earth", polarity: "Yang", zodiac: "Dragon", zodiacEmoji: "🐉" },
  巳: { cn: "巳", pinyin: "Sì", element: "Fire", polarity: "Yin", zodiac: "Snake", zodiacEmoji: "🐍" },
  午: { cn: "午", pinyin: "Wǔ", element: "Fire", polarity: "Yang", zodiac: "Horse", zodiacEmoji: "🐎" },
  未: { cn: "未", pinyin: "Wèi", element: "Earth", polarity: "Yin", zodiac: "Goat", zodiacEmoji: "🐐" },
  申: { cn: "申", pinyin: "Shēn", element: "Metal", polarity: "Yang", zodiac: "Monkey", zodiacEmoji: "🐒" },
  酉: { cn: "酉", pinyin: "Yǒu", element: "Metal", polarity: "Yin", zodiac: "Rooster", zodiacEmoji: "🐓" },
  戌: { cn: "戌", pinyin: "Xū", element: "Earth", polarity: "Yang", zodiac: "Dog", zodiacEmoji: "🐕" },
  亥: { cn: "亥", pinyin: "Hài", element: "Water", polarity: "Yin", zodiac: "Pig", zodiacEmoji: "🐖" },
};

// Hidden stems inside each branch — used to make the element balance richer and
// more accurate than just counting the eight visible characters.
const HIDDEN_STEMS: Record<string, string[]> = {
  子: ["癸"],
  丑: ["己", "癸", "辛"],
  寅: ["甲", "丙", "戊"],
  卯: ["乙"],
  辰: ["戊", "乙", "癸"],
  巳: ["丙", "戊", "庚"],
  午: ["丁", "己"],
  未: ["己", "丁", "乙"],
  申: ["庚", "壬", "戊"],
  酉: ["辛"],
  戌: ["戊", "辛", "丁"],
  亥: ["壬", "甲"],
};

export const ELEMENTS: Element[] = ["Wood", "Fire", "Earth", "Metal", "Water"];

export interface BirthInput {
  // Wall-clock local birth datetime (as it would have read on a clock there).
  year: number;
  month: number; // 1-12
  day: number;
  hour: number; // 0-23
  minute: number;
  // Geography for true-solar-time correction.
  longitude: number; // east positive
  timezoneOffset: number; // hours from UTC, e.g. -5, +8, +5.5
  applySolarCorrection: boolean;
}

// Equation of time (minutes) — accounts for Earth's elliptical orbit & axial tilt.
function equationOfTime(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const date = Date.UTC(year, month - 1, day);
  const n = Math.floor((date - start) / 86400000); // day of year
  const b = (2 * Math.PI * (n - 81)) / 364;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

function countElements(pillars: Pillar[]): Record<Element, number> {
  const counts: Record<Element, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  for (const p of pillars) {
    // Visible stem and branch each carry full weight.
    counts[p.stem.element] += 1;
    counts[p.branch.element] += 1;
    // Hidden stems add nuance at reduced weight (main + minor roots).
    const hidden = HIDDEN_STEMS[p.branch.cn] ?? [];
    hidden.forEach((h, i) => {
      const el = STEMS[h].element;
      counts[el] += i === 0 ? 0.5 : 0.2;
    });
  }
  // Round to one decimal for display sanity.
  for (const e of ELEMENTS) counts[e] = Math.round(counts[e] * 10) / 10;
  return counts;
}

export function computeChart(input: BirthInput): Chart {
  let correctionMinutes = 0;
  if (input.applySolarCorrection) {
    const standardMeridian = input.timezoneOffset * 15;
    const longitudeCorrection = (input.longitude - standardMeridian) * 4; // 4 min / degree
    const eot = equationOfTime(input.year, input.month, input.day);
    correctionMinutes = Math.round(longitudeCorrection + eot);
  }

  // Apply the correction to the wall-clock time.
  const base = new Date(input.year, input.month - 1, input.day, input.hour, input.minute, 0);
  const corrected = new Date(base.getTime() + correctionMinutes * 60000);

  const solar = Solar.fromYmdHms(
    corrected.getFullYear(),
    corrected.getMonth() + 1,
    corrected.getDate(),
    corrected.getHours(),
    corrected.getMinutes(),
    0,
  );
  const ec = solar.getLunar().getEightChar();

  const make = (label: Pillar["label"], gan: string, zhi: string): Pillar => ({
    label,
    stem: STEMS[gan],
    branch: BRANCHES[zhi],
  });

  const pillars: Pillar[] = [
    make("Year", ec.getYearGan(), ec.getYearZhi()),
    make("Month", ec.getMonthGan(), ec.getMonthZhi()),
    make("Day", ec.getDayGan(), ec.getDayZhi()),
    make("Hour", ec.getTimeGan(), ec.getTimeZhi()),
  ];

  const dayPillar = pillars[2];
  const counts = countElements(pillars);

  const sorted = [...ELEMENTS].sort((a, b) => counts[b] - counts[a]);
  const missing = ELEMENTS.filter((e) => counts[e] === 0);

  return {
    pillars,
    dayMaster: dayPillar.stem,
    zodiac: pillars[0].branch.zodiac,
    zodiacEmoji: pillars[0].branch.zodiacEmoji,
    elementCounts: counts,
    dominant: sorted[0],
    weakest: sorted[sorted.length - 1],
    missing,
    solarTimeUsed: corrected,
    correctionMinutes,
  };
}
