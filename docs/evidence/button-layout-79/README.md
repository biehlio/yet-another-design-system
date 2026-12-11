# #79 evidence index

Read [the report](../../button-layout-accessibility.md) and the
[clean committed-A final validation](committed-final/README.md) first. Both
independent reviews approved; all 14 clean-A commands passed serially once.
**Final parent acceptance pending; #79 open, overall #77 audit incomplete.**

The artifacts directly in this directory below are the original **provisional**
precommit evidence, retained unchanged for truthful historical provenance.
`committed-final/` contains the later exact committed-revision results.

## Revision

- Baseline/HEAD: `b777cbd6b8fa0994fc03a6779dd88415bfd45ba0`.
- `tested-code-manifest.json`: six tested code/config/test file hashes.
  Manifest SHA-256: `d86a748a8e5f9ebcd302c15f8386929ee50f8eb24aeaba69b1c6562b569adae0`.
- `tested-code.diff.json`: all six changes, including new tests. The JSON `diff`
  string preserves exact patch bytes without new-file diff checks misreading
  blank context lines as source whitespace. Decoded patch SHA-256 `96b2b062980e41da7ece082cf2a4b591be1819dcd9e4cb8dc7de4be941673f4e`.
- Working-tree results, **not clean-HEAD/final-commit results**. Report/evidence
  were written later; no runtime change follows these tests. Metadata pins HEAD.

## Artifacts

- `commands.jsonl`: final serial command arguments, relevant environment switches,
  results, durations, HEAD and tested-code identity. All 13 final candidate
  commands plus one supplementary visible-Settings check exit 0.
- `logs/*.json`: **complete command output**, encoded as JSON strings to preserve
  upstream bytes (including whitespace/control escapes) without diff whitespace
  damage. `red.json` is the expected failing rendered regression.
- `red/`, `green/`: original 200% text-size regression metrics/screenshots.
- `showcase/{Light,Dark}-{normal,zoom-200,zoom-400,text-200,spacing,zoom-400-spacing}/`:
  `result.json` gives settings, dimensions, computed font/spacing and checks;
  `tree.yml` is the rendered main landmark; PNGs show opening, controls, completed
  loading status and left/right API columns. `text-200` also captures the sidebar.
- `consumer/{light,dark}-<same-six-cases>/`: independent installed matrix, status
  and native/link/form screenshots, rendered trees, settings/metrics/checks.
- Both boundary directories have `settings-<case>.png`, showing real Chrome's
  Appearance page. Supplementary root `settings-*-zoom-control.png` screenshots
  frame the visible Page zoom selection after reloading the Settings UI, with
  assertions/readbacks in `logs/settings-controls.json`; the text-size control
  shows “Custom” for 32px. The original Settings page dropdown stays visually
  stale after a private-API write until reload, although backend readback and
  tested-page metrics already change. `settings-evidence.mjs.txt` retains this
  supplemental procedure. Captures use physical browser pixels, not scaling.
- `installed/`: actual candidate registry JSON, fresh installed fixture main and
  independent stylesheet, installed package/lockfile. No Tailwind/site stylesheet.
- `axe/`: all 20 existing scoped naming-regression scan JSON and screenshots,
  including individual pass/incomplete/violation details. Zero violations and
  zero incompletes. Not a whole-page contrast audit or later-ticket substitute.
- `issue.json`, `parent.json`, `blockers.json`, `dependencies.json`: specifications
  and #78's explicit accepted closure evidence; these snapshots do not edit GitHub.
- `standards-sources.txt`, `resize-text.txt`, `reflow.txt`, `text-spacing.txt`,
  `chromium-settings-private.idl.txt`: applicable sources/API semantics.
- `run-owned.mjs.txt`, `run-check.py.txt`: exact temporary serial/owned-server runner
  sources. Reproduction scripts are text artifacts, not internal component APIs.
- `logs/cleanup-inspection.json`: no matching owned test processes remain.

Earlier exploratory runs and harness setup failures are retained in `logs/` and
supplementary `/tmp/yads-a11y-ticket-79/`; only final commands/case outputs above
are the final provisional validation sequence. The layout mode's ordinary label
and default mode's adversarial escaping contract are deliberately separate.
Long unbreakable labels, arbitrary consumer CSS, other browsers/screen readers,
focus-obscuration completeness, unresolved whole-page contrast, Windows High
Contrast, production/GitHub delivery and full WCAG conformance are not passes.

Review bundle (file-tool accessible): `/tmp/yads-a11y-ticket-79/review/`.
