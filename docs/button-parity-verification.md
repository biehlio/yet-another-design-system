# Button documentation parity: acceptance record

Scope: #24 integrates #20–#23 against #19’s agreed coverage/usability checklist.
The initial #24 worktree was `feat/button-docs-finish`, based on `51d2b30`.
The integrated product candidate is `0cbf996d271c300e4599f0c0e83f4cf29db9e0c2`
on `feat/button-documentation-parity`. No Card/Switch migration, landing visual
changes, merge into master or deployment is included.

## Final independent acceptance

A clean-clone validation of the integrated product candidate passed frozen
installation, local tests (6/6), typecheck, lint, Next static export, Storybook
build, all page/playground/gallery/link browser suites, all three local registry
consumer suites, all Storybook suites (32 core stories plus gallery/link stories,
both themes), and the landing/Switch/catalog regression suites. Development-React
hydration passed on both the homepage and Button route. No timing flakes were
observed in this independent run.

Published delivery was then verified using the exact displayed command in a fresh
consumer, not a local registry substitute:

```sh
pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/button#0cbf996d271c300e4599f0c0e83f4cf29db9e0c2
```

The installed public entry, client implementation, variants and CSS were
byte-identical to that candidate. Actual clipboard examples passed TypeScript,
Vite and Next/RSC builds, including server-side `buttonVariants()` calls. All three
consumer behavioral suites also passed with their install target set to the
published GitHub selector. Revision-pinned GitHub component source, style source,
and Storybook setup URLs returned HTTP 200; the README anchor exists.

Independent two-axis review of `347d2a4...0cbf996` found **no Spec findings** and
**no hard Standards violations**. Standards noted one nonblocking maintenance
issue: the playground consumer suite duplicates setup from the shared fresh
registry helper. This is accepted as follow-up cleanup, not a product acceptance
failure; a consolidation should preserve the additional Next/RSC coverage and
process-group cleanup. Previous blocking findings (blank-label accessible names
and pending keyboard-focus visibility) were fixed and regression-tested.

Final evidence was retained locally under `/tmp/yads-final-validation-0cbf996/`
(command/log summary and screenshots). These local paths are not portable CI
artifacts. Representative screenshots include desktop opening/API, narrow
light/dark layouts, the mobile section menu, and public-installed gallery/links.
Chrome-only evidence and no screen-reader session remain limitations. Hosted
Storybook is unconfigured; the clearly labeled setup resource is intentional.
No source/test changes were made by the independent validation worker. Subsequent
acceptance-record edits do not change the tested product or registry sources.

The sections below retain the earlier #24 worktree evidence and its then-current
publication limitations for provenance; the public-delivery checks above supersede
those limitations.

## Coverage and evidence

| #19 reader stories | Evidence |
| --- | --- |
| 1–7: intro and configurable opening example | `button-page-smoke.mjs` integrated journey; existing `button-docs-smoke.mjs` controls, reset, every variant/size/icon/state, source agreement and escaping |
| 8–11, 17–18: comparisons, icons, full width, disabled | Existing gallery browser, Storybook and installed-consumer suites; all six variants and four sizes |
| 12–16: loading lifecycle, focus/name/busy/repeat suppression/dimensions | Existing docs/Storybook/loading-consumer checks; native form and reduced-motion coverage; integrated keyboard journey and narrow completed-status wrapping |
| 19–20: navigation and disabled links | Existing link browser, focused Storybook and installed-consumer checks, including pending links, child handlers, recovery and direct-anchor limitations |
| 21–22: customization | All eight actual copied gallery modules installed/built in a fresh consumer; visible className and buttonVariants outcomes |
| 23–25: source usability | Existing independent keyboard expansion, highlighting, full collapsed clipboard modules and honest failure feedback; integrated configure/copy/reset journey |
| 26–28: section navigation | New full-page browser suite: all 17 TOC/heading targets, passive active tracking, history back/forward, sticky rail, mobile Tab/Enter/Space/Escape and destination focus, fresh fragment reloads after hydration |
| 29: installation | Pinned command/copy checked; real shadcn CLI installs current **local** registry payload (public candidate delivery remains unverified) |
| 30–32: reference/resources | API types/defaults/native attributes, accessibility, direct-anchor contract and server-neutral buttonVariants guidance; revision-pinned source/style/setup targets checked. No hosted Storybook exists; approved substitution is explicitly labelled local setup instructions |
| 33–34: theme/narrow usability | Full-page suite at 1440/1024/768/390/320 in both themes, contained keyboard-scrollable API table, wrapping previews and no document overflow; existing code scrolling/highlighting tests |
| 35: consumer delivery | Three fresh-consumer suites verify actual clipboard modules against the local candidate registry, including Vite and Next/RSC builds. **Not proof of an unpublished GitHub install** |
| 36: unaffected pages | Existing landing, Switch, catalog smoke and core Storybook checks; Card/Switch keep their original page implementation |

