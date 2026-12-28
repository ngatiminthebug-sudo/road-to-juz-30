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
| Active Pengajar | Delete baseline | Denied |
| Santri | Read own student document and records constrained to own studentId | Allowed |
| Santri | Read another santri's records or write any record | Denied |
| Inactive or unprovisioned account | Access teaching data | Denied |

## Important implementation notes

- Student list queries and student activity/baseline queries must include a `studentId` equality constraint. Firestore Rules are not filters.
- The current student portal is not implemented; do not enable student access in production yet.
- The current activity UI writes to `activities`; the separate `murajaah` collection is not used by that form.
- Baseline verification updates a baseline and creates its activity in a transaction; confirm this transaction under teacher and Super Admin emulator identities.
- Do not deploy `firestore.rules` until all cases above pass in the Firebase Emulator and the app's real queries have been checked.
