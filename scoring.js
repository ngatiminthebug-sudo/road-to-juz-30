/**
 * ROAD TO JUZ 30 — MEMORY TRACKER
 * Pure scoring engine. No Firebase or UI dependencies.
 */
export const ERROR_LEVEL = Object.freeze({ ringan: 1, sedang: 2, berat: 3 });
export const CORRECTION_MULTIPLIER = Object.freeze({
  mandiri: 0,
  isyarat: 1,
  tanpa_koreksi: 1.5,
  bantuan: 2,
});
export const FINAL_WEIGHTS = Object.freeze({ kelancaran: 0.25, gabungan: 0.45, pendukung: 0.30 });
export const COMBINED_WEIGHTS = Object.freeze({ makhraj: 0.40, sifat: 0.30, madThabii: 0.30 });

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * A corrected-by-self event contributes zero. Every other event must have a
 * known severity and correction condition. Keep one event per opportunity
 * per assessed component in the caller's data model.
 */
export function weightedError({ severity, correction }) {
  if (correction === "mandiri") return 0;
  const base = ERROR_LEVEL[severity];
  const multiplier = CORRECTION_MULTIPLIER[correction];
  if (base == null || multiplier == null) throw new TypeError("Tingkat atau kondisi kesalahan tidak dikenal.");
  return base * multiplier;
}

export function componentScore({ opportunities, errors = [] }) {
  if (!Number.isInteger(opportunities) || opportunities < 0) {
    throw new TypeError("Jumlah kesempatan harus bilangan bulat non-negatif.");
  }
  if (opportunities === 0) return null; // N/A
  const total = errors.reduce((sum, error) => sum + weightedError(error), 0);
  const score = 100 * (1 - total / (6 * opportunities));
  return clamp(score, 0, 100);
}

export function weightedAvailableScore(components, weights) {
  const available = Object.entries(weights).filter(([key]) => components[key] != null);
  if (available.length === 0) return null;
  const weightTotal = available.reduce((sum, [, weight]) => sum + weight, 0);
  return available.reduce((sum, [key, weight]) => sum + components[key] * weight / weightTotal, 0);
}

export function combinedScore({ makhraj, sifat, madThabii }) {
  return weightedAvailableScore({ makhraj, sifat, madThabii }, COMBINED_WEIGHTS);
}

export function finalScore({ kelancaran, gabungan, pendukung }) {
  return weightedAvailableScore({ kelancaran, gabungan, pendukung }, FINAL_WEIGHTS);
}

export function predicate(score) {
  if (score == null || !Number.isFinite(score)) return { label: "N/A", passed: null };
  if (score >= 90) return { label: "Mumtaz", passed: true };
  if (score >= 80) return { label: "Jayyid Jiddan", passed: true };
  if (score >= 70) return { label: "Jayyid", passed: false };
  if (score >= 60) return { label: "Maqbul", passed: false };
  return { label: "Dhaif", passed: false };
}

/**
 * Validates a session is restricted to one surah. Ranges are not merged:
 * gaps remain gaps and each range is independently assessable.
 */
export function validateSessionRanges(ranges) {
  if (!Array.isArray(ranges) || ranges.length === 0) throw new TypeError("Minimal satu rentang ayat diperlukan.");
  const normalized = ranges.map((range) => ({
    surah: String(range.surah ?? "").trim(),
    start: Number(range.start),
    end: Number(range.end),
  }));
  if (normalized.some((r) => !r.surah || !Number.isInteger(r.start) || !Number.isInteger(r.end) || r.start < 1 || r.end < r.start)) {
    throw new TypeError("Nama surah dan rentang ayat tidak valid.");
  }
  const surahs = new Set(normalized.map((r) => r.surah.toLocaleLowerCase("id-ID")));
  if (surahs.size !== 1) throw new TypeError("Satu sesi hanya boleh memuat satu surah.");
  for (let i = 0; i < normalized.length; i++) {
    for (let j = i + 1; j < normalized.length; j++) {
      const a = normalized[i], b = normalized[j];
      if (a.start <= b.end && b.start <= a.end) {
        throw new TypeError("Rentang ayat dalam satu sesi tidak boleh tumpang tindih atau duplikat.");
      }
    }
  }
  return normalized;
}
