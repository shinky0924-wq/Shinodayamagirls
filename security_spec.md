# Firestore Security Specification (`shinodayamashinchi`)

## 1. Data Invariants
1. **Default-Deny Safety Net**: All unmatched collections/documents are strictly denied (`allow read, write: if false;`).
2. **PII Isolation**: `/consultations/{consultationId}` contains applicant inquiry details (`name`, `contact`, `message`) and MUST ONLY be readable (`get`, `list`), updatable, or deletable by verified admins (`email_verified == true` and bootstrapped admin email or `/admins/{uid}` document).
3. **Public Create Strict Schema Lock**: Unauthenticated visitors may `create` documents only in `/consultations/{consultationId}` and `/line_leads/{leadId}` with exact allowlisted keys (`hasAll` + `hasOnly`), strict string `.size()` limits, initial status lock (`status == 'unread'` for consultations; `status in ['clicked', 'template_copied']` for line_leads), and server timestamp enforcement (`createdAt == request.time`).
4. **Immutable Attribution Trail**: Once created, `createdAt`, `refCode`, `landingPath`, `pagePath`, `previousPath`, `routeGroup`, `intentSegment`, and `utm*` fields cannot be altered on update. Admin updates may only modify `status`, `staffNote`, and `updatedAt == request.time`.
5. **Email Spoofing Guard**: Any email-based admin check requires `request.auth.token.email_verified == true`.

## 2. Adversarial Payloads ("Dirty Dozen") Must Return PERMISSION_DENIED
1. **Unauthenticated PII Read**: Unauthenticated `get` or `list` on `/consultations/{id}` or `/line_leads/{id}`.
2. **Non-Admin Authenticated PII Read**: Signed-in non-admin user attempts `get` or `list` on `/consultations/{id}`.
3. **Unverified Email Spoof**: User with admin email but `email_verified == false` attempts `list` on `/consultations`.
4. **Shadow Field Injection on Create**: Public `create` on `/consultations/{id}` includes ghost key `isVerified: true` or `staffNote`.
5. **Status Bypass on Create**: Public `create` on `/consultations/{id}` sets `status: 'hired'` instead of `'unread'`.
6. **Client Timestamp Forgery**: Public `create` sets `createdAt` to a client string or past timestamp instead of `request.time`.
7. **ID Poisoning**: `create` with a 200-char or invalid-character document ID (`../admin` or oversized string).
8. **Payload Exhaustion ("Denial of Wallet")**: `create` on `/consultations/{id}` sends a 50KB `message` (>2000 chars) or 500-char `landingPath`.
9. **Malformed `refCode`**: `create` on `/line_leads/{id}` sets `refCode: '<script>alert(1)</script>'` failing `^SG-[A-Z0-9]{4,12}$`.
10. **Self-Privilege Escalation**: Non-admin authenticated user attempts `create` on `/admins/{uid}` (`role: 'admin'`).
11. **Immutable Field Mutation**: Update attempt modifies `createdAt`, `refCode`, or `landingPath` alongside `status`.
12. **CMS Tampering**: Unauthenticated or non-admin user attempts `write` on `/cms/settings` or unknown collection `/secret/doc`.
