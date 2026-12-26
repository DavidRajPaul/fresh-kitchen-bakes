# Automatic deployment

The live site uses Cloudflare Pages Direct Upload. Keep the existing project, URL, and runtime secrets. The GitHub Actions workflow in both repositories validates main branch changes. Only `DavidRajPaul/fresh-kitchen-bakes` deploys to production, so the two copies cannot compete for deployment.

## One-time setup (repository administrator)

1. Cloudflare account API tokens: create a custom token with Account / Cloudflare Pages / Edit restricted to the bakery's account. Do not use a global API key. See https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/.
2. In https://github.com/DavidRajPaul/fresh-kitchen-bakes/settings/secrets/actions add repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Do not paste these into source code or chat. The existing Google Apps Script and Turnstile bindings stay in Cloudflare.
3. Add Actions repository variable `ENABLE_PAGES_DEPLOY` with value `true` only after the secrets are set and the Cloudflare production branch is confirmed to be `main`.
4. Open Actions > Bakery production deployment > Run workflow > main. Confirm the run and the live enquiry gateway health check succeed.

## Routine changes

Apply the same reviewed changes to both main branches. Only the David repository deploys automatically after tests pass. The sister repository is a mirrored source copy; direct edits there alone do not deploy. No repeated Cloudflare, Google Apps Script, Sheets or Turnstile setup is needed for ordinary website-only changes. Backend script changes require their own reviewed Apps Script deployment. A failed workflow should be inspected before retrying.

To disable automated deployment, set `ENABLE_PAGES_DEPLOY` to `false`. Keep the existing Pages project and deployments for rollback.
