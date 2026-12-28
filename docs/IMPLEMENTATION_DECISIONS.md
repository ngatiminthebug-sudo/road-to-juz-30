# ROAD TO JUZ 30 — MEMORY TRACKER
## Implementation decisions (locked)

### Scoring
- Final weights: fluency 25%, combined articulation/letter attributes/mad thabi'i 45%, supporting tajwid 30%.
- Combined internal weights: makhraj 40%, sifat 30%, mad thabi'i 30%.
- Error severity: ringan 1, sedang 2, berat 3.
- Correction multiplier (approved): self-corrected 0 (excluded), examiner cue 1x, wrong but continued without correction 1.5x, examiner assistance 2x.
- Each component score: 100 * (1 - weighted errors / (6 * opportunities)), clamped to 0..100.
- Zero opportunities means N/A. N/A components are removed and remaining weights normalized.
- Pass threshold: 80. Predicates: 90 Mumtaz; 80 Jayyid Jiddan; 70 Jayyid; 60 Maqbul; below 60 Dhaif.
- A session is one surah only; it may contain multiple independently assessed, non-contiguous ayah ranges.

### Data integrity
- Student identity must use immutable IDs, never names as document IDs.
- Rename/deactivate must preserve all historical references.
- Attempts are append-only; corrections require an audit record.
- Initial memorization is stored as separate ranges with independent verification status. Unverified ranges do not count as passed.
- Do not infer coverage across gaps between ranges.


- Initial memorization verification is per range, not per baseline document. Each range is assessed as a new attempt using the standard scoring form; only a passing score (>=80) marks that range verified. A failed attempt remains unverified and is retained in activity history.

### Security and rollout
- The existing v2 app is the production baseline and must not be overwritten during development.
- Firebase role authorization must be enforced by Firestore Security Rules, not only by client-side UI.
- Do not deploy new role access or modify production Firestore rules until the actual current rules and account/role mapping are reviewed.
- Do not run seed operations that overwrite existing student records.
