# Fresh Kitchen Bakes

Animation-led, responsive bakery portfolio for Hamilton, Ontario. The site is plain HTML, CSS and JavaScript; no framework or paid dependency. The production enquiry form retains the approved animations, gallery, images and fonts, with a Canada-first phone selector and direct email support for failures.

## Start here

- [Owner and David setup guide](docs/SETUP_GUIDE.md) — follow on your joint call.
- [Gemini handover](docs/GEMINI_HANDOVER.md) — copy into Gemini.
- [Repository synchronization](docs/SYNC_GUIDE.md) — one-way, verified automatic mirroring.
- [Architecture, operations and acceptance tests](docs/OPERATIONS.md).

## Preview, build and tests

Node.js 20+ recommended. Run:

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
python3 -m http.server 8000 --directory dist
```

Static-only preview cannot submit enquiries; use a configured Cloudflare Pages deployment to test the end-to-end inquiry flow. The build copies only public assets into dist; backend code, tests, private configuration and docs are excluded. The public site allows indexing and includes a canonical URL, sitemap and social metadata. The bakery owner remains responsible for approving claims and privacy practices.

Production: Cloudflare Pages Free + Pages Function + Turnstile Free + owner-operated Google Apps Script, Sheets and MailApp. The Google URL and secrets are runtime configuration, never browser code. Production is deployed to https://fresh-kitchen-bakes.pages.dev/ by GitHub Actions.

Review bakery photos, inspiration images, claims, business address, permission to publish, privacy notice, retention and contact details with the owner. Font license notices included. This is an enquiry system, not a payment or booking service.
