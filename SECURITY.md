# Security notes

This documents what the application does. It does not claim the site is immune to attack.

## Authentication & sessions
- Admins sign in at `/admin/login`. There is no public registration page. Admins are created and reset with `npm run create-admin`, from a machine that holds the database credentials.
- Passwords are hashed with **bcrypt (cost 12)**. Hashes are never returned by any API.
- The session is an **HS256-signed JWT** (`jose`) stored in a `HttpOnly`, `SameSite=Lax` cookie, which is also `Secure` in production. It lasts 7 days and gets a new random `jti` each time. Every login issues a new token, so a session cannot be fixed in advance.
- **Server-side revocation:** each token carries the admin's `sessionVersion`. Every admin API call and admin page load checks it against the database. Changing the password, running "Sign out on all devices" or `create-admin` increments it, which invalidates every existing session.
- There are three layers of protection:
  1. Middleware rejects any `/admin/*` or `/api/admin/*` request without a valid signature.
  2. The panel layout re-checks the session on the server.
  3. Every route handler calls `adminRoute()`, which re-verifies the session and its revocation status. Hiding the link is not relied on.
- **Rate limiting:** each IP gets 20 sign-in attempts per 15 minutes, counted in MongoDB so the limit holds across serverless instances. On top of that, an account locks for 15 minutes after 5 failures. Error messages are generic, so they don't reveal whether an account exists or is locked.
- **Roles:** an `owner` role exists today. The `role` field is in the model so editor roles can be enforced later.

## Requests & data
- Every request body is validated with **Zod**. Slugs, URLs, ids, lengths and number ranges are constrained, and `javascript:` and other unexpected link schemes are rejected.
- **NoSQL injection:** Mongoose `sanitizeFilter` is on globally, so `$` operators coming from input are neutralised. Ids are checked against `/^[a-f0-9]{24}$/`, and search text is regex-escaped. The two internal queries that need operators use `mongoose.trusted()`.
- **CSRF:** cookies are `SameSite=Lax`, mutations require JSON, and middleware rejects non-GET API requests whose `Origin` doesn't match the host.
- **Open redirects:** the login `next` parameter only accepts `/admin…` paths.
- **SSRF:** the server never fetches user-supplied URLs.
- Production error responses are generic. Details go only to server logs.
- Admin and API responses send `Cache-Control: private, no-store` and `X-Robots-Tag: noindex`.

## Content & XSS
- CMS text is Markdown rendered by a small built-in renderer. It **escapes all HTML first**, and links are limited to `http(s)`, relative paths, `#`, `mailto:` and `tel:`. No raw HTML is ever rendered.
- JSON-LD output escapes `<`.
- Embeds are restricted to YouTube (`youtube-nocookie.com`) and Google Maps, both through the CSP `frame-src` and through URL validation.

## Uploads
- Uploads use Cloudinary's **signed upload** flow. The server signs a short-lived request that fixes the folder and the allowed formats. Images can be jpg, png, webp, avif or gif; videos can be mp4, mov, webm or m4v. **SVG is not accepted.**
- Cloudinary inspects the actual file content and rejects anything that isn't a real image or video in an allowed format.
- After upload, the server **verifies Cloudinary's response signature** before saving anything to MongoDB. It enforces size limits (10 MB for images, 100 MB for videos) and deletes oversize files immediately.
- Cloudinary generates the stored file names (public IDs). Original names are kept only as metadata, so path traversal isn't possible. Files are never stored on or executed by the app server.
- Only authenticated admins can sign uploads, register files or delete them.

## Security headers
`next.config.ts` sets the following:
- **CSP:** `default-src 'self'`, specific allowances for Cloudinary, YouTube and Google Maps, `frame-ancestors 'none'`, `object-src 'none'`
- **HSTS:** 2 years, preload
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- A restrictive `Permissions-Policy`
- COOP same-origin

The CSP still allows `'unsafe-inline'` for scripts because Next.js injects inline hydration data. Removing it would require per-request nonces, which disables page caching. `'unsafe-eval'` is only allowed in development.

## Backups & recovery
- **Database:** enable Atlas backups. Flex and dedicated tiers include snapshots, while the free M0 tier does not. As an extra copy, run `npm run backup` (for example weekly) and store the output somewhere private.
  - To restore one collection: `mongoimport --uri "$MONGODB_URI" --collection <name> --file <name>.json --jsonArray --drop`
- **Media:** Cloudinary keeps originals. Turn on Cloudinary's backup option if the plan includes it. Otherwise, download the media folder periodically.
- **Accidental deletion:** goats, pages, breeds, services and gallery items go to **Trash** first and can be restored. Deleting media is permanent, and the CMS lists everywhere the file is used before you confirm.

## Before going live (checklist)
- [ ] Use a different `AUTH_SECRET` for each environment. Use a dedicated Atlas DB user with `readWrite` on this database only.
- [ ] Remove `ADMIN_PASSWORD` from env files once the admin exists.
- [ ] Try `/admin` and `/api/admin/goats` logged out (expect a redirect and a 401). Check that logout and "sign out everywhere" end sessions.
- [ ] Try uploading an SVG, a renamed `.exe` and an oversize video (all should be rejected).
- [ ] Run `npm audit` (0 vulnerabilities at handover). Check the headers with securityheaders.com.
- [ ] If any credential is ever exposed, rotate it. Changing `AUTH_SECRET` signs everyone out.

## Cryptography inventory & post-quantum (PQC) readiness
| Use | Algorithm | Provider | How to change |
|---|---|---|---|
| HTTPS / TLS | Negotiated by Vercel's edge | Vercel | Platform-managed |
| Admin session tokens | HMAC-SHA-256 (JWT HS256) | `jose` | `src/lib/auth.ts` |
| Password hashing | bcrypt, cost 12 | `bcryptjs` | `src/lib/auth.ts` / API routes; hashes re-created on next password change |
| Upload signatures | SHA-1 request signature (Cloudinary protocol default) | `cloudinary` | Enable SHA-256 in the Cloudinary account and set `signature_algorithm` in `src/lib/storage/index.ts` |
| Random values | Web Crypto `randomUUID` | Node / Edge runtime | — |
| Database transport | TLS | MongoDB Atlas | Platform-managed |

- **No custom cryptography** is implemented, and no PQC library is bundled. A website like this has no use for application-level public-key cryptography.
- Symmetric primitives such as HMAC-SHA-256 and bcrypt are not the main quantum risk. That risk sits in TLS key exchange, which Vercel and Atlas manage.
- When these platforms enable hybrid post-quantum key exchange (for example X25519 + **ML-KEM**, FIPS 203), the site gets it without code changes. NIST's signature standards, **ML-DSA** (FIPS 204) and **SLH-DSA** (FIPS 205), would only matter if the app added certificates or document signing of its own.
- The site should **not** be described as "quantum-safe" unless that has been independently verified for the full stack.