## Executed verification

Environment: macOS, Node `24.10.0`, pnpm `10.30.3`, local Chrome
`158.0.8127.89`. `pnpm install --frozen-lockfile` passed. Build scripts for the
two esbuild versions were skipped by pnpm’s existing policy; builds still passed.

All commands below passed against this worktree’s built artifacts. Owned Python
servers used automatically allocated loopback ports (`55801` for `out/`, `56345`
for `storybook-static/`), not pre-existing listeners.

```sh
pnpm test:local                  # 6/6, isolated final run
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
pnpm test:button:page http://127.0.0.1:55801
pnpm test:button http://127.0.0.1:55801
node tests/button-gallery-smoke.mjs http://127.0.0.1:55801
node tests/button-links-smoke.mjs http://127.0.0.1:55801
pnpm test:button:registry http://127.0.0.1:55801
node tests/button-gallery-registry-consumer.mjs http://127.0.0.1:55801
node tests/button-links-registry-consumer.mjs http://127.0.0.1:55801
pnpm test:storybook http://127.0.0.1:56345  # 32 core stories, both themes
node tests/button-gallery-storybook.mjs http://127.0.0.1:56345
node tests/button-links-storybook.mjs http://127.0.0.1:56345
pnpm test:smoke http://127.0.0.1:55801 http://127.0.0.1:56345
pnpm test:landing http://127.0.0.1:55801
pnpm test:switch http://127.0.0.1:55801
pnpm test:theme http://127.0.0.1:55801
```

Additionally, `pnpm test:theme http://127.0.0.1:64214` passed against an owned
Next development server, where React’s hydration diagnostics are available. That
server process group was stopped after verification. Static servers were also
stopped after final checks. Fresh consumers clean up their own processes/files.
No external listener was stopped, and no files remain staged.

The new page test first failed on absent navigation. Later fresh-reload tests
caught hydration/font scroll drift; one-time fragment realignment fixes it without
undoing reader interaction. Existing link tests caught a transparent pending focus
ring from an overly broad docs selector; focus styling is now scoped away from
previews. Existing gallery stories remain complete after page reordering. One
initial concurrent `test:local` run hit an existing shutdown-marker timing race;
two isolated reruns passed, with no launcher changes.

## Visual review and limitations

Actual browser screenshots were inspected for the desktop opening/full-page/API,
narrow opening/API and expanded keyboard section menu in light/dark. The page
retains square/mono/YADS colors, a 736px desktop example column at maximum site
width, the original sidebar, and local-only code/table scrolling.

New screenshots (the widths above):
`/tmp/yads-button-page-{Light,Dark}-{width}.png` (full page),
`/tmp/yads-button-page-{opening,api}-{Light,Dark}-{width}.png`, and
`/tmp/yads-button-page-menu-{Light,Dark}-390.png`.
Existing gallery/link/loading/consumer/Storybook screenshot paths are documented
in `button-documentation.md`, `button-gallery.md` and `button-links.md`.

Limitations: Chrome-only browser evidence, no assistive-technology session, and
no CMS tests (unrelated to this docs-only change). Source/setup URL shape and
revision consistency are checked locally, not remote availability of unpublished
files. Rebuild after committing and recheck public install/source/setup links
**after publishing the candidate**. Hosted Storybook remains unconfigured; no
publication or deployment is claimed. Nested Slot/custom-child blocked
composition remains unsupported, not generalized by this work. Parent final
gates and independent acceptance review remain required.
