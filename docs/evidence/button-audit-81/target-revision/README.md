# Required target-state evidence correction

**Implementation ready for independent review, not audit acceptance.**
The first Spec review required synchronized evidence for the original
40×15.8px/16.8px target finding. This archive supplies it; the reviewer must
explicitly accept the node-specific applicability disposition or keep the audit
incomplete and obtain qualified assistance. No product change or sticky exception
waiver was made. The earlier menu disposition was accepted by that Spec review.

## Identity and verification

- Original fixed baseline and unchanged HEAD:
  `6d5573f3ab6ecace0f4b89abd899d677a8e9c72a`.
- Current non-documentation working-tree identity:
  `822772e3f479926d3fb39eef0fa095cec9c39d03a1de2fc9bbeedef8ddefb6b7`.
- `tested-code-manifest.json` and `tested-code.diff.json` include all new tests,
  not an empty HEAD comparison. Only `button-audit.mjs` and
  `button-target-audit.mjs` changed since the prior 23-command identity; no `src`
  object changed. Tests remain uncommitted/unstaged; metadata pins baseline HEAD,
  not these test edits. The prior manifest and results remain one directory above.
- [summary.json](summary.json): four affected final commands, exact source/time,
  28 showcase + 20 fresh-consumer scans and eight Lighthouse snapshots. Release
  build includes lint, strict types, six local/five release tests, production
  export and 33 registry payloads. Release check also passed. The fresh actual
  shadcn@4.23.1 consumer passes standalone deps/types/Vite/Next-RSC builds,
  six-variant/four-size/native/loading/form/link contracts, 12 layout cases with
  genuine browser zoom/text/spacing, eight focus layouts and contrast. No site
  stylesheet, published GitHub install, deployment or clean-commit claim.
- Full logs, including unsuccessful attempts, are in `../logs/target-*.json`;
  all commands are in `../commands.jsonl`. No output label was reused.

## Original-state proof

In each `showcase-audit/axe/{light,dark}-390-completed/`:

- `axe.json`, `scan.png`: original whole-page findings, not filtered raw output.
- `target-investigation.json`: geometry before/after full scan and target-only
  replay, every sampled hit owner, replay raw rule data and during-scan scroll.
  All states retain scrollY **7227**; Copy is x309–349/y−14.8125–25.1875,
  summary x25–365/y1–43, nav x24–366/y0–44, viewport x0–390/y0–1000.
- Reported **15.8** is `summary.top − Copy.top`, a mathematical strip above the
  summary, not exposed Copy space. Nearly all is outside viewport; the remainder
  is under the nav. All **1,040** viewport-clipped one-CSS-pixel cell centers
  (including fractional edges) hit summary, zero Copy hits. Exact targeted replay
  retains both **40×15.8** and **16.8** data. All viewport Copy area is also
  geometrically contained in nav. Raw finding and geometry are simultaneous.
- `target-original.png` and capture sidecar: matching original state.
- `target-keyboard.png`, `target-keyboard-focus.json`: real sequential Shift+Tab
  from save reaches Copy at7177, a visible 2px painted outline, 20/25 visible focus
  samples and 40×31 sampled extent. No forced focus or scroll-to-target shortcut.
- Pointer test separately Tabs back to save, restores the identical7227 geometry,
  wheels −240 to6987 and exposes40×40. `target-revealed.png` captures that state;
  actual coordinate click copies the full module without locator auto-scroll.
  Completion count, loading state and URL fragment remain unchanged.

**Disposition:** there is no exposed Copy pointer region in this recorded
state; the offscreen/covered mathematical strip is not a size measurement of a
region of the display accepting pointer input. See the normative target
definition in `standards/wcag22-revision.html.json` and the diagnostic axe source
excerpt. This is **not a successful size measurement for zero-hit state** and
invokes **no interaction-created-overlay exception for sticky navigation**.
The finite cell grid plus rectangular containment is specific to this node and
state, not arbitrary shapes/subpixel boundaries, other scroll positions or every
sticky overlap. Later keyboard/pointer recoverability is separate operability
proof, not proof of original target size. Spec review remains the acceptance gate.

## History, source and reproduction

- `investigation/synchronized-probe/`: pre-edit probe reproduces the raw finding
  with stable geometry/scroll; this disproves a scroll-drift explanation.
- `investigation/target-evidence-red/`: live original-state evidence gate fails
  despite later recovery. Exact source hash verified against its run manifest.
  This is missing-evidence red, not an invented product WCAG failure.
- `investigation/target-evidence-green/`: unsuccessful first new helper attempt
  incorrectly requires box-shadow despite the painted outline. Source/hash,
  screenshot and failure are retained. Current assertion uses the existing
  outline-or-shadow contract; product styles and focus requirements unchanged.
- `investigation/target-evidence-corrected-green/`: corrected proof before the
  subsequent rebuilt affected final sequence. No retry-to-green concealment.
- `source/`: exact current test sources and snapshots. `procedures/`: probe,
  serial/owned server runner and collector sources, archival `.txt` suffix.
- `installed/`: actual candidate payload and standalone source/config/lock files;
  remove only final `.txt` to reconstruct. Build manifests identify the artifacts.
- `standards/`: full primary sources and axe implementation excerpt.
- `cleanup.json`: no matching owned processes; no unrelated process stopped.
- `issues/`: reread issue/parent and accepted CLOSED blocker snapshots; no issue
  mutation in this correction. `first-review.md` records the supplied review.

Reproduce after `pnpm release:build` using installed Chrome and pinned Lighthouse:

```sh
YADS_LIGHTHOUSE_MODULE=/tmp/yads-a11y-ticket-81/tools/node_modules/lighthouse/core/index.js \
  pnpm test:button:audit /tmp/button-target-audit-replay
```

This uses only the production-built showcase and test-owned Chrome/server; its
full flow includes the original-state regression. The parent report retains the
fresh installed-consumer command/procedure. Every browser/server closes in
`finally`; no subagents or parallel test/audit lanes were used. Real screen-reader
speech, other platforms, native high contrast, arbitrary consumer integrations
and published delivery remain excluded. Documentation parity is distinct from
accessibility acceptance.
