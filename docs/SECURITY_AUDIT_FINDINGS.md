# Security audit findings — development branch

## Open finding: Firestore range validation is incomplete

**Severity:** High (server-side data-integrity gap; not a confirmed data disclosure).

**Affected code:** `firestore.rules`, function `validRanges(ranges)`.

**Observed behavior:**
- The rule checks that `ranges` is a non-empty list with at most 100 entries.
- It validates only `ranges[0]` (surah, start, end).
- It does not validate the structure of later entries, enforce a common surah across every entry, or reject overlaps/duplicates at the Firestore Rules layer.
- The browser application performs more complete validation, but client-side validation is not a security boundary. A caller can submit directly to Firestore.

**Why this matters:** malformed or multi-surah range data could be written by an otherwise authorized teacher or Super Admin if the first range is valid. This can corrupt records used for progress and assessment reporting.

**Current mitigation:** ordinary UI flows validate ranges before writing. Firestore Rules still enforce authentication/role, active student, creator identity, date type, and first-range structure.

**Release status:** unresolved; do not deploy these rules or treat the range-validation requirement as complete.

**Recommended resolution path:**
1. Preserve the current multi-range, single-surah product requirement.
2. Choose a server-enforceable schema (for example, one Firestore document per range, with a parent session document) or a rigorously bounded range count with explicit rule checks.
3. Add emulator tests for malformed later ranges, mixed surahs, duplicate ranges, and overlapping ranges.
4. Migrate/read old records safely before changing the live schema.
5. Re-run the full emulator suite and real-account/browser tests before release.

## Other open release gates

- Review and remediate dependency vulnerabilities based on the actual dependency tree; do not use `npm audit fix --force` blindly.
- Browser/manual testing is not yet evidenced.
- Real Firebase account login and role mapping are not yet evidenced.
- Backup restore is not implemented or tested.
- Firebase Storage, offline synchronization, and other future modules are not complete; their Firestore collections remain denied by default.

## Scope protection

All work remains on `development/v3-spec-alignment`. Do not merge to production or deploy Firestore rules without explicit approval.
