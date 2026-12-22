# Joint setup call — Fresh Kitchen Bakes

## Before the call — David
1. Review this branch and pull request; run the tests. Do not merge or deploy to GitHub Pages blindly, because the new enquiry form requires Pages Functions.
2. Sister owns production. Accept collaborator invitation; confirm ChatGPT/GitHub access separately. Only after her approval, transfer the approved commits to her repository using SYNC_GUIDE.md. No repository visibility change in this PR.
3. Generate a random shared secret locally, e.g. `openssl rand -hex 32`. Send it securely to your sister if necessary, never in a chat transcript, screenshot, email, GitHub or frontend. Prefer generating on her laptop/password manager. Keep a backup in her password manager.

## On the call — sister controls her own laptop
### 1. GitHub
Open https://github.com/glorisprema/Fresh-Kitchen-Bakes → Settings → Collaborators → Add people → DavidRajPaul. David accepts. If the empty repo does not show main yet, wait for David to transfer approved code. No manual README needed. Do not change visibility until deployment and access are verified.

### 2. Google Sheets
Sign into the bakery Google account. Open https://sheets.new and name it **Fresh Kitchen Bakes - Customer Enquiries**. Rename the first tab **Enquiries**. Leave it empty (setup will add headers). If you already created the 11-header sheet from earlier instructions, setup adds column L when it contains only those headers. Keep sharing Restricted; never publish to web. Copy the spreadsheet ID between /d/ and /edit, privately.

### 3. Apps Script
In the Sheet, Extensions → Apps Script. Name the project Fresh Kitchen Bakes - Enquiry Backend. Replace the sample Code.gs with the exact code from backend/Code.gs in the approved repository. Save. In Project Settings (gear) → Script Properties, add:

| Name | Value |
| --- | --- |
| SPREADSHEET_ID | your private Sheet ID |
| SHEET_NAME | Enquiries |
| NOTIFICATION_EMAIL | bakery inbox you own |
| BACKEND_SECRET | the generated 64-character random hex secret |

Set the Sheet time zone to Toronto (File → Settings). Select setupEnquirySheet in the Apps Script toolbar → Run → authorize only the Sheets and mail permissions shown. If Google warns about an unverified app, proceed only if it is your own reviewed script. Confirm headers including Email Status and Payload Hash. This setup checks quota but doesn't send mail.

Deploy → New deployment → gear → Web app → description Fresh Kitchen Bakes API → Execute as Me → Who has access Anyone → Deploy. Select Anyone, not just signed-in users; the customer does not need a Google account. If the option is unavailable (Workspace admin policy), stop and use the original Wix form until resolved. Copy the /exec web app URL, not /dev. The public web app accepts only POST requests containing the server secret, validates data and never returns customer details. For updates, use Deploy → Manage deployments → edit → New version → Deploy, maintaining the same URL. Reauthorize if necessary. Do not share the project, secret or Sheet publicly.

### 4. Cloudflare Pages — sister
Create a free account at https://dash.cloudflare.com/sign-up. Verify email. In Workers & Pages, create a Pages project using Git integration (not a new Workers application), connect GitHub and authorize only the official bakery repo. Wait until David transfers the reviewed code. Configure:

- Production branch: main
- Root directory: repository root (blank/default)
- Framework preset: None
- Build command: node scripts/build.mjs
- Build output directory: dist
- Node version: 20 or a supported newer LTS
- Free plan; no paid add-ons.

Deploy to obtain the actual pages.dev hostname. The form intentionally fails closed until configured.

### 5. Turnstile — sister
In Cloudflare dashboard, open Turnstile → Add widget, choose Managed, enter the exact production hostname (without https:// or path). If testing a preview, create a separate widget restricted to that exact preview hostname and use a separate test sheet/deployment/secret. Do not allow all domains. Save and copy the public site key and private secret key.
In Pages project → Settings → Variables and Secrets (Production), configure:

| Name | Type | Value |
| --- | --- | --- |
| APPS_SCRIPT_URL | Secret | exact Apps Script /exec URL |
| BACKEND_SECRET | Secret | same secret as in Script Properties |
| TURNSTILE_SITE_KEY | Text | public Turnstile site key |
| TURNSTILE_SECRET_KEY | Secret | Turnstile private secret |

Redeploy after saving runtime bindings. Do not put them in repository files or build-time public variables. Preview environments should have their own test bindings or remain disabled. Do not publish any real customer data in preview.

### 6. Joint acceptance tests
Follow OPERATIONS.md. David opens production URL in private/incognito mode, fills an explicitly labeled test enquiry, passes Turnstile and sends. Sister verifies one row plus inbox email, reply-to and reference; check spam if necessary. Test optional email blank, invalid fields, repeated clicks, retry, and phone. Test on iPhone and Android. Remove test records and email once done. Until real end-to-end checks pass, keep Wix fallback and noindex; do not claim the new site is ready.

### 7. Go live only after joint approval
Review all current published contact/address details (especially if this is a home address), image permissions, wording and privacy notice. Agree retention and access. Remove noindex only in a reviewed go-live change; don't remove fallback until replacement has proven reliable. If desired, make both repositories private after verifying connector access and Cloudflare authorization. Confirm private repo deployment still works; the published frontend is always inspectable. A custom domain is optional and normally costs money.

## Official documentation
- [Google web apps](https://developers.google.com/apps-script/guides/web)
- [Google quotas](https://developers.google.com/apps-script/guides/services/quotas)
- [Pages builds](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Pages bindings and secrets](https://developers.cloudflare.com/pages/functions/bindings/)
- [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/)
- [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
