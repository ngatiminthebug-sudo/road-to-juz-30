import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  initializeTestEnvironment, assertSucceeds, assertFails
} from "@firebase/rules-unit-testing";
import { doc, collection, setDoc, updateDoc, deleteDoc, runTransaction, getDoc, getDocs, query, where } from "firebase/firestore";

const projectId = "road-to-juz-30-rules-test";
const adminUid = "lpmAuUbqnMa6ybkBMD5EbRKTOwg1";
const teacherUid = "teacher-test-uid-000000000001";
let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId,
    firestore: { rules: fs.readFileSync("firestore.rules", "utf8") }
  });
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, "users", teacherUid), {
      role: "pengajar", active: true, displayName: "Pengajar Uji"
    });
    await setDoc(doc(db, "students", "student-a"), { name: "Santri A", active: true });
    await setDoc(doc(db, "students", "student-b"), { name: "Santri B", active: true });
    await setDoc(doc(db, "students", "student-inactive"), { name: "Santri Nonaktif", active: false });
    await setDoc(doc(db, "baselines", "baseline-a"), {
      studentId: "student-a", studentName: "Santri A", date: "2026-12-28",
      createdBy: teacherUid,
      ranges: [{ rangeKey: "range_0", surah: "Al-Baqarah", start: 1, end: 10 }]
    });
    await setDoc(doc(db, "activities", "activity-existing"), {
      studentId: "student-a", createdBy: teacherUid, kind: "new",
      date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 10 }]
    });
    await setDoc(doc(db, "baseline_verifications", "verification-existing"), {
      baselineId: "baseline-a", studentId: "student-a", rangeIndex: 0,
      surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
      score: 85, grade: "Jayyid Jiddan", passed: true,
      date: "2026-12-28", createdBy: teacherUid
    });
    await setDoc(doc(db, "activities", "activity-foreign"), {
      studentId: "student-b", createdBy: teacherUid, kind: "new",
      date: "2026-12-28", ranges: [{ rangeKey: "range_0", surah: "An-Nisa", start: 1, end: 5 }]
    });
    await setDoc(doc(db, "baselines", "baseline-foreign"), {
      studentId: "student-b", studentName: "Santri B", date: "2026-12-28",
      createdBy: teacherUid,
      ranges: [{ surah: "An-Nisa", start: 1, end: 5 }]
    });
    await setDoc(doc(db, "baseline_verifications", "verification-foreign"), {
      baselineId: "baseline-foreign", studentId: "student-b", rangeIndex: 0,
      surah: "An-Nisa", start: 1, end: 5, activityId: "activity-foreign",
      score: 82, grade: "Jayyid Jiddan", passed: true,
      date: "2026-12-28", createdBy: teacherUid
    });
  });
});

after(async () => { await env.cleanup(); });

async function seedBaselineFixture(baselineId, rangeKey) {
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), "baselines", baselineId), {
      studentId: "student-a", studentName: "Santri A", date: "2026-12-28",
      createdBy: teacherUid,
      ranges: [{ rangeKey, surah: "Al-Baqarah", start: 1, end: 10 }]
    });
  });
}

test("teacher can create a valid verification attempt linked to exact baseline and activity", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertSucceeds(setDoc(doc(db, "activities", "activity-new"), {
    studentId: "student-a", createdBy: teacherUid, kind: "new",
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 10 }]
  }));
  await assertSucceeds(setDoc(doc(db, "baseline_verifications", "pass_baseline-a_range_0"), {
    baselineId: "baseline-a", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-new",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  }));
});

test("teacher can atomically create activity and verification in one transaction", async () => {
  await seedBaselineFixture("baseline-transaction", "range-transaction");
  const db = env.authenticatedContext(teacherUid).firestore();
  const activityRef = doc(db, "activities", "activity-transaction");
  const verificationRef = doc(db, "baseline_verifications", "pass_baseline-transaction_range-transaction");
  await assertSucceeds(runTransaction(db, async tx => {
    tx.set(activityRef, {
      studentId: "student-a", createdBy: teacherUid, kind: "new",
      date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 10 }]
    });
    tx.set(verificationRef, {
      baselineId: "baseline-transaction", studentId: "student-a", rangeIndex: 0,
      surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-transaction",
      score: 85, grade: "Jayyid Jiddan", passed: true,
      date: "2026-12-28", createdBy: teacherUid
    });
  }));
});

