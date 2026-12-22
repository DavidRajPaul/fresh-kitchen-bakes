# Fresh Kitchen Bakes

Animation-led, responsive bakery portfolio for Hamilton, Ontario. The site is plain HTML, CSS and JavaScript; no framework or paid dependency. This branch proposes production enquiry infrastructure while retaining the approved animations, gallery, images, fonts, international phone input and original Wix fallback.

## Start here

- [Owner and David setup guide](docs/SETUP_GUIDE.md) — follow on your joint call.
- [Gemini handover](docs/GEMINI_HANDOVER.md) — copy into Gemini.
- [Repository synchronization](docs/SYNC_GUIDE.md) — two repositories without automatic conflicting writes.
- [Architecture, operations and acceptance tests](docs/OPERATIONS.md).

## Preview, build and tests

Node.js 20+ recommended. Run:

```sh
node scripts/build.mjs
node --test tests/inquiry.test.mjs
python3 -m http.server 8000 --directory dist
```

Static-only preview cannot submit enquiries; use the Wix fallback or a configured Cloudflare Pages deployment. The build copies only public assets into dist; backend code, tests, private configuration and docs are excluded. Keep noindex until the bakery owner approves the live website and privacy notice.

Production: Cloudflare Pages Free + Pages Function + Turnstile Free + owner-operated Google Apps Script, Sheets and MailApp. The Google URL and secrets are runtime configuration, never browser code. No real accounts or live endpoint are provisioned by this PR.

Review bakery photos, inspiration images, claims, business address, permission to publish, privacy notice, retention and contact details with the owner. Font license notices included. This is an enquiry system, not a payment or booking service.
