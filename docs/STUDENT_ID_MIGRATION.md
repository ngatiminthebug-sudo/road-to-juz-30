# Student identity and migration plan

## Immutable identity
- Every student has an immutable ID.
- Display name is mutable and must never be used as a foreign key.
- Deactivation is a status change, not deletion.
- Reactivation restores the same record and ID.
- Activity, baseline, assessment and attendance records reference studentId, not a copied name as the primary relationship.

## Migration from v2
1. Export and securely retain a full JSON backup before migration.
2. Read existing Firestore student documents and preserve each existing document ID exactly.
3. Add an immutable `studentId` field equal to the existing document ID where absent.
4. Do not regenerate IDs from names; two students may have similar names and names can change.
5. Verify every activity and baseline studentId resolves to one student.
6. Only after verification, deploy new UI paths that use the immutable ID.
7. Keep legacy `studentName` fields as historical display snapshots, but resolve current profile names through studentId where appropriate.

## Seed safety
- Never use a name-derived ID for new students.
- Never use a bulk merge seed to overwrite existing profile names or active status.
- Seed operation must check for existing records and create only missing records.
- Any import must preview duplicates and require an explicit confirmation before writing.
