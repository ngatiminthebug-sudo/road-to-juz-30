import test from "node:test";
import assert from "node:assert/strict";
import { JUZ_STARTS, JUZ_RANGES, SURAHS, juzForRange, ayahBounds, juzsForSurah } from "../quran-data.js";

// Full start-position cross-check against Table 2, LPMQ Kemenag (2019).
const MSI_STARTS = [
  [1, 1], [2, 142], [2, 253], [3, 92], [4, 24], [4, 148], [5, 83], [6, 111], [7, 88], [8, 41],
  [9, 94], [11, 6], [12, 53], [15, 2], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 60],
  [29, 45], [33, 31], [36, 22], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]
];

test("MSI has exactly 30 sequential Juz starts matching the official table", () => {
  assert.equal(JUZ_STARTS.length, 30);
  assert.deepEqual(JUZ_STARTS.map(x => x.juz), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.deepEqual(JUZ_STARTS.map(x => [x.surah, x.ayah]), MSI_STARTS);
});

test("Quran reference contains 114 surahs and 6236 ayahs", () => {
  assert.equal(SURAHS.length, 114);
  assert.equal(SURAHS.reduce((sum, s) => sum + s.ayahs, 0), 6236);
});

test("Juz ranges are contiguous, non-empty, and cover the complete Quran", () => {
  assert.equal(JUZ_RANGES.length, 30);
  assert.equal(JUZ_RANGES[0].start, 1);
  for (let i = 0; i < JUZ_RANGES.length; i++) {
    assert.ok(JUZ_RANGES[i].start <= JUZ_RANGES[i].end, `Juz ${i + 1} must not be empty`);
    if (i > 0) assert.equal(JUZ_RANGES[i].start, JUZ_RANGES[i - 1].end + 1);
  }
  assert.equal(JUZ_RANGES[29].end, 6236);
});

test("Every Surah-Juz intersection returns valid ayah bounds", () => {
  for (const surah of SURAHS) {
    const matching = juzsForSurah(surah.number);
    assert.ok(matching.length >= 1, `Surah ${surah.number} must belong to a Juz`);
    for (const juz of matching) {
      const bounds = ayahBounds(surah.number, juz.juz);
      assert.ok(bounds.start >= 1, `Surah ${surah.number}, Juz ${juz.juz}: start >= 1`);
      assert.ok(bounds.end <= surah.ayahs, `Surah ${surah.number}, Juz ${juz.juz}: end within Surah`);
      assert.ok(bounds.start <= bounds.end, `Surah ${surah.number}, Juz ${juz.juz}: non-empty`);
    }
  }
});

test("Adjacent Juz boundaries map to the correct Surah and ayah", () => {
  for (let i = 0; i < MSI_STARTS.length; i++) {
    const [surah, ayah] = MSI_STARTS[i];
    assert.equal(juzForRange(surah, ayah, ayah), i + 1);
    if (ayah > 1) assert.equal(juzForRange(surah, ayah - 1, ayah), null);
  }
});

test("Representative linked dropdown bounds use MSI boundaries", () => {
  assert.deepEqual(ayahBounds(3, 4), { start: 92, end: 200 });
  assert.deepEqual(ayahBounds(5, 7), { start: 83, end: 120 });
  assert.deepEqual(ayahBounds(9, 11), { start: 94, end: 129 });
  assert.deepEqual(ayahBounds(15, 14), { start: 2, end: 99 });
  assert.equal(juzForRange(3, 92, 200), 4);
  assert.equal(juzForRange(3, 91, 93), null);
});
