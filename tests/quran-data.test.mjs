import test from "node:test";
import assert from "node:assert/strict";
import { JUZ_STARTS, JUZ_RANGES, SURAHS, juzForRange, ayahBounds } from "../quran-data.js";

const MSI_DIFFERENCES = [
  [4, 3, 92], [7, 5, 83], [11, 9, 94], [14, 15, 2],
  [20, 27, 60], [21, 29, 45], [23, 36, 22]
];

test("MSI Juz data contains exactly 30 sequential starts", () => {
  assert.equal(JUZ_STARTS.length, 30);
  assert.deepEqual(JUZ_STARTS.map(x => x.juz), Array.from({ length: 30 }, (_, i) => i + 1));
});

test("MSI-specific starts match LPMQ Kemenag 2019 table", () => {
  for (const [juz, surah, ayah] of MSI_DIFFERENCES) {
    assert.deepEqual(JUZ_STARTS[juz - 1], { juz, surah, ayah });
  }
});

test("Juz ranges are contiguous and cover the complete Quran", () => {
  assert.equal(JUZ_RANGES.length, 30);
  assert.equal(JUZ_RANGES[0].start, 1);
  for (let i = 1; i < JUZ_RANGES.length; i++) {
    assert.equal(JUZ_RANGES[i].start, JUZ_RANGES[i - 1].end + 1);
  }
  assert.equal(JUZ_RANGES[29].end, SURAHS.reduce((sum, s) => sum + s.ayahs, 0));
});

test("Juz and Surah ayah intersections use MSI boundaries", () => {
  assert.deepEqual(ayahBounds(3, 4), { start: 92, end: 200 });
  assert.deepEqual(ayahBounds(5, 7), { start: 83, end: 120 });
  assert.deepEqual(ayahBounds(9, 11), { start: 94, end: 129 });
  assert.deepEqual(ayahBounds(15, 14), { start: 2, end: 99 });
  assert.equal(juzForRange(15, 2, 99), 14);
  assert.equal(juzForRange(3, 92, 200), 4);
  assert.equal(juzForRange(3, 91, 93), null);
});
