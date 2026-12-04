# Table, Avatar and Separator integration

## Scope and merge recipe

Work only on `chore/table-avatar-separator-integration`, from base
`02940a76b08f1ab81305094d20ed00af0eb40705`. Merge with `git merge --no-ff`, in order:

1. Table: `83d2431`.
2. Avatar: `01b4a9c8fb278b24ad1cc1c3c20c80bc7995f208`.
3. Separator: `0167377`.

Table merged without conflicts. Avatar conflicted in the showcase route imports
and map, and the install item union and standalone-sample exclusions. Separator
conflicted in package scripts, registry items and the install union/exclusions.
Resolve each additively, preserving every base and owner contribution. The
catalog, README and lockfile merged automatically; verify their full union too.
Preserve all release scripts and release source files. Dependency declarations,
lockfile importer/package/snapshot entries (including empty snapshots), and
existing resolved versions must remain exact. No lockfile regeneration is needed.

Component-owned implementations, styles, examples, docs, stories, tests and
fixtures remain byte-identical to their durable owner heads. Integration changes
only shared wiring and this recipe. Source bugs require an owning-branch fix and
subsequent merge, not a divergent implementation here.

## Reproduction and evidence

Use Node 24 and pnpm 10.30.3. Run `pnpm install --frozen-lockfile` in this
worktree's own node_modules directory, never a symlink. Commit this document
before final gates so built links and evidence refer to the report-bearing HEAD.

On that exact HEAD run:

- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm build-storybook`,
  `pnpm audit --prod`.
- `pnpm test:table`, `pnpm test:table:registry`, `pnpm test:table:storybook`.
- `pnpm test:avatar`, `pnpm test:avatar:registry`, `pnpm test:avatar:storybook`.
- `pnpm test:separator`, `pnpm test:separator:registry`,
  `pnpm test:separator:storybook`.
- `pnpm test:input`, `pnpm test:badge`, `pnpm test:skeleton`, `pnpm test:field`.
- `node --test tests/release.test.mjs`.

Run browser/clipboard suites serially. Tests serve owned artifacts on
kernel-allocated loopback ports and close their own servers/browsers; never kill
unrelated listeners. Full logs, exact command SHAs, exit codes, structural union
checks, component byte-identity results and final clean/index evidence live at
`/tmp/yads-data-identity-reviews/manifest.json`, outside this repository to avoid
self-referential commit hashes. The manifest records actual outcomes; this recipe
does not claim gates passed in advance.

## Limits and acceptance

Fresh concurrent read-only reviews and parent acceptance remain required. Review
findings about source behavior must be routed to the owning component branch;
merge any resulting fix and rerun affected exact-final-head gates. Do not edit
master or owner branches, push, open PRs, close issues, or publish a release.
Browser/DOM accessibility checks do not establish physical screen-reader
verification. Local shadcn consumer tests do not prove unpublished GitHub URL
availability. Component documentation records additional supported behavior and
verification limits. External logs and reviewer reports are local evidence, not
repository artifacts. Parent acceptance is a separate final review gate.
