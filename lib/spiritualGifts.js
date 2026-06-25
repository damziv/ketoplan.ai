// lib/spiritualGifts.js
// Language-independent scoring engine for the Spiritual Gifts Test.
//
// IMPORTANT: This file holds ONLY the scoring metadata (which option maps to
// which gift). The display text for every question/option lives in the locale
// files (public/locales/<lang>/quiz.json) and is matched purely by INDEX.
// That is why the quiz must store the selected OPTION INDEX (not the translated
// text) in sessions.quiz_answers — so scoring is identical in every language.

// The five gift archetypes (keys are stable; names come from locale `success.gifts.<key>.name`)
export const GIFTS = ['shepherd', 'teacher', 'encourager', 'servantLeader', 'intercessor'];

// Single source of truth for the price (display + Stripe amount).
// Name-your-price model: user picks an amount (no free option). `defaultCents`
// is the preselected/suggested amount; `minCents` is the floor.
export const PRICE = {
  amountCents: 699, // default/suggested charged amount in EUR cents
  defaultCents: 699,
  minCents: 100, // €1 floor
  maxCents: 100000, // €1000 ceiling (typo/abuse guard)
  presets: [
    { cents: 300, label: '€3' },
    { cents: 699, label: '€6.99' },
    { cents: 1200, label: '€12' },
  ],
  display: '€6.99',
  anchorDisplay: '€19.99',
  currency: 'eur',
  value: 6.99, // fallback for the Meta Pixel Purchase event
};

// cents -> "€6.99" / "€3" (trims .00)
export function formatEuros(cents) {
  const euros = (Number(cents) || 0) / 100;
  return Number.isInteger(euros) ? `€${euros}` : `€${euros.toFixed(2)}`;
}

const SCENARIO_WEIGHT = 2; // points awarded for a chosen scenario option
const SCALE_WEIGHTS = [3, 2, 1, 0]; // "That's me" → "Rarely" (option index 0..3)

// 20 questions. Order here MUST match the `questions` array order in quiz.json.
// - scenario: 4 options, each tagged with the gift it scores for.
// - scale: a single-gift self-rating; the 4 options are the same scale labels
//   in every scale question (see quiz.json `scaleOptions`).
export const QUESTIONS = [
  { type: 'scenario', options: ['shepherd', 'intercessor', 'encourager', 'servantLeader'] }, // 1
  { type: 'scenario', options: ['teacher', 'encourager', 'shepherd', 'intercessor'] },       // 2
  { type: 'scale', gift: 'intercessor' },                                                    // 3
  { type: 'scenario', options: ['encourager', 'teacher', 'servantLeader', 'shepherd'] },     // 4
  { type: 'scenario', options: ['servantLeader', 'teacher', 'shepherd', 'intercessor'] },    // 5
  { type: 'scale', gift: 'teacher' },                                                         // 6
  { type: 'scenario', options: ['shepherd', 'intercessor', 'servantLeader', 'encourager'] }, // 7
  { type: 'scenario', options: ['intercessor', 'teacher', 'encourager', 'servantLeader'] },  // 8
  { type: 'scale', gift: 'encourager' },                                                      // 9
  { type: 'scenario', options: ['servantLeader', 'shepherd', 'teacher', 'intercessor'] },    // 10
  { type: 'scenario', options: ['teacher', 'encourager', 'shepherd', 'intercessor'] },       // 11
  { type: 'scale', gift: 'shepherd' },                                                        // 12
  { type: 'scenario', options: ['servantLeader', 'intercessor', 'teacher', 'shepherd'] },    // 13
  { type: 'scenario', options: ['encourager', 'servantLeader', 'intercessor', 'teacher'] },  // 14
  { type: 'scale', gift: 'servantLeader' },                                                   // 15
  { type: 'scenario', options: ['teacher', 'shepherd', 'intercessor', 'encourager'] },       // 16
  { type: 'scenario', options: ['teacher', 'intercessor', 'shepherd', 'servantLeader'] },    // 17
  { type: 'scenario', options: ['intercessor', 'teacher', 'encourager', 'servantLeader'] },  // 18
  { type: 'scenario', options: ['shepherd', 'encourager', 'intercessor', 'servantLeader'] }, // 19
  { type: 'scenario', options: ['teacher', 'shepherd', 'encourager', 'servantLeader'] },     // 20
];

// Precompute the maximum points each gift can possibly earn, so we can rank by
// percentage of each gift's own ceiling (fairer when coverage is uneven).
function computeMaxByGift() {
  const max = Object.fromEntries(GIFTS.map((g) => [g, 0]));
  for (const q of QUESTIONS) {
    if (q.type === 'scale') {
      max[q.gift] += SCALE_WEIGHTS[0];
    } else {
      // Only one option can be chosen, so the most a single gift can gain from
      // this question is SCENARIO_WEIGHT (if that gift appears among the options).
      for (const g of new Set(q.options)) {
        max[g] += SCENARIO_WEIGHT;
      }
    }
  }
  return max;
}

const MAX_BY_GIFT = computeMaxByGift();

// answers shape (from Supabase sessions.quiz_answers): { "1": [optionIndex], "2": [optionIndex], ... }
// Keys are 1-based question numbers (strings); value is an array whose first
// element is the chosen option index.
export function scoreGifts(answers = {}) {
  const raw = Object.fromEntries(GIFTS.map((g) => [g, 0]));

  QUESTIONS.forEach((q, i) => {
    const key = String(i + 1);
    const picked = answers?.[key];
    const idx = Array.isArray(picked) ? Number(picked[0]) : Number(picked);
    if (!Number.isInteger(idx)) return;

    if (q.type === 'scale') {
      raw[q.gift] += SCALE_WEIGHTS[idx] ?? 0;
    } else {
      const gift = q.options[idx];
      if (gift) raw[gift] += SCENARIO_WEIGHT;
    }
  });

  const ranked = GIFTS.map((g) => ({
    gift: g,
    score: raw[g],
    pct: MAX_BY_GIFT[g] ? Math.round((raw[g] / MAX_BY_GIFT[g]) * 100) : 0,
  })).sort((a, b) => b.pct - a.pct || b.score - a.score || GIFTS.indexOf(a.gift) - GIFTS.indexOf(b.gift));

  const answeredCount = QUESTIONS.reduce((n, _q, i) => {
    const v = answers?.[String(i + 1)];
    const idx = Array.isArray(v) ? Number(v[0]) : Number(v);
    return n + (Number.isInteger(idx) ? 1 : 0);
  }, 0);

  return {
    ranked,
    primary: ranked[0]?.gift || GIFTS[0],
    secondary: ranked[1]?.gift || GIFTS[1],
    answeredCount,
    complete: answeredCount >= QUESTIONS.length,
  };
}

export const QUESTION_COUNT = QUESTIONS.length;
