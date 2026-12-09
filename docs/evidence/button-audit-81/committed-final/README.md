# #81 clean committed-candidate evidence

Tested implementation A: **be43731607b64a00aa7be02e699daeebe809e1d3** on `fix/button-accessibility-audit`. Fixed baseline: `6d5573f3ab6ecace0f4b89abd899d677a8e9c72a`. Follow-up B contains only documentation/evidence; its SHA is available in the branch log under `docs(button): record clean committed audit validation (#81)`. No claim that B was built. Separate final parent acceptance is recorded in #81; technical command success and independent reviews alone do not authorize closure.

## Proof and results

- `reviewed-identity.json`: complete reviewed diff hash and all 4,142 changed canonical path/blob/mode rows, exactly preserved in A. Test identity `822772e3f479926d3fb39eef0fa095cec9c39d03a1de2fc9bbeedef8ddefb6b7`.
- `reviews.md`: independent Standards/Spec approvals supplied by user, exact scope/limitations and A/B authorization. Neither review ran commands or accepted the overall audit. Spec explicitly accepted the node-specific target applicability disposition; previous rejection/history remains one directory above.
- `commands.jsonl`, `logs/`: all **23 final commands passed once serially**, clean A before/after each command, no retry or tested-code edit. Full JSON-encoded stdout/stderr preserve warnings. `console.txt` is the serial execution index.
- `coverage.json`, `summary.json`: criteria-to-procedure inventory and individual raw/qualified outcomes. No unresolved required Chrome result remains. Raw axe violations/incompletes are preserved, not rewritten as automated passes.
- `capture/`: actual Chrome 200%/400% preference/readback/visible Settings/metrics and independent raster-coordinate invariant; separate viewport-320 emulation labeled separately.
- `showcase-audit/`: 28 axe scans, trees/screenshots, individual contrast measurements and menu focus probes; four Lighthouse snapshots with individual audit inspection and manual prompts retained.
- `showcase-audit/axe/{light,dark}-390-completed/target-investigation.json`: exact original scan/replay geometry at scrollY 7227, 40×15.8/16.8 raw node, zero Copy hits across 1,040 viewport-clipped samples. No exposed target region in that state, not a zero-area size pass or sticky-overlay waiver. Separate `target-keyboard*` painted focus and wheel/coordinate-pointer recovery evidence preserves loading/status/fragment.
- `consumer-audit/`: 20 scans, zero raw violations/incompletes; four Lighthouse snapshots. All eight Lighthouse snapshots have zero failed/error audits; score 100 is not an acceptance/conformance gate. Ten manual prompts remain manual.
- `showcase-focus/`, `consumer-focus/`: 16 actual sequential focus layouts (desktop/narrow/genuine 200/400%, both themes), visible points/painted indicators/order/status/interaction evidence. Partial clipping is not hidden and AA is not confused with AAA.
- `showcase-layout/`, `consumer-layout/`: 24 layout cases, including actual zoom, separate font preference 16→32, exact four-property spacing, table/code local scrolling and real controls/copy/loading checks.
- `contrast/`: all original 21 API + four installation code/paragraph nodes/theme individually mapped and measured; light 16.02:1/dark 15.10:1 minimum; unresolved lists empty. Variant normal/hover/focus/icon/ring evidence includes actual layers/painted pixels; installed light destructive hover is lowest tested text at 4.73:1.
- `naming-axe/`: 20 scoped scans, zero violations/incompletes. Shared behavior also covers 27 rendered pages/50 choices, object display labels, initial/change/reset/disabled, checked menu interaction and deferred restored focus.
- `installed/`: exact actual shadcn@4.23.1 local payload, consumer source/config/lock, TypeScript/Vite/Next-RSC build artifact manifests. Reconstruct source by removing only the final `.txt` suffix. No Tailwind/site stylesheet in the main consumer. Local payload install is not published GitHub delivery.
- `build-artifacts.json`: exact A release marker/export hashes. `integrated-source.json`: product `src` exactly matches accepted #80, incorporating #78/#79. No product code changed for #81.
- `tested-non-documentation-objects.json`, `runtime-tree-parity.json`, `evidence-only-paths.txt`: all tested runtime objects/modes identical in evidence-only B. Baseline-to-B whitespace check includes every new file, no exemptions.
- `environment.json`, `manual-inspection.json`, `cleanup.json`: installed Chrome/tool versions, bounded direct inspection and no matching owned processes; no unrelated process stopped.
- `issue-before.json`, `parent-before.json`, `blocker-*.json`: fetched specs and accepted prerequisites; #78–#80 closed before final execution. Parent #77 not modified.

## Reproduction

Check out **A**, install the frozen project dependencies with Node 24/pnpm 10.30.3 and installed Google Chrome. Install Lighthouse 13.7.0 separately as described in `../../../button-accessibility-audit.md`. Set `YADS_LIGHTHOUSE_MODULE` to its real core entry. The precise serial command list/environment appears in `commands.jsonl`; output paths may be changed. `run-suite.py.txt` is the executed external driver, pinned to A and fail-fast/clean-tree checked. `run-owned.mjs.txt` and `run-storybook.mjs.txt` are the actual owned ephemeral static-server wrappers; copy them outside the checkout, without their final `.txt`, before use. The suite's local paths/tool location must be adjusted to the reproducing machine; do not alter tested code or use a preexisting development server. Each test closes owned resources before the next command. `package-evidence.py.txt` is the external collector, not another test or an internal product API.

Historical provisional results, natural capture failure, unsuccessful correction, missing-evidence red, target-review rejection, earlier manifests and superseded raster caveats remain in the parent evidence directory and report. They are not relabeled final A evidence or concealed retries.

## Limits

This is a bounded Chrome result, not general WCAG certification/compliance. Actual speech/VoiceOver/NVDA/JAWS/TalkBack, other browsers/mobile platforms, native Windows High Contrast/OS magnification, arbitrary CSS/content/integrations/backgrounds, exhaustive permutations, deployment and published GitHub delivery remain unverified. DOM/tree/status exposure is not speech. Documentation parity means equivalent reference-documentation coverage/usability, not styling/API equivalence or accessibility acceptance. Only #81 may close after explicit parent acceptance; #77, master, remote branches and deployments remain untouched.
