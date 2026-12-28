import { componentScore, combinedScore, finalScore, predicate } from "./scoring.js";

export const ASSESSMENT_COMPONENTS = Object.freeze([
  "kelancaran", "makhraj", "sifat", "madThabii", "pendukung"
]);

/**
 * Input shape:
 * {
 *   kelancaran: { opportunities: 20, errors: [{severity:"ringan", correction:"isyarat"}] },
 *   makhraj: { opportunities: 12, errors: [] }, ...
 * }
 * Each error entry represents one observed error event, not an error total.
 */
export function calculateAssessment(input) {
  if (!input || typeof input !== "object") throw new TypeError("Data penilaian tidak valid.");
  const scores = {};
  for (const key of ASSESSMENT_COMPONENTS) {
    const item = input[key];
    if (!item) throw new TypeError(`Komponen ${key} belum diisi.`);
    scores[key] = componentScore(item);
  }
  const gabungan = combinedScore({
    makhraj: scores.makhraj,
    sifat: scores.sifat,
    madThabii: scores.madThabii
  });
  const akhir = finalScore({
    kelancaran: scores.kelancaran,
    gabungan,
    pendukung: scores.pendukung
  });
  return {
    components: scores,
    gabungan,
    final: akhir,
    predicate: predicate(akhir),
    passed: akhir == null ? null : akhir >= 80
  };
}
