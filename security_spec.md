# Firestore Security Specification

## 1. Data Invariants
1. **Identity Ownership**: Every user-scoped document (`/users/{userId}/settings/*`, `/users/{userId}/personas/*`, `/users/{userId}/chats/*`, `/users/{userId}/chats/{chatId}/messages/*`) MUST have `ownerId == request.auth.uid == userId` and `email_verified == true`.
2. **Relational Master Gate**: A message in `/users/{userId}/chats/{chatId}/messages/{messageId}` cannot exist or be written unless the parent `/users/{userId}/chats/{chatId}` document exists and belongs to `request.auth.uid`.
3. **Admin Exclusivity**: `/appConfig/{configId}` and `/admins/{userId}` can only be modified by verified admins (`isAdmin()`), never by standard authenticated users.
4. **Temporal & Structural Integrity**: All `createdAt` and `updatedAt` timestamps MUST match `request.time`. `createdAt` and `ownerId` are immutable after creation. All IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
5. **Bounded Arrays & Strings**: `structuralRules` arrays are capped at `<= 20` elements and checked for string elements; all string fields enforce strict `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Read/Write**: Read `/appConfig/default` or write `/users/u1/personas/p1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoofing**: Admin write to `/appConfig/default` with `token.email == 'codeghostdev@gmail.com'` and `token.email_verified == false` -> `PERMISSION_DENIED`.
3. **Cross-Tenant Chat Read/List**: User `u2` reads or lists `/users/u1/chats` -> `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: User `u1` creates a persona with `{ ownerId: 'u1', ..., isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejection).
5. **Owner Spoofing**: User `u1` creates `/users/u1/personas/p1` with `ownerId: 'u2'` -> `PERMISSION_DENIED`.
6. **Self-Assigned Admin Escalation**: Non-admin `u2` creates `/admins/u2` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: User `u1` writes `/users/u1/chats/` with a 200-char ID or invalid characters (`../bad`) -> `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: User `u1` creates a message with `createdAt: Timestamp(1999)` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immortal Field Mutation**: User `u1` updates `/users/u1/chats/c1` changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
10. **Orphaned Message Creation**: User `u1` writes `/users/u1/chats/nonexistent/messages/m1` -> `PERMISSION_DENIED` (Master Gate fails).
11. **Unbounded Array / Resource Exhaustion**: User `u1` writes 50 items to `structuralRules` or a 100KB string into `systemInstruction` -> `PERMISSION_DENIED`.
12. **Value Poisoning on Update**: User `u1` updates `persona.conciseness` to `"high"` (string) or `999` (out of range `0..100`) -> `PERMISSION_DENIED`.
