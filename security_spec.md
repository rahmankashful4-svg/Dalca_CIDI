# Security Specification — Dalca Kampung Pisang LEGEN

## 1. Data Invariants
1. Every document in `orders/{orderId}` must be owned by `request.auth.uid` (`ownerUid`) and created with `email_verified == true`.
2. Customer order creation is locked to initial status `'menunggu_pengesahan'`, `quotedTotal == 0`, and `adminNotes == ''`.
3. Fields `ownerUid`, `refCode`, and `createdAt` are immutable after creation.
4. `createdAt` and `updatedAt` must always equal `request.time`.
5. Only verified admins (`rahmankashful4@gmail.com` with `email_verified == true`, or listed in `admins/{uid}`) may list all orders, update statuses/quoted totals/admin notes, edit `settings/{settingId}`, or write `packages/{packageId}`.
6. Orders in terminal states (`selesai` or `dibatalkan`) cannot be edited by non-admin owners; only admins can override.
7. PII (`customerPhone`, `deliveryAddress`, `customerName`) in `orders` is strictly isolated: non-owners cannot `get` or `list` another customer's order.
8. `settings/pricing` and `packages/{packageId}` contain zero PII and are publicly readable (`get`, `list`) so storefront visitors see live prices.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Shadow field injection on order create (`isAdmin: true`).
2. Identity spoofing (`ownerUid` set to another user's UID).
3. Unverified email spoof of admin email (`email: 'rahmankashful4@gmail.com', email_verified: false`).
4. Status shortcutting on create (`status: 'selesai'`).
5. Fake admin quote injection on create (`quotedTotal: 1`, `adminNotes: 'Paid'`).
6. Non-admin reading another user's order via `get`.
7. Non-admin blanket `list` on `/orders` without `where('ownerUid', '==', uid)`.
8. Poisoned oversized ID path variable (`orderId` length > 128 or invalid chars).
9. Oversized string value poisoning (`customerName` > 120 chars or `notes` > 500 chars).
10. Client-forged timestamp (`createdAt` != `request.time`).
11. Non-admin mutating `/settings/pricing` `singleSetPrice`.
12. Non-admin updating an order after reaching terminal status `'selesai'`.