test("a deterministic passing-verification key cannot be created twice", async () => {
  await seedBaselineFixture("baseline-duplicate", "range-duplicate");
  const db = env.authenticatedContext(teacherUid).firestore();
  const passRef = doc(db, "baseline_verifications", "pass_baseline-duplicate_range-duplicate");
  const record = {
    baselineId: "baseline-duplicate", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  };
  await assertSucceeds(setDoc(passRef, record));
  await assertFails(setDoc(passRef, record));
});

test("passing verification must use the canonical baseline-range document ID", async () => {
  await seedBaselineFixture("baseline-canonical", "range-canonical");
  const db = env.authenticatedContext(teacherUid).firestore();
  const record = {
    baselineId: "baseline-canonical", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  };
  await assertFails(setDoc(doc(db, "baseline_verifications", "random-passing-id"), record));
  await assertSucceeds(setDoc(doc(db, "baseline_verifications", "pass_baseline-canonical_range-canonical"), record));
});

test("teacher cannot verify another student or a different range", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertFails(setDoc(doc(db, "baseline_verifications", "wrong-student"), {
    baselineId: "baseline-a", studentId: "student-b", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  }));
  await assertFails(setDoc(doc(db, "baseline_verifications", "wrong-range"), {
    baselineId: "baseline-a", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 2, end: 10, activityId: "activity-existing",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  }));
});

test("teacher cannot create inconsistent or foreign-created verification attempts", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertFails(setDoc(doc(db, "baseline_verifications", "score-mismatch"), {
    baselineId: "baseline-a", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
    score: 75, grade: "Jayyid", passed: true,
    date: "2026-12-28", createdBy: teacherUid
  }));
  await assertFails(setDoc(doc(db, "baseline_verifications", "foreign-creator"), {
    baselineId: "baseline-a", studentId: "student-a", rangeIndex: 0,
    surah: "Al-Baqarah", start: 1, end: 10, activityId: "activity-existing",
    score: 85, grade: "Jayyid Jiddan", passed: true,
    date: "2026-12-28", createdBy: "someone-else"
  }));
});

test("baseline and verification history are immutable to teacher and Super Admin", async () => {
  for (const uid of [teacherUid, adminUid]) {
    const db = env.authenticatedContext(uid).firestore();
    await assertFails(updateDoc(doc(db, "baselines", "baseline-a"), { notes: "changed" }));
    await assertFails(deleteDoc(doc(db, "baselines", "baseline-a")));
    await assertFails(updateDoc(doc(db, "baseline_verifications", "verification-existing"), { score: 100 }));
    await assertFails(deleteDoc(doc(db, "baseline_verifications", "verification-existing")));
  }
});

test("future modules remain inaccessible until their security model is implemented", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  for (const collectionName of ["attendance", "groups", "schedules", "targets", "murajaah", "certificates"]) {
    await assertFails(getDoc(doc(db, collectionName, "restricted-record")));
    await assertFails(setDoc(doc(db, collectionName, "restricted-record"), { studentId: "student-a" }));
  }
});

test("unauthenticated user cannot read or write verification history", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(setDoc(doc(db, "baseline_verifications", "anonymous"), { passed: true }));
});


test("student can read only their own student, activity, baseline and verification records", async () => {
  const studentUid = "student-login-uid-000000001";
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, "users", studentUid), {
      role: "santri", active: true, studentId: "student-a"
    });
  });
  const db = env.authenticatedContext(studentUid).firestore();
  await assertSucceeds(getDoc(doc(db, "students", "student-a")));
  await assertFails(getDoc(doc(db, "students", "student-b")));
  await assertSucceeds(getDoc(doc(db, "activities", "activity-existing")));
  await assertFails(getDoc(doc(db, "activities", "activity-foreign")));
  await assertSucceeds(getDoc(doc(db, "baselines", "baseline-a")));
  await assertSucceeds(getDoc(doc(db, "baseline_verifications", "verification-existing")));
  await assertFails(getDoc(doc(db, "baselines", "baseline-foreign")));
  await assertFails(getDoc(doc(db, "baseline_verifications", "verification-foreign")));
});

