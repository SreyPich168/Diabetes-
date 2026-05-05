# Security Specification for DiaTrack

## 1. Data Invariants
- A glucose reading must be a positive number.
- Nutrition logs must have at least food name and carbs.
- Users can only access their own data.
- Timestamps must be valid and usually restricted to server time for creation.

## 2. The "Dirty Dozen" Payloads (Targeting Glucose Logs)
1. **The Ghost Field**: Adding `isVerified: true` to a glucose log.
2. **The ID Poisoning**: Using a 2KB string as a document ID.
3. **The Identity Spoof**: Authenticated as UserA, trying to write to UserB's `glucoseLogs`.
4. **The Negative Value**: Logging -50 mg/dL glucose.
5. **The Time Traveler**: Setting `timestamp` to 5 years in the future.
6. **The Shadow Update**: Changing `userId` of an existing log.
7. **The Bulk Drain**: Trying to list ALL logs across all users (denied by subcollection structure).
8. **The Type Injection**: Sending a string "high" instead of a number for glucose value.
9. **The Missing Required**: Creating a NutritionLog without `carbs`.
10. **The Admin Escalation**: Trying to set `isPremium: true` via client SDK.
11. **The PII Leak**: Authenticated user trying to read `users/{otherUserId}` profile.
12. **The Orphan Write**: Creating a log for a user ID that doesn't matches the auth UID.

## 3. Test Runner (Draft)
Tests would verify `PERMISSION_DENIED` for all above cases.
