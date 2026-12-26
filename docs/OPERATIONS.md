# Architecture and operations

Browser → same-origin /api/inquiry Pages Function → Turnstile siteverify → authenticated Google Apps Script POST → private Google Sheet → MailApp notification to bakery. The public sitekey is returned by GET /api/inquiry only if configured. Body secret protects Apps Script against bypassing the gateway. No customer history read endpoint. If production configuration is missing, the form fails closed and offers direct bakery email support. The old Wix form is no longer linked for customers.

Validation on both tiers: required first/last name, international phone, product, bounded text, optional email and date, exact UUID, honeypot and token checks; server checks hostname/action and origin. Sheet text is prefixed with an apostrophe to block formula execution. IDs and payload hashes detect changed payloads with the same ID; lock serializes writes; duplicate retries with unchanged data in the same page session return the original reference. No personal information in browser storage, logs or public config. Reloading or editing the inquiry changes the request ID; duplicates across devices, reloads or modified submissions are not guaranteed to be prevented. Cloudflare and Google still process request data as service providers.

Successful UI means **saved**, never guaranteed inbox delivery. Mail success marked SENT; quota or delivery exception marked NEEDS REVIEW; a crash can leave PENDING. Sister checks Sheet at least daily, handles all NEW records and manually contacts affected customers; do not blindly resend PENDING as mail could already have been sent. SENT means MailApp accepted the request, not confirmed receipt by inbox. No automated customer email to avoid spam abuse. Reply-to only when customer supplied email. Daily cap 70 accepted attempts (Toronto calendar day), conservative against consumer MailApp recipient quota (currently 100/day, other scripts share it and quota reset differs). Check free plan quotas periodically. Abuse can still exhaust limits, Turnstile isn't a guarantee. No paid upgrade assumed.

## Acceptance tests (live owner account)
- Incognito visitor can submit without sign-in; UI shows reference after row exists.
- One row with all expected fields; phone + prefix intact; optional email/date/quantity accepted. Formula-like text remains literal.
- Bakery receives notification, subject includes reference, reply-to points to customer if supplied. When email omitted, no customer reply-to; call phone.
- Simulate delivery failure in TEST ONLY by exhausting/disabling mail in a separate test project or mocking MailApp; row saved and status needs review. No live quota exhaustion.
- Same request ID and data after an ambiguous connection failure produces one row (must obtain a fresh Turnstile token). Change payload with same ID returns conflict. Never inject synthetic failures into real production.
- Missing/invalid token, honeypot, foreign origin, malformed and oversized payloads rejected; direct Apps Script without secret cannot create rows.
- No GET or API response exposes private Sheet rows, email secret or Apps Script URL. Inspect built dist and deployment URL paths for private files.
- Gallery, animation, reduced motion, menus and fallback work on mobile and desktop.
- Test production and separate preview bindings; ensure no preview writes to production.

## Privacy and maintenance
Owner must approve the draft privacy notice, define retention/deletion practice and check applicable privacy obligations before launch; this is not a legal compliance certification. Avoid health/payment info; keep Sheet and mailbox access limited, use strong account security and remove old enquiries consistently from Sheet, mailbox and any backups when appropriate. The legacy Wix form is an independently managed emergency fallback only; it is not linked from the public website. The public footer lists the city, not the owner's residential street address.
If spam or secret compromise: temporarily remove backend binding/disable Apps Script deployment, rotate shared secret in both services, redeploy and test. Disable compromised Turnstile key and replace. For rollback, use Cloudflare deployment rollback and retain direct bakery email support; never roll back secrets to leaked values. Review Apps Script executions and Cloudflare errors without logging payloads. 
