# Repository synchronization

## Production and ownership

- Primary development and Cloudflare deployment: `DavidRajPaul/fresh-kitchen-bakes/main`.
- Synchronized bakery copy: `glorisprema/Fresh-Kitchen-Bakes/main`.
- Keep normal changes in the primary repository. The bakery owner retains ownership of her own repository and Google/Cloudflare resources.

## Automatic synchronization

The bakery repository's **Mirror verified bakery source** GitHub Actions workflow pulls the public primary main branch every 15 minutes (GitHub schedules may be delayed). It can also be started manually from the Actions tab. It uses the bakery repository's temporary built-in GitHub Actions token, not a personal access token, and waits until the exact primary revision has successfully deployed to the existing Cloudflare Pages project.

Files outside repository-specific GitHub Actions workflows and the mirror checkpoint are synchronized. Histories will have different commit IDs. The destination's workflow files and `.github/fkb-upstream-sha` checkpoint are intentionally kept local. The primary deployment workflow is the only production publisher; the mirror never deploys separately.

The mirror compares the entire synchronized tree to its last upstream revision, refuses to overwrite independent changes, verifies the staged result against the source and pushes only as a fast-forward. It never force-pushes, deletes a branch, or copies GitHub/Cloudflare secrets. The workflow checks the primary's public deployment history before copying updates.

## Daily workflow

1. Make changes on a feature branch in David's repository.
2. Review, test and merge to primary main.
3. GitHub Actions deploys Cloudflare; the next successful mirror run copies the deployed version into the bakery repository.
4. Verify both Actions runs if needed. The bakery owner need not perform routine technical steps.

If a mirror fails because the bakery copy contains independent changes, stop and review those changes with its owner. Merge intended changes into the primary repository, reconcile the destination with a reviewed commit, then rerun the mirror. Do not force-push or blindly reset either repository.

## Before changing visibility

Both repositories are currently public. A private primary cannot be fetched anonymously; configure a narrowly scoped read credential or an owner-authorized GitHub App before changing visibility, and re-test mirroring plus Cloudflare. Never use a broad personal token. GitHub may disable scheduled workflows in public repositories after 60 days of inactivity; re-enable the workflow from Actions if necessary. No visibility changes are authorized by this document.
