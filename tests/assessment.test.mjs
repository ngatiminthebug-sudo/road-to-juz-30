import test from "node:test";
import assert from "node:assert/strict";
import { calculateAssessment } from "../assessment.js";

const empty = () => ({
  kelancaran:{opportunities:10,errors:[]},
  makhraj:{opportunities:10,errors:[]},
  sifat:{opportunities:10,errors:[]},
  madThabii:{opportunities:10,errors:[]},
  pendukung:{opportunities:10,errors:[]}
});

test("perfect assessment returns 100 and passes",()=>{
  const result=calculateAssessment(empty());
  assert.equal(result.final,100);
  assert.equal(result.passed,true);
  assert.equal(result.predicate.label,"Mumtaz");
});

test("approved correction multipliers flow into final assessment",()=>{
  const input=empty();
  input.kelancaran.errors=[
    {severity:"berat",correction:"tanpa_koreksi"}
  ];
  const result=calculateAssessment(input);
  assert.equal(result.components.kelancaran,97.5);
  assert.equal(result.final,99.375);
});

test("N/A components are normalized instead of treated as zero",()=>{
  const input=empty();
  input.makhraj.opportunities=0;
  input.sifat.opportunities=0;
  input.madThabii.opportunities=0;
  const result=calculateAssessment(input);
  assert.equal(result.gabungan,null);
  assert.equal(result.final,100);
});

test("missing assessment component is rejected",()=>{
  const input=empty();
  delete input.pendukung;
  assert.throws(()=>calculateAssessment(input),/belum diisi/);
});
