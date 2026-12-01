# Yet Another Design System

The showcase reads `src/lib/catalog.json` from Git. Payload is an optional local editor: SQLite, CMS credentials and even the CMS dependencies are **not** needed to build or serve the showcase.

## Run the showcase

Use Node 24 LTS (24.22.3 or newer for Payload) and pnpm 10.30.3. From the repo root:

```sh
pnpm install --frozen-lockfile
pnpm dev           # http://localhost:3000/button/
# In a separate terminal:
pnpm storybook     # http://localhost:6006
```

## Edit the catalog with Payload

The `cms` directory is a separate Next.js app. On a fresh checkout, run:

```sh
cd cms
pnpm install --frozen-lockfile
# One time only: generate a private local secret without overwriting an existing one.
(umask 077; set -C; printf 'PAYLOAD_SECRET=%s\n' "$(openssl rand -hex 32)" > .env.local)
pnpm seed
pnpm dev
```

Open <http://127.0.0.1:3001/admin> and create your first local user. Seed imports missing slugs from the checked-in snapshot; it does not overwrite existing entries. The starter catalog contains Colors, Button, Card and Switch. These are navigation entries for the current demo, not a list of released registry packages.

Edit **Catalog** entries (name, unique slug, group and position) and check **Published** on those to include. To update the showcase, run from the repo root:

```sh
pnpm --dir cms run export
git diff -- src/lib/catalog.json
```

The export contains only published names, groups and slugs, sorted by position then slug. Unpublishing the last entry exports an empty list: the homepage remains available, but there are no catalog links or item pages. The slugs `404` and `index` are reserved. Review the snapshot and commit it with the release. An admin edit alone cannot change the public site. SQLite data and the secret stay in `cms` and are ignored by Git. No data is imported from or written to a Notion workspace.

## Verify a release

```sh
pnpm --dir cms test    # round-trip and validation checks with disposable SQLite databases
pnpm lint && pnpm typecheck
pnpm build             # emits the static site in out/; fetches JetBrains Mono at build time
pnpm build-storybook
pnpm start             # local preview of out/ using Python 3
```

For Switch, run `pnpm test:switch http://localhost:3000` against the static preview with Google Chrome installed. This validates the local registry manifest and sources, the `/#switch` handoff, copied revision-pinned command, usage snippet, labels, keyboard focus, on/off and disabled states, and light/dark styles at desktop and mobile widths. Screenshots are written to the system temporary directory. Switch installs its Radix dependency and scoped CSS automatically; no separate theme install is needed. Commit and push the candidate before verifying its GitHub address: a working-tree build pins commands to HEAD, not uncommitted changes. Figma parity remains gated by issue #17.

In a separate terminal, serve the built stories with `python3 -m http.server 6006 --bind 127.0.0.1 --directory storybook-static`. With Google Chrome installed, run `pnpm test:smoke http://localhost:3000 http://localhost:6006` to exercise the sidebar, demo Switch, light/dark menu and primary Button story. Only `out/` is needed on the static host; do not deploy the CMS, SQLite database, or local preview server.
