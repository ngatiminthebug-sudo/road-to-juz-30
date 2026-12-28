# Role provisioning

Only the Super Admin UID configured in the app and Firestore Rules may create or update documents in `users/{uid}`.

## Document schema

Teacher:
```json
{
  "role": "pengajar",
  "active": true,
  "displayName": "Nama Pengajar"
}
```

Student:
```json
{
  "role": "santri",
  "active": true,
  "displayName": "Nama Santri",
  "studentId": "EXISTING_STUDENT_DOCUMENT_ID"
}
```

## Important
- The document ID must be the Firebase Authentication UID, not an email address or student name.
- A student profile must point to the existing immutable student document ID.
- Do not create student records by copying names; link to the existing student document.
- Set `active: false` to disable an account without deleting its history.
- Role profiles are not self-editable. Firestore Rules reject self-promotion.
- Teacher sign-in is enabled in the current admin/teacher interface.
- A read-only student portal is implemented in the development branch. It must be tested with a real provisioned student account before production rollout.
- Firestore Rules in this branch are a draft. Do not deploy them to production until tested in the Firebase Emulator against admin, teacher, student, and unauthenticated cases.
