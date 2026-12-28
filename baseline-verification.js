/**
 * Baseline verification records are immutable attempts.
 * The baseline itself remains the original, unverified memorization snapshot.
 */
export function normalizeRangeKey(range) {
  if (!range || typeof range.surah !== "string") throw new TypeError("Rentang baseline tidak valid.");
  const surah = range.surah.trim().toLocaleLowerCase("id-ID");
  const start = Number(range.start);
  const end = Number(range.end);
  if (!surah || !Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
    throw new TypeError("Rentang baseline tidak valid.");
  }
  return { surah, start, end };
}

export function createBaselineVerificationRecord({
  baselineId, studentId, rangeIndex, range, assessment, actorUid, date
}) {
  if (typeof baselineId !== "string" || !baselineId) throw new TypeError("ID baseline wajib diisi.");
  if (typeof studentId !== "string" || !studentId) throw new TypeError("ID santri wajib diisi.");
  if (!Number.isInteger(rangeIndex) || rangeIndex < 0) throw new TypeError("Indeks rentang tidak valid.");
  if (typeof actorUid !== "string" || !actorUid) throw new TypeError("ID penilai wajib diisi.");
  if (typeof date !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date) || Number.isNaN(Date.parse(date + "T00:00:00"))) {
    throw new TypeError("Tanggal verifikasi tidak valid.");
  }
  const normalizedRange = normalizeRangeKey(range);
  if (!assessment || !Number.isFinite(assessment.score) || assessment.score < 0 || assessment.score > 100) {
    throw new TypeError("Nilai verifikasi tidak valid.");
  }
  if (typeof assessment.grade !== "string" || !assessment.grade) throw new TypeError("Predikat verifikasi wajib diisi.");
  if (typeof assessment.passed !== "boolean" || assessment.passed !== (assessment.score >= 80)) {
    throw new TypeError("Status kelulusan tidak sesuai dengan nilai.");
  }
  return Object.freeze({
    baselineId, studentId, rangeIndex, range: normalizedRange,
    score: assessment.score, grade: assessment.grade, passed: assessment.passed,
    date, createdBy: actorUid
  });
}

/**
 * A range remains verified once any valid attempt passes. Failed retries are
 * retained as history and never downgrade an already verified range.
 */
export function baselineRangeStatus(attempts = []) {
  if (!Array.isArray(attempts)) throw new TypeError("Riwayat verifikasi harus berupa daftar.");
  return attempts.some(attempt => attempt && attempt.passed === true) ? "verified" : "unverified";
}
