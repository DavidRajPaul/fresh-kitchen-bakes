# Repository synchronization

Production source of truth after approval: glorisprema/Fresh-Kitchen-Bakes/main. DavidRajPaul/fresh-kitchen-bakes/main is the synchronized development/backup. No automatic two-way mirroring, no force pushes, no secrets in Git.

Initial transfer (only after owner authorizes and collaborator access confirmed; sister repo must be truly empty):
```sh
git clone https://github.com/DavidRajPaul/fresh-kitchen-bakes.git
cd fresh-kitchen-bakes
git switch main
git pull --ff-only origin main
# Ensure only reviewed production changes are merged; review git log and tests.
git remote add bakery https://github.com/glorisprema/Fresh-Kitchen-Bakes.git
git ls-remote --heads bakery
# If empty, with owner approval:
git push bakery main:main
```
If not empty, fetch and inspect both histories; do not overwrite. Agree on a merge/migration and preserve her changes.

Later work: fetch both remotes; start feature branch from bakery/main, commit, test, push feature branch to bakery and open PR for owner/David review. Once merged, fetch bakery and origin and check `git log --oneline --left-right origin/main...bakery/main`. If backup is strictly behind, `git switch main; git merge --ff-only bakery/main; git push origin main`. If diverged, stop and reconcile with David via reviewed PR; don't force push. Gemini must coordinate branches with David. Cloudflare builds only production main on merge; previews must not use production secrets. Revoke access when no longer needed. Private repo visibility change requires separate consent and verification that Cloudflare and GitHub connectors retain access.
