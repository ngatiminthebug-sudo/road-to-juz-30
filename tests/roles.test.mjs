import test from "node:test";
import assert from "node:assert/strict";
import { ROLES, normalizeRoleProfile, canManageStudents, canExportBackup, canAssess } from "../roles.js";

test("valid active teacher profile is normalized",()=>{
  assert.equal(normalizeRoleProfile("u1",{role:"pengajar",active:true}).role,ROLES.TEACHER);
});
test("student must have a stable studentId",()=>{
  assert.throws(()=>normalizeRoleProfile("u2",{role:"santri",active:true}),/studentId/);
  assert.equal(normalizeRoleProfile("u2",{role:"santri",active:true,studentId:"s-1"}).studentId,"s-1");
});
test("inactive and unknown roles are rejected",()=>{
  assert.throws(()=>normalizeRoleProfile("u1",{role:"pengajar",active:false}),/dinonaktifkan/);
  assert.throws(()=>normalizeRoleProfile("u1",{role:"owner",active:true}),/tidak dikenal/);
});
test("permission helpers enforce admin-only backup",()=>{
  assert.equal(canManageStudents(ROLES.TEACHER),true);
  assert.equal(canAssess(ROLES.TEACHER),true);
  assert.equal(canExportBackup(ROLES.TEACHER),false);
  assert.equal(canExportBackup(ROLES.SUPER_ADMIN),true);
});
