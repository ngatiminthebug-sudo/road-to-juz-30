/**
 * Stable student identity helpers.
 * Existing Firestore document IDs must be preserved during migration.
 */
export function createStudentRecord({ id, name, active = true, createdAt = null }) {
  const cleanName = String(name ?? "").trim();
  if (!cleanName) throw new TypeError("Nama santri wajib diisi.");
  const stableId = id || globalThis.crypto?.randomUUID?.();
  if (!stableId) throw new Error("ID permanen tidak dapat dibuat pada lingkungan ini.");
  return { id: stableId, name: cleanName, active: Boolean(active), createdAt };
}

export function renameStudent(student, nextName) {
  if (!student?.id) throw new TypeError("ID santri tidak ditemukan.");
  const cleanName = String(nextName ?? "").trim();
  if (!cleanName) throw new TypeError("Nama santri wajib diisi.");
  return { ...student, name: cleanName };
}

export function deactivateStudent(student) {
  if (!student?.id) throw new TypeError("ID santri tidak ditemukan.");
  return { ...student, active: false };
}

export function reactivateStudent(student) {
  if (!student?.id) throw new TypeError("ID santri tidak ditemukan.");
  return { ...student, active: true };
}
