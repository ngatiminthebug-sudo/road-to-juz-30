import test from "node:test";
import assert from "node:assert/strict";
import {
  weightedError, componentScore, combinedScore, finalScore, predicate,
  validateSessionRanges
} from "../scoring.js";

test("correction multipliers and severity are applied", () => {
  assert.equal(weightedError({severity:"berat", correction:"mandiri"}), 0);
  assert.equal(weightedError({severity:"sedang", correction:"isyarat"}), 2);
  assert.equal(weightedError({severity:"berat", correction:"tanpa_koreksi"}), 4.5);
  assert.equal(weightedError({severity:"berat", correction:"bantuan"}), 6);
});

test("component score handles N/A, weighted errors and clamps at zero", () => {
  assert.equal(componentScore({opportunities:0}), null);
  assert.equal(componentScore({opportunities:10, errors:[]}), 100);
  assert.equal(componentScore({opportunities:10, errors:[{severity:"berat", correction:"bantuan"}]}), 90);
  assert.equal(componentScore({opportunities:1, errors:[
    {severity:"berat",correction:"bantuan"},{severity:"berat",correction:"bantuan"}
  ]}), 0);
});

test("N/A components are removed and remaining weights normalized", () => {
  assert.equal(combinedScore({makhraj:80,sifat:null,madThabii:100}), 88.57142857142858);
  assert.equal(finalScore({kelancaran:80,gabungan:100,pendukung:null}), 92.85714285714286);
  assert.equal(finalScore({kelancaran:null,gabungan:null,pendukung:null}), null);
});

test("pass threshold and predicates", () => {
  assert.equal(predicate(80).passed, true);
  assert.equal(predicate(79.99).passed, false);
  assert.equal(predicate(null).passed, null);
});

test("session can contain multiple ranges but only one surah", () => {
  assert.equal(validateSessionRanges([
    {surah:"Al-Baqarah",start:1,end:10},
    {surah:"Al-Baqarah",start:20,end:30}
  ]).length, 2);
  assert.throws(() => validateSessionRanges([
    {surah:"Al-Baqarah",start:1,end:10},
    {surah:"Ali Imran",start:1,end:5}
  ]), /satu surah/);
  assert.throws(() => validateSessionRanges([
    {surah:"Al-Baqarah",start:1,end:10},
    {surah:"Al-Baqarah",start:10,end:20}
  ]), /tumpang tindih/);
  assert.throws(() => validateSessionRanges([
    {surah:"Al-Baqarah",start:1,end:10},
    {surah:"Al-Baqarah",start:1,end:10}
  ]), /tumpang tindih/);
});
