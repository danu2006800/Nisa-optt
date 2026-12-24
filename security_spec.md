# Nisa Optics — Firestore Security Specification (Phase 0)

## Data Invariants
1. Only authenticated, verified administrators (`email_verified == true` and bootstrapped owner email or `/admins/{uid}` document) may create, update, or delete products, store settings, and admin records.
2. Public visitors may only `get` or `list` `/products/{productId}` documents where `available == true`. Unavailable products are hidden from public queries.
3. Public visitors may submit `create` requests to `/appointments/{appointmentId}` only with `status == 'pending'`, valid string bounds, and `createdAt == request.time && updatedAt == request.time`. They cannot read, list, update, or delete appointments (PII isolation).
4. Public visitors may submit `create` requests to `/enquiries/{enquiryId}` only with `status == 'new'`, valid string bounds, and `createdAt == request.time && updatedAt == request.time`. They cannot read, list, update, or delete enquiries.
5. Public visitors may `get` `/settings/store` only; listing settings or mutating settings is restricted to admins.
6. Users cannot self-register as admins by writing to `/admins/{uid}`.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated product creation (`POST /products/p1` with no auth) -> DENIED.
2. Signed-in non-admin product deletion (`DELETE /products/p1`) -> DENIED.
3. Email spoof attack (`email == 'd23006801@gmail.com'`, `email_verified == false`) -> DENIED.
4. Shadow field injection on product create (extra `featured: true` ghost key) -> DENIED.
5. Value poisoning on product update (`price: -500` or `price: "free"`) -> DENIED.
6. Oversized ID poisoning (`/products/<1500 char id>`) -> DENIED.
7. Public list query scraping all unavailable products (missing `available == true` filter) -> DENIED.
8. Public appointment read/list (PII scrape on `/appointments`) -> DENIED.
9. Public appointment creation with `status: 'confirmed'` (status shortcutting) -> DENIED.
10. Client-spoofed `createdAt` timestamp on appointment creation -> DENIED.
11. Non-admin self-promotion (`POST /admins/{uid}` with `role: 'admin'`) -> DENIED.
12. Non-admin store settings overwrite (`PUT /settings/store` changing WhatsApp number) -> DENIED.
