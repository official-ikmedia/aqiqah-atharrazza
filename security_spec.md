# Security Specification — Undangan Aqiqah Digital

## 1. Data Invariants
1. **Guest Wishes (`/wishes/{wishId}`)**:
   - Every wish document ID (`wishId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
   - Public guests may submit (`create`) wishes with strictly validated schema (`name`, `attendance`, `guestsCount`, `message`, `createdAt`) and server-enforced timestamp (`createdAt == request.time`).
   - Public guests cannot `update` or `delete` any wish, and cannot inject arbitrary shadow fields.
   - Only verified Admin (`officialikmedia271@gmail.com` with `email_verified == true` or `/admins/{uid}`) may `update` or `delete` wishes.
   - Public list queries are bounded to `limit <= 100`.
2. **Invitation Settings (`/settings/invitation`)**:
   - Only document ID `'invitation'` may be read (`get`) by guests or written (`create`/`update`) by verified Admin.
   - `list` and `delete` on `/settings/{settingId}` are denied.
   - All string fields are size-bounded and `updatedAt == request.time` is strictly enforced.
3. **Admin Directory (`/admins/{userId}`)**:
   - Client writes are denied (`allow write: if false`). Only the authenticated user matching `userId` may read their own doc.
4. **Connection Probe (`/test/connection`)**:
   - Only `get` on `'connection'` is permitted for startup connectivity verification.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Shadow Field Injection on Wish Create**: `{ name: "Ali", attendance: "Hadir", guestsCount: 2, message: "Selamat", createdAt: serverTimestamp(), isAdmin: true }` → Rejected by `data.keys().hasOnly(...)`.
2. **Client-Spoofed Timestamp**: `{ ..., createdAt: Timestamp.fromDate(new Date(0)) }` → Rejected by `data.createdAt == request.time`.
3. **Oversized Message (1MB Denial-of-Wallet)**: `{ ..., message: "A".repeat(200000) }` → Rejected by `data.message.size() <= 1000`.
4. **Invalid Attendance Enum**: `{ ..., attendance: "VIP" }` → Rejected by `in ['Hadir', 'InsyaAllah Hadir', 'Berhalangan']`.
5. **Negative / Excessive Guest Count**: `{ ..., guestsCount: 9999 }` → Rejected by `guestsCount >= 0 && guestsCount <= 20`.
6. **Oversized Document ID Poisoning**: `doc(db, 'wishes', 'x'.repeat(1500))` → Rejected by `isValidId(wishId)`.
7. **Unauthenticated Wish Delete**: Anonymous guest calls `deleteDoc(doc(db, 'wishes', 'wish-1'))` → Rejected by `isAdmin()`.
8. **Unauthenticated Wish Update**: Anonymous guest edits another guest's message → Rejected by `isAdmin()`.
9. **Unbounded List Scraping**: `getDocs(collection(db, 'wishes'))` with no `limit` or `limit(500)` → Rejected by `request.query.limit <= 100`.
10. **Email Spoofing Without Verification**: Signed-in user with `email == 'officialikmedia271@gmail.com'` and `email_verified == false` attempts to update `/settings/invitation` → Rejected by `email_verified == true`.
11. **Non-Admin Settings Overwrite**: Random signed-in Google user updates `/settings/invitation` → Rejected by `isAdmin()`.
12. **Self-Assigned Admin Escalation**: Signed-in user attempts `setDoc(doc(db, 'admins', uid), { role: 'admin' })` → Rejected by `allow write: if false`.
