# SelahQuest Security Specification

## 1. Data Invariants
1. **PII Isolation**: User email addresses reside exclusively in `/users/{userId}` and can only be read or modified by the authenticated owner (`request.auth.uid == userId`).
2. **Public Leaderboard Integrity**: `/leaderboard/{userId}` contains zero PII, requires `isPublic == true`, and can only be created or updated by the owning verified user (`userId == request.auth.uid`).
3. **Multiplayer Room Ownership**: Only the room host (`hostId == request.auth.uid`) can transition room `status` (`lobby -> question -> reveal -> finished`), advance `currentIndex`, update `roundStartedAtMs`, toggle `isOpen`, or delete the room.
4. **Terminal State Locking**: Once a room reaches `status == 'finished'`, no further updates are permitted.
5. **Subcollection Master Gate**: A `RoomPlayer` document under `/rooms/{roomId}/players/{playerId}` can only be created if the parent room exists and `playerId == request.auth.uid`. Players may only modify their own player document.
6. **Immutable Daily Challenge Records**: `/dailyAttempts/{attemptId}` records cannot be updated or deleted once submitted, and `userId` must match `request.auth.uid`.
7. **Strict Timestamps & Bounds**: Every `createdAt`, `updatedAt`, `joinedAt`, and `completedAt` must equal `request.time`. All strings, arrays (`questionIds.size() <= 20`), and numeric scores are bounded.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on UserProfile**: Add `isAdmin: true` to `/users/{uid}` create/update -> DENIED by `hasOnly`.
2. **PII Cross-Read**: User A attempts `get /users/{userB}` -> DENIED by `userId == request.auth.uid`.
3. **Unverified Email Write**: Token with `email_verified: false` writes `/leaderboard/{uid}` -> DENIED by `isVerified()`.
4. **Leaderboard Spoofing**: User A writes `/leaderboard/{userB}` -> DENIED by `userId == request.auth.uid`.
5. **Unbounded Leaderboard Score**: Write `totalScore: 999999999999` -> DENIED by score bound check.
6. **Host Hijacking**: Non-host updates `/rooms/{roomId}.status` -> DENIED by `existing().hostId == request.auth.uid`.
7. **Post-Finish Tampering**: Update `/rooms/{roomId}` when `existing().status == 'finished'` -> DENIED by terminal state lock.
8. **Room ID Poisoning**: Create `/rooms/invalid_1500byte_id` -> DENIED by `isValidRoomCode`.
9. **Oversized Question Array**: Create `/rooms/{roomId}` with 200 items in `questionIds` -> DENIED by `questionIds.size() <= 20`.
10. **Other Player Score Sabotage**: User A updates `/rooms/{roomId}/players/{userB}.score` -> DENIED by `playerId == request.auth.uid`.
11. **Client Timestamp Forgery**: Create `/dailyAttempts/{id}` with a past `completedAt` -> DENIED by `completedAt == request.time`.
12. **Daily Attempt Replay / Mutation**: Update or delete `/dailyAttempts/{id}` -> DENIED by `allow update, delete: if false`.
