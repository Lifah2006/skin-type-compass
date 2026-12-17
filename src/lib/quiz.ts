export type SkinKey = "normal" | "oily" | "dry" | "combination" | "sensitive";

export type QuizOption = {
  id: string;
  label: string;
  scores: Partial<Record<SkinKey, number>>;
};

export type QuizQuestion = {
  id: string;
  text: string;
  options: QuizOption[];
};

export const SKIN_KEYS: SkinKey[] = ["normal", "oily", "dry", "combination", "sensitive"];

// Urutan prioritas saat skor seri.
const TIE_ORDER: SkinKey[] = ["sensitive", "combination", "oily", "dry", "normal"];

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    text: "Bagaimana kondisi kulit wajah setelah mencuci muka?",
    options: [
      { id: "a", label: "Terasa nyaman, lembut, dan lembap", scores: { normal: 2 } },
      { id: "b", label: "Terasa kencang, kering, atau tertarik", scores: { dry: 2 } },
      { id: "c", label: "Bersih sebentar lalu cepat berminyak lagi", scores: { oily: 2 } },
      {
        id: "d",
        label: "Pipi terasa kencang, tetapi dahi dan hidung tetap berminyak",
        scores: { combination: 2 },
      },
      { id: "e", label: "Terasa perih, gatal, atau kemerahan", scores: { sensitive: 2 } },
    ],
  },
  {
    id: "q2",
    text: "Bagaimana kondisi kulit setelah beberapa jam tanpa menggunakan skincare?",
    options: [
      { id: "a", label: "Tetap seimbang, tidak kering dan tidak berminyak", scores: { normal: 2 } },
      { id: "b", label: "Mengilap di hampir seluruh wajah", scores: { oily: 2 } },
      { id: "c", label: "Kusam, kasar, atau mulai mengelupas", scores: { dry: 2 } },
      { id: "d", label: "Berminyak hanya di dahi, hidung, dan dagu", scores: { combination: 2 } },
      { id: "e", label: "Terasa gatal, panas, atau memerah", scores: { sensitive: 2 } },
    ],
  },
  {
    id: "q3",
    text: "Apakah wajah sering terlihat berminyak?",
    options: [
      { id: "a", label: "Hampir tidak pernah", scores: { dry: 1, normal: 1 } },
      { id: "b", label: "Kadang-kadang, terutama saat cuaca panas", scores: { normal: 2 } },
      { id: "c", label: "Sering, tetapi hanya di area tertentu", scores: { combination: 2 } },
      { id: "d", label: "Sangat sering, di seluruh wajah", scores: { oily: 2 } },
    ],
  },
  {
    id: "q4",
    text: "Apakah kulit sering terasa kering atau tertarik?",
    options: [
      { id: "a", label: "Tidak pernah", scores: { oily: 1, normal: 1 } },
      { id: "b", label: "Kadang-kadang, saat cuaca dingin atau ruangan ber-AC", scores: { normal: 2 } },
      { id: "c", label: "Sering, tetapi hanya di area pipi", scores: { combination: 2 } },
      { id: "d", label: "Sangat sering, di seluruh wajah", scores: { dry: 2 } },
    ],
  },
  {
    id: "q5",
    text: "Apakah pori-pori wajah terlihat besar?",
    options: [
      { id: "a", label: "Hampir tidak terlihat", scores: { dry: 1, normal: 1 } },
      { id: "b", label: "Terlihat kecil dan merata", scores: { normal: 2 } },
      { id: "c", label: "Besar hanya di area hidung dan dahi", scores: { combination: 2 } },
      { id: "d", label: "Besar dan terlihat jelas di seluruh wajah", scores: { oily: 2 } },
    ],
  },
  {
    id: "q6",
    text: "Apakah kulit mudah mengalami kemerahan atau iritasi?",
    options: [
      { id: "a", label: "Hampir tidak pernah", scores: { normal: 1 } },
      { id: "b", label: "Kadang-kadang, saat mencoba produk baru", scores: { sensitive: 1 } },
      { id: "c", label: "Sering, terutama setelah memakai produk tertentu", scores: { sensitive: 2 } },
      {
        id: "d",
        label: "Hampir selalu, termasuk karena cuaca, debu, atau gesekan",
        scores: { sensitive: 3 },
      },
    ],
  },
  {
    id: "q7",
    text: "Bagaimana kondisi kulit di area T-zone (dahi, hidung, dan dagu)?",
    options: [
      { id: "a", label: "Seimbang, sama seperti area wajah lainnya", scores: { normal: 2 } },
      { id: "b", label: "Lebih berminyak dibandingkan pipi", scores: { combination: 2 } },
      { id: "c", label: "Sangat berminyak, sama seperti seluruh wajah", scores: { oily: 2 } },
      { id: "d", label: "Kering atau bersisik", scores: { dry: 2 } },
      { id: "e", label: "Mudah memerah atau terasa perih", scores: { sensitive: 2 } },
    ],
  },
];

export function scoreAnswers(answers: Record<string, string>): {
  result: SkinKey;
  scores: Record<SkinKey, number>;
} {
  const scores: Record<SkinKey, number> = {
    normal: 0,
    oily: 0,
    dry: 0,
    combination: 0,
    sensitive: 0,
  };
  for (const question of QUESTIONS) {
    const option = question.options.find((o) => o.id === answers[question.id]);
    if (!option) continue;
    for (const key of SKIN_KEYS) {
      scores[key] += option.scores[key] ?? 0;
    }
  }
  let result: SkinKey = "normal";
  let best = -1;
  for (const key of TIE_ORDER) {
    if (scores[key] > best) {
      best = scores[key];
      result = key;
    }
  }
  return { result, scores };
}

export const SKIN_NAMES: Record<SkinKey, string> = {
  normal: "Normal Skin",
  oily: "Oily Skin",
  dry: "Dry Skin",
  combination: "Combination Skin",
  sensitive: "Sensitive Skin",
};
