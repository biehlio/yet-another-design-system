# Cloudflare Pages releases (#14)

## Hosting contract

Use **Pages Git integration**, not GitHub Actions, Workers, or a Direct Upload project. Pushes to non-production branches produce previews. The only production branch is `production`; ordinary pushes to `master` must never change production. A maintainer may advance `production` to an already verified revision **only with owner authorization**. Do not configure `master` as production for convenience.

The showcase deploys only `out/`. Payload, SQLite, local credentials, Notion and a runtime registry API are not required. Storybook is a code-side reference; Figma remains deferred. The site’s Storybook resource links currently lead to the README setup instructions, not a hosted Storybook service.

## One-time dashboard connection (owner)

Wrangler can upload to a connected project but cannot authorize the GitHub app connection on your behalf. Do not create a Direct Upload project: it cannot be converted to Git integration.

1. Open [Workers & Pages](https://dash.cloudflare.com/) in the intended account. Create a **Pages** application by importing the Git repository `biehlio/yet-another-design-system`. Authorize the Cloudflare GitHub app for this repository only. Suggested project name: `yet-another-design-system`.
2. Set the production branch to `production`, root directory to the repository root, framework preset to **None**, build command to `pnpm release:build`, and output directory to `out`.
3. Set build environment variables `NODE_VERSION=24` and `PNPM_VERSION=10.30.3` for both production and preview. Pages supplies `CF_PAGES_COMMIT_SHA`; **do not override it**. Do not add CMS/Notion secrets. Keep build caching optional; the gate does not trust a cached export.
4. Enable automatic preview builds for non-production branches, including `master`. The `production` branch must be owner-controlled (protect it in GitHub before permitting production pushes). Do not create or advance it until a preview passes verification and the owner authorizes promotion. If the dashboard requires an existing production branch or starts a production deployment during setup, **stop and obtain authorization** rather than deploying `master` as production.
5. Record the project name, account ID, generated `pages.dev` hostname, production branch, build settings and GitHub integration in the release record below. Do not attach custom domains or change DNS as part of preview setup.

The build gate runs lint, type checking, launcher tests, release CLI tests, static export, shadcn registry validation and checks of pinned launch commands and the exported 404 page. A failed command fails the Pages build; Pages keeps its previous successful deployment. Browser/real-consumer checks are separate, against the actual preview, before any production promotion.

## Verify a candidate

Commit and publish the candidate revision to a non-production branch (pushing requires operator authorization). Cloudflare builds that revision automatically. Do not build uncommitted component changes and claim the resulting HEAD-pinned commands install those changes.

From a clean checkout of that exact revision, with Node 24, pnpm 10.30.3 and Google Chrome installed:

```sh
pnpm install --frozen-lockfile
pnpm release:verify https://<deployment-id>.<project>.pages.dev <full-40-character-sha>
```

Use the **immutable deployment URL**, not the mutable branch alias. This checks the hosted revision marker, direct routes/reloads, assets, unknown-route HTTP 404, exact install pins, legacy landing anchors, hydrated pointer/keyboard/reset behavior and light/dark references. It builds Storybook from the same checkout and runs the core interaction suite. Finally it runs the real displayed GitHub-pinned Button install in a fresh initialized consumer, compiles the copied snippets with TypeScript/Vite/Next and exercises them in both themes. A local registry server is used only when `test:button:registry` is run **without** a revision; that is not evidence of a published install.

On success, save `.next/release-verification.json` and the build/test logs with the deployment ID. Absence of that report or any failed check blocks promotion. Recheck the resource links on `/button/`, `/card/`, `/switch/`: GitHub source links must resolve at the candidate SHA; the README Storybook instructions must be reachable. No placeholder Figma links are allowed.

For local gate checks, use `pnpm release:build`, then `pnpm release:check`. The latter accepts an alternate export directory. `out/release.json` identifies the actual checkout; a conflicting `CF_PAGES_COMMIT_SHA` is rejected.

## Promotion and rollback (not authorized by preview work)

1. Inventory current production domains and integrations. Record the current deployment ID, immutable URL, revision and rollback target. Confirm the previous target is a successful **production** deployment, not a preview (Pages rollback does not promote previews).
2. Save the verified candidate’s export, verification report and logs outside the build workspace. Preserve its Git commit/tag and lockfile. Do not delete previous successful production deployments.
3. Obtain explicit owner approval for the candidate and any traffic changes. In the Pages **production** build environment only, set `YADS_APPROVED_PRODUCTION_SHA` to that exact SHA and record the approval. The gate rejects `production` branch builds without this exact-match approval; never set this variable for previews. Advance the protected `production` branch to the **same tested SHA**, not a merge commit or newer `master`. Native Git builds use the same gate; failed candidates must not replace the current deployment.
4. Before custom-domain cutover, run `release:verify` against the new production deployment’s immutable URL and confirm its revision equals the preview. Then make only the authorized DNS/domain changes, and run the verifier against the live hostname. Record timestamps/results. A production rebuild is not byte-identical artifact promotion, so it must be rechecked before cutover.
5. To roll back, use **Pages → project → Deployments → previous successful production deployment → Rollback to this deployment**, then verify its revision marker, direct routes, controls and live domain. Record the rollback deployment ID and checks. Align the protected production branch with the rollback revision before any future push; otherwise the next build may undo the rollback. If there is no prior production deployment, do not invent a rollback target: retain the incumbent hosting/DNS until initial verification passes.

No project deletion, domain migration, or Vercel/GitHub Pages removal is implied by this ticket. The README has no remaining Vercel deployment recommendation; `.vercel` in `.gitignore` is harmless local metadata exclusion.

## Initial inventory / execution record

Inspected 2026-12-03 via existing Wrangler OAuth login and GitHub API:

- Cloudflare account `f1e062c3e61d1393249717494bc57158`: **no Pages projects**.
- Existing Workers: `beadhead`, `biehl-io`, `biehluxor`, `grand-jury-hub`, `mymagalode`. None identified as this repository; none modified. This is not a complete DNS/custom-domain inventory and does not authorize cutover.
- GitHub Pages is configured from `master` at repository root, with no custom CNAME, at `https://biehlio.github.io/yet-another-design-system/`. Do not disable it without approval.
- No GitHub Actions deployment workflow was added. No Cloudflare project, deployment, build trigger or DNS record has been changed by this implementation.
- **Pending:** owner GitHub connection / production-branch protection, Pages project ID and configuration, candidate push, immutable preview URL, published GitHub-pinned consumer check, production/domain inventory and approval. #14 stays open until live verification and authorized production work are complete.

For each deployment, append: project/account, SHA, deployment ID and immutable URL, preview/production environment, gate results, verifier report location, resource-link results, prior production/rollback ID, owner approval, domain changes and production smoke results. Do not record tokens or local CMS credentials.

## References

- [Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)
- [Direct Upload limitations](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- [Rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)
