# Firestore security test matrix

These rules are a draft and must be exercised in the Firebase Emulator before deployment.

| Actor | Operation | Expected result |
|---|---|---|
| Unauthenticated | Read or write any app collection | Denied |
| Super Admin | Manage users, students, activities, baselines and backup data | Allowed |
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
| Inactive or unprovisioned account | Access teaching data | Denied |

## Important implementation notes

- Student list queries and student activity/baseline queries must include a `studentId` equality constraint. Firestore Rules are not filters.
- The read-only student portal is implemented in the development branch. It queries activities, baselines, and verification attempts with a `studentId` equality constraint; verify the live Firebase indexes and real-account login before production enablement.
- The current activity UI writes to `activities`; the separate `murajaah` collection is not used by that form.
- Baseline snapshots are immutable. Verification attempts are append-only documents in `baseline_verifications` and are written atomically with their assessment activity; confirm this transaction under teacher and Super Admin emulator identities.
- Do not deploy `firestore.rules` until all cases above pass in the Firebase Emulator and the app's real queries have been checked. Student login remains a pre-release verification item until tested with a real provisioned account.
