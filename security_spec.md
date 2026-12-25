# Pulse Terminal Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}/...` belongs solely to the authenticated user whose `request.auth.uid == userId`. No other user may read, list, create, update, or delete it.
2. **Email Verification**: Every write requires `request.auth.token.email_verified == true`.
3. **PII Isolation**: User email and profile info live exclusively in `/users/{userId}/private/profile` with owner-only `get`.
4. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
5. **Strict Schema & Bounds**: No extra shadow fields (`hasOnly`), bounded string sizes, bounded watchlist array (`<= 127`), bounded numeric ranges (`cashUSD >= 0`, `qty > 0`, `avgCostUSD >= 0`, `target > 0`, `tickSpeed in [0, 1500, 3000]`).
6. **ID Hardening**: All path variables (`userId`, `holdingId`, `alertId`) must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.

## 2. Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Cross-user profile read**: User B attempts `get /users/userA/private/profile`.
2. **Cross-user state write**: User B attempts `set /users/userA/terminal/state`.
3. **Unverified email write**: User A with `email_verified: false` attempts `set /users/userA/terminal/state`.
4. **Spoofed ownerId**: User A attempts `create /users/userA/holdings/NVDA` with `{ ownerId: "userB", ... }`.
5. **Ghost/shadow field**: User A attempts `create /users/userA/private/profile` with extra field `{ isAdmin: true }`.
6. **Immutable field mutation**: User A attempts `update /users/userA/private/profile` changing `createdAt` or `uid`.
7. **Forged client timestamp**: User A attempts `create /users/userA/alerts/123` with `createdAt: "2020-01-01T00:00:00Z"`.
8. **Negative cash balance**: User A attempts `update /users/userA/terminal/state` with `{ cashUSD: -500 }`.
9. **Invalid currency enum**: User A attempts `update /users/userA/terminal/state` with `{ currency: "EUR" }`.
10. **Unbounded watchlist**: User A attempts `update /users/userA/terminal/state` with 200 items in `watchlist`.
11. **ID poisoning**: User A attempts `create /users/userA/holdings/bad$id%20...` with invalid characters or length > 128.
12. **Blanket list query**: User B attempts `list /users/userA/alerts` without owning `userA`.
