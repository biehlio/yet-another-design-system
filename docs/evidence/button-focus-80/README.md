# #80 original review evidence — provisional working tree

**Final clean committed-A checks are retained separately in
[committed-final/README.md](committed-final/README.md).** Both independent review
axes approved the unchanged candidate; final parent acceptance is pending.
The original evidence below remains historical, not a clean-commit claim.

Read `../../button-focus-accessibility.md` for scope, two red/green slices, exact
provenance, contrast outcomes, W3C Note 2 qualification and limitations. This is
implementation evidence pending independent Standards/Spec review, not acceptance.

- `base-sha.txt`, `issue.json`, `parent.json`, `blockers.json`, `dependencies.json`:
  fixed clean starting point, complete issue/spec and accepted closed blockers.
- `tested-code-manifest.json`, `tested-code.diff.json`: eight tested source paths,
  hashes and complete patch. Identity is
  `48bd4c547929917253410d49742435aec7ee3ba7c436d3920132191113649925`.
- `commands.jsonl`, `logs/*.json`: exact commands/times/source manifests and full
  stdout/stderr for every recorded test run. JSON encoding preserves transcript
  bytes without turning upstream log whitespace into new source whitespace.
  **Use `candidate-*` (17 passes) and `restored-candidate-*` (3 passes)** for the
  unchanged candidate. Earlier `final-*` names describe an earlier candidate,
  before the second visible-focus correction, and are not final results.
- `summary.json`, `environment.json`: counts and measured outcomes, not a WCAG
  certification. Raw whole-page axe incompletes are retained separately from
  their independently measured per-node resolutions.
- `red/occlusion/`, `red/destination/`: observed covered focus and zero-paint
  destination failure. Their command logs are `sections-red.json` and
  `destination-red.json`. Current tests retain those externally observable
  contracts; historical command manifests retain the actual earlier test hashes.
- `showcase/<theme-layout>/`: settled sequential focus order, accessible snapshots,
  hit tests/occluders, menu/disclosure/loading transitions and screenshots; actual
  Chrome Settings screenshots/readbacks; focused-versus-blurred destination paint.
- `consumer-focus/<theme-layout>/`: corresponding independent installed matrix,
  loading and native/form/link transitions. `native-transitions.json` retains
  every per-step record plus its initiating key; redundant individual native-step
  JSON copies are omitted only after checking all their fields are identical.
- `contrast/<theme>/`: initial narrow and dynamic whole-page axe JSON; original
  content mapping in `outcomes.json`; each node's measured colors/threshold,
  visible text/raster pixel corroboration and screenshot; `unresolved.json` is
  empty. `variants/` retains six variants × normal/hover/focus text and ring
  contrast, screenshots/raster samples, and a representative action icon.
- `original-unknowns.json`: original selectors/HTML/reasons, including the four
  Installation paragraph/inline-code nodes sometimes described as code tokens.
- `layout/`, `consumer-layout/`: full #79 layout/text/spacing regression results,
  screenshots and copied-source/native contracts. Ordinary labels are separate
  from the unchanged adversarial escaping installation; no reflow claim for that
  deliberately unbreakable adversarial label is made.
- `naming-axe/`: 20 scoped #78 name/menu scans, zero violations/incompletes.
- `baseline-reveal/`, `replay-baseline.json`: additional original-product keyboard
  reveal procedure, every key/scroll/focus result, screenshots, baseline-source
  assertion and exact candidate restoration. The replay temporarily built original
  product source, then restored the candidate and reran release/focus/contrast.
- `scope-decision.json`: supervisor direction to retain the close-on-exit usability
  correction with qualified normative classification, **not acceptance**. Spec
  review should assess this qualification and behavior scope.
- `standards-sources.txt`, `standards/*.json`: complete pinned baseline project
  standards, applicable skill references and primary W3C pages with URL/hash/body.
  Focus Not Obscured's user-opened-content Note 2 is explicitly retained.
- `installed/`: actual fresh CLI payload and consumer source/config/lockfile.
  Consumer files have an archival **`.txt` suffix** solely to keep root TS/ESLint
  globs from treating the retained source as a second app. Bytes are unchanged;
  remove only that suffix to reconstruct. The separately retained
  `fixture-vite.config.mjs.txt` supplies the unchanged Vite setup source
  (`tests/fixtures/button-registry/vite.config.mjs`); copy it as `vite.config.mjs`.
  This setup source is explicitly not a recovered installed-file snapshot; the
  collector omission is disclosed in `packaging-notes.json`.
  `built-artifacts.json` hashes actual
  Vite/Next outputs. This is local candidate delivery, not published GitHub delivery.
- `build-artifacts.json`: restored candidate export hashes, HEAD release marker
  and the explicit working-tree identity warning; not a clean-HEAD build claim.
- `procedures/*.txt`: exact external serial command runner, owned out/ serving
  wrapper, baseline reveal/replay and collector source. They are archival text,
  not additional component test APIs or a dedicated shared-control fixture.
- `cleanup.json`, `packaging-notes.json`, `source-discovery.json`: cleanup,
  disclosed collector correction and TypeScript AST/source localization.

Source tests: `tests/button-focus-smoke.mjs`, `tests/button-contrast-smoke.mjs`,
`tests/helpers/button-focus.mjs`, `tests/helpers/button-contrast.mjs`, existing
`tests/button-registry-consumer.mjs`. Public seams only; one serial owned flow.
No clean-commit, acceptance, issue closure, deployment, speech verification,
other-browser or native Windows High Contrast claim is made.
