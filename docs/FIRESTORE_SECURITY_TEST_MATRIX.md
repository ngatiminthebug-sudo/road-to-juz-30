# Firestore security test matrix

These rules have passed the current automated Firebase Emulator suite in the development branch. They remain pre-release rules until real-account/browser checks are complete.

| Actor | Operation | Expected result |
|---|---|---|
| Unauthenticated | Read or write any app collection | Denied |
| Super Admin | Manage role profiles and student records; create activities/baselines | Allowed |
| Super Admin | Update or delete immutable activity, baseline, or verification history | Denied |
| Active Pengajar | Read/manage students; create valid activities and baselines | Allowed |
| Active Pengajar | Update only student name, active status, or updatedAt | Allowed |
| Active Pengajar | Change protected student fields or delete a student document | Denied |
| Active Pengajar | Create activity with unknown kind, empty ranges, or nonexistent studentId | Denied |
| Active Pengajar | Create activity with createdBy set to another UID | Denied |
| Active Pengajar | Create baseline with empty ranges, invalid studentId, or wrong creator | Denied |
| Active Pengajar | Update or delete an existing activity attempt | Denied |
| Super Admin | Update or delete an existing activity attempt | Denied |
| Active Pengajar | Update baseline metadata other than ranges | Denied |
| Active Pengajar | Update or delete baseline snapshot | Denied |
| Super Admin | Update or delete baseline snapshot | Denied |
| Active Pengajar | Create verification attempt linked to an existing baseline and matching student | Allowed |
| Active Pengajar | Create verification attempt for a missing baseline or mismatched student | Denied |
| Active Pengajar | Create verification attempt with score/pass mismatch or another creator UID | Denied |
| Any actor | Update or delete a verification attempt | Denied |
| Santri | Read own student document and records constrained to own studentId | Allowed |
| Santri | Read another santri's records or write any record | Denied |
| Santri | Read own role profile but not another user's profile; change own role profile | Own read allowed; other read/write denied |
| Inactive or unprovisioned account | Access teaching data | Denied |
| Student account | Create activity, baseline, or verification records | Denied |

## Important implementation notes

- Student list queries and student activity/baseline queries must include a `studentId` equality constraint. Firestore Rules are not filters.
- The read-only student portal is implemented in the development branch. It queries activities, baselines, and verification attempts with a `studentId` equality constraint; verify the live Firebase indexes and real-account login before production enablement.
- The current activity UI writes to `activities`; the separate `murajaah` collection is not used by that form.
- Baseline snapshots are immutable. Verification attempts are append-only documents in `baseline_verifications` and are written atomically with their assessment activity; confirm this transaction under teacher and Super Admin emulator identities.
- Automated emulator coverage includes own/foreign student reads, student-filtered collection queries, role-profile privacy, self-promotion denial, student write denial, inactive account denial, immutable history, and teacher verification linkage.
- Do not deploy `firestore.rules` until browser testing and real-account login have also been checked. Student login remains a pre-release verification item until tested with a real provisioned account.
