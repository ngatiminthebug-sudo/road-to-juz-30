import test from "node:test";
import assert from "node:assert/strict";
import { createStudentRecord, renameStudent, deactivateStudent, reactivateStudent } from "../student-identity.js";

test("new student gets a stable identity independent of name", () => {
  const student = createStudentRecord({id:"student-fixed-001",name:"Ali"});
  const renamed = renameStudent(student,"Ali Ahmad");
  assert.equal(renamed.id, student.id);
  assert.equal(renamed.name,"Ali Ahmad");
});

test("deactivate and reactivate preserve identity and other fields", () => {
  const student = createStudentRecord({id:"student-fixed-002",name:"Hana"});
  const inactive = deactivateStudent(student);
  const active = reactivateStudent(inactive);
  assert.equal(inactive.id,student.id);
  assert.equal(inactive.active,false);
  assert.equal(active.id,student.id);
  assert.equal(active.active,true);
});

test("empty names and missing IDs are rejected", () => {
  assert.throws(()=>createStudentRecord({id:"x",name:"  "}));
  assert.throws(()=>renameStudent({name:"A"},"B"));
});
