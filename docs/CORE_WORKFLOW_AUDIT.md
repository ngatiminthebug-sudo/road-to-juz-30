# Core workflow audit findings

## 1. Concurrent baseline verification race

**Severity:** High (workflow integrity).

The baseline verification UI checks prior attempts using the in-memory `baselineVerifications` array before writing. The transaction re-reads the baseline document, but does not read a durable per-range verification state or the prior verification documents inside the transaction.

Two teacher sessions can therefore start verification for the same baseline range before either has refreshed its local state. Both transactions may see the range as unverified and append a passing verification. The baseline snapshot remains immutable, but the "already verified" guard is not a reliable cross-device concurrency guard.

**Required fix:** introduce a transactionally guarded per-range verification state (or another server-enforceable uniqueness/claim design), define how failed attempts and passing attempts interact, and add emulator tests with competing transactions. Do not mutate baseline snapshots.

## 2. Client-side range validation remains stronger than Firestore Rules

The activity UI calls `validateSessionRanges` and rejects mixed-surah, overlapping, and duplicate ranges. Firestore Rules currently validate only the first range. Direct Firestore writes can bypass the full client validation. See `SECURITY_AUDIT_FINDINGS.md`.

## 3. Backup restore is absent

The UI supports Super Admin JSON export only. There is no restore workflow, import validation, duplicate handling, pre-restore backup, or restore audit trail. Do not imply disaster recovery is complete.

## 4. Dependency reproducibility and vulnerability review

See `DEPENDENCY_AUDIT.md`. There is no committed lockfile; CI uses `npm install`; the last observed install reported 30 vulnerabilities. Package-level audit is still required.

## Release decision

These findings are not proof of data loss or exploitation. They are unresolved correctness and release-readiness gaps. Keep development isolated from production until fixes and tests are complete.
