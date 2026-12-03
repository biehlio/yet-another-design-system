# Field / Input Group / Select integration rehearsal

Integration-only branch: `chore/field-input-group-select-integration`.
Base: `02bbafb`. This is dry-run coexistence evidence, **not** a merge to master
or an instruction to merge the integration branch upstream.

## Integrated inputs

- Field: `47d95714da41294a2d674f6ea74406ffd0c35aa2` (`feat/field`, #51).
- Input Group: `23ac61e164f347e73dea52824d4c7785329458cf` (`feat/input-group`, #52).
- Select: `d7854af51e72b9e28865645f5811616bf7749ee7`, followed by
  `43d8af0c46430badff4f52f75f87d0fd814ced46` (`feat/select`, #53).
  The follow-up waits for End to focus Pepper before Escape in the keyboard test.

The resulting source merge is `e93d9bc48eb4055c78f9587e8a4766e4a41d007c`.
The following documentation-only commit carries this report. Final validation
logs record their exact checkout hash on the first line; `final-head.txt` and
`final-results.tsv` identify the validated report-bearing HEAD without a
self-referential commit hash in this file.

## Merge recipe

On a separately authorized target branch starting at the base, merge Field,
then Input Group, then the latest Select head with `git merge --no-ff`.
Do not replace whole shared files with either side:

1. `package.json`: retain every existing script and all nine new test scripts;
   retain Select's pinned `@radix-ui/react-select` dependency and lockfile change.
2. `registry.json`: retain all existing items plus the complete `field`,
   `input-group`, and `select` items, including every file target/dependency.
3. `src/lib/catalog.json`: retain all existing entries and the three new slugs.
4. `src/app/[[...slug]]/page.tsx`: retain all imports and showcase map entries.
5. `src/components/showcase-install.tsx`: union all three new item literals;
   preserve Field's omitted Tailwind notice and Input Group's self-contained
   installation notice, leaving the existing notice for all other components.

In this order, Input Group conflicts in all five shared files. Select conflicts
only in package scripts and the install item union; its other additions merge
automatically. The Select test follow-up merges cleanly. Stage only resolved
files and finish each merge before proceeding. Component implementation files
remain exactly those supplied by their owning branches.

## Validation and evidence

Environment: Node `v24.10.0`, pnpm `10.30.3`, Playwright's installed Chrome channel.
Dependencies installed locally with `pnpm install --frozen-lockfile`.

Initial combined HEAD `8f8f2dd218dd517ac9bfded734a5d94ea36485a4` passed lint,
typecheck, build, build-storybook, all nine new component suites, and Input smoke.
After the Select follow-up, the report-bearing HEAD is revalidated with:

- `pnpm install --frozen-lockfile`
- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm build-storybook`
- `pnpm audit --prod`
- `pnpm test:field`, `pnpm test:field:registry`, `pnpm test:field:storybook`
- `pnpm test:input-group`, `pnpm test:input-group:registry`, `pnpm test:input-group:storybook`
- `pnpm test:select`, `pnpm test:select:registry`, `pnpm test:select:storybook`
- `pnpm test:input`, `pnpm test:native-select`

Logs and exit-code manifest are outside the repository at
`/tmp/yads-form-composition-reviews/` (`final-*.log`, `final-results.tsv`,
`final-head.txt`). Merge transcripts and initial validation logs are also there.
Screenshots use each suite's `/tmp/yads-*.png` paths. Browser suites run serially
to avoid clipboard interference. Their existing artifact server binds
`127.0.0.1` with port `0` (kernel allocation), closes its own servers/browsers,
and registry suites delete successful temporary consumers. No unrelated server
is stopped. Built artifacts and local dependencies remain ignored.

The suites exercise local built docs, pinned command/clipboard samples,
fresh real shadcn consumers with no Tailwind/site CSS, dependency/file closure,
TypeScript/Vite builds, forms, keyboard/focus, themes, responsive layouts and
Storybook play functions. Input Group also checks byte-identical primitive
reinstalls; Select remains distinct from existing Native Select.

## Limits

No integration-specific component implementation changes, pushes, PRs, master
changes, or component-branch edits were made. Fresh source reviews were approved
by the orchestrator; final integration acceptance review remains separate.
Public GitHub installation of the unpublished revision is not verified by local
registry consumers. Nonblocking build output includes Storybook chunk-size and
Vite ignored `use client` warnings; dependency installation reports ignored
esbuild build scripts. Production audit on the source merge found no known
vulnerabilities. No component bug was found in the integration gates.