test("student collection queries must be constrained to the linked studentId", async () => {
  const studentUid = "student-query-uid-000000001";
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), "users", studentUid), {
      role: "santri", active: true, studentId: "student-a"
    });
  });
  const db = env.authenticatedContext(studentUid).firestore();
  await assertSucceeds(getDocs(query(collection(db, "activities"), where("studentId", "==", "student-a"))));
  await assertSucceeds(getDocs(query(collection(db, "baselines"), where("studentId", "==", "student-a"))));
  await assertSucceeds(getDocs(query(collection(db, "baseline_verifications"), where("studentId", "==", "student-a"))));
  await assertFails(getDocs(collection(db, "activities")));
  await assertFails(getDocs(collection(db, "baselines")));
  await assertFails(getDocs(collection(db, "baseline_verifications")));
});

test("teacher cannot create malformed activities or records for a missing student", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertFails(setDoc(doc(db, "activities", "missing-student"), {
    studentId: "not-a-student", createdBy: teacherUid, kind: "new",
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 10 }]
  }));
  await assertFails(setDoc(doc(db, "activities", "empty-ranges"), {
    studentId: "student-a", createdBy: teacherUid, kind: "new",
    date: "2026-12-28", ranges: []
  }));
  await assertFails(setDoc(doc(db, "activities", "bad-kind"), {
    studentId: "student-a", createdBy: teacherUid, kind: "unknown",
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 10 }]
  }));
});

test("activity assessment history is append-only for teacher and Super Admin", async () => {
  for (const uid of [teacherUid, adminUid]) {
    const db = env.authenticatedContext(uid).firestore();
    await assertFails(updateDoc(doc(db, "activities", "activity-existing"), { notes: "edited" }));
    await assertFails(deleteDoc(doc(db, "activities", "activity-existing")));
  }
});

test("role profiles are private and cannot be self-promoted or self-edited", async () => {
  const studentUid = "student-profile-uid-00000001";
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), "users", studentUid), {
      role: "santri", active: true, studentId: "student-a"
    });
  });
  const studentDb = env.authenticatedContext(studentUid).firestore();
  await assertSucceeds(getDoc(doc(studentDb, "users", studentUid)));
  await assertFails(getDoc(doc(studentDb, "users", teacherUid)));
  await assertFails(updateDoc(doc(studentDb, "users", studentUid), { role: "pengajar" }));
  await assertFails(setDoc(doc(studentDb, "users", "new-user"), { role: "super_admin", active: true }));
});

test("student accounts cannot write teaching records and inactive accounts are denied", async () => {
  const studentUid = "student-write-uid-000000001";
  const inactiveUid = "teacher-inactive-uid-000001";
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, "users", studentUid), { role: "santri", active: true, studentId: "student-a" });
    await setDoc(doc(db, "users", inactiveUid), { role: "pengajar", active: false });
  });
  const studentDb = env.authenticatedContext(studentUid).firestore();
  await assertFails(setDoc(doc(studentDb, "activities", "student-write"), {
    studentId: "student-a", createdBy: studentUid, kind: "new",
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 2 }]
  }));
  const inactiveDb = env.authenticatedContext(inactiveUid).firestore();
  await assertFails(getDoc(doc(inactiveDb, "students", "student-a")));
  await assertFails(getDocs(collection(inactiveDb, "activities")));
});


test("teacher can add a named student but cannot forge creator or add blank names", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertSucceeds(setDoc(doc(db, "students", "student-new"), {
    name: "Santri Baru", active: true, createdBy: teacherUid
  }));
  await assertFails(setDoc(doc(db, "students", "student-blank"), {
    name: "", active: true, createdBy: teacherUid
  }));
  await assertFails(setDoc(doc(db, "students", "student-forged"), {
    name: "Santri Palsu", active: true, createdBy: "someone-else"
  }));
});


test("teacher cannot create baseline or activity for an inactive student", async () => {
  const db = env.authenticatedContext(teacherUid).firestore();
  await assertFails(setDoc(doc(db, "activities", "inactive-student-activity"), {
    studentId: "student-inactive", createdBy: teacherUid, kind: "new",
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 2 }]
  }));
  await assertFails(setDoc(doc(db, "baselines", "inactive-student-baseline"), {
    studentId: "student-inactive", createdBy: teacherUid,
    date: "2026-12-28", ranges: [{ surah: "Al-Baqarah", start: 1, end: 2 }]
  }));
});


