import test from "node:test";
import assert from "node:assert/strict";
import { createBaselineVerificationRecord, baselineRangeStatus } from "../baseline-verification.js";

const valid = {
  baselineId:"base-1", studentId:"student-1", rangeIndex:0,
  range:{surah:"Al-Baqarah",start:1,end:10},
  assessment:{score:85,grade:"Jayyid Jiddan",passed:true},
  actorUid:"teacher-1", date:"2026-12-28"
};

test("creates an immutable verification attempt with normalized range",()=>{
  const record=createBaselineVerificationRecord(valid);
  assert.equal(record.range.surah,"al-baqarah");
  assert.equal(record.passed,true);
  assert.equal(Object.isFrozen(record),true);
});

test("rejects invalid IDs, range, date and inconsistent pass status",()=>{
  assert.throws(()=>createBaselineVerificationRecord({...valid,studentId:""}),/ID santri/);
  assert.throws(()=>createBaselineVerificationRecord({...valid,range:{surah:"",start:1,end:2}}),/Rentang/);
  assert.throws(()=>createBaselineVerificationRecord({...valid,date:"28-12-2026"}),/Tanggal/);
  assert.throws(()=>createBaselineVerificationRecord({...valid,assessment:{score:75,grade:"Jayyid",passed:true}}),/Status kelulusan/);
});

test("a passing attempt verifies a range and a failed retry does not revoke it",()=>{
  assert.equal(baselineRangeStatus([]),"unverified");
  assert.equal(baselineRangeStatus([{passed:false}]),"unverified");
  assert.equal(baselineRangeStatus([{passed:false},{passed:true}]),"verified");
  assert.equal(baselineRangeStatus([{passed:true},{passed:false}]),"verified");
});

test("rejects malformed attempt collections",()=>{
  assert.throws(()=>baselineRangeStatus(null),/daftar/);
});
