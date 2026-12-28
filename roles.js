export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  TEACHER: "pengajar",
  STUDENT: "santri"
});

export function normalizeRoleProfile(uid, data) {
  if (!uid || !data || typeof data !== "object") throw new TypeError("Profil role tidak valid.");
  if (![ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.STUDENT].includes(data.role)) {
    throw new TypeError("Role akun tidak dikenal.");
  }
  if (data.active !== true) throw new Error("Akun dinonaktifkan.");
  if (data.role === ROLES.STUDENT && (typeof data.studentId !== "string" || !data.studentId)) {
    throw new TypeError("Akun santri harus terhubung dengan studentId.");
  }
  return Object.freeze({
    uid,
    role: data.role,
    active: true,
    studentId: data.role === ROLES.STUDENT ? data.studentId : null,
    displayName: String(data.displayName || "")
  });
}

export function canManageStudents(role) {
  return role === ROLES.SUPER_ADMIN || role === ROLES.TEACHER;
}
export function canExportBackup(role) {
  return role === ROLES.SUPER_ADMIN;
}
export function canAssess(role) {
  return role === ROLES.SUPER_ADMIN || role === ROLES.TEACHER;
}
export function canViewOwnRecords(role) {
  return role === ROLES.STUDENT;
}
