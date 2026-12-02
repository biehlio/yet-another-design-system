# Light-theme audit

The light theme keeps its original warm-paper canvas (`#eeeee2`), near-black type
and primary actions (`#121212`), yellow secondary actions (`#ffe97a`), typography,
and geometry. The refinements bring it into the same olive-and-paper family as
the dark theme without simply inverting it.

## Findings and corrections

- Supporting text was 4.06:1 on the canvas and 2.85:1 on the accent surface,
  below WCAG AA's 4.5:1 for normal text. The new olive ink is darker.
- Destructive buttons were about 3.3:1 with light text, and about 3:1 on hover.
  A deeper red preserves the meaning while making the text readable.
- The off switch's thumb and boundary were only 1.42:1. Its olive track now
  contrasts with both the light thumb and surrounding surfaces at over 3:1.
- Cards shared the canvas color. Cards now use lighter paper, with popovers one
  step lighter again and muted regions slightly recessed.
- Standalone card supporting text, outline fills and destructive fills differed
  from site tokens. Scoped component colors now match the semantic palette.
- Decorative rules are softer olive; control outlines use a stronger olive.
  Near-black focus rings are unchanged.

## Palette

| Token | Color |
| --- | --- |
| Background | `#eeeee2` (preserved) |
| Foreground / primary | `#121212` (preserved) |
| Card | `#f7f7ef` |
| Popover | `#fffffa` |
| Secondary | `#ffe97a` (preserved) |
| Muted | `#e5e6d8` |
| Muted foreground | `#565c4b` |
| Accent | `#d9dcc8` |
| Border | `#a7ad99` |
| Input / off switch | `#727a60` |
| Ring | `#0a0a0a` (preserved) |
| Destructive | `#b93632` |

Global HSL tokens live in `src/app/globals.css`. Keep scoped values in
`src/components/ui/{button,card,switch}.module.css` aligned so registry installs
remain independent of host theme variables.

## Verification

Run `node tests/light-theme.mjs http://localhost:3000` against a running site.
The audit checks valid semantic colors, normal text at 4.5:1, focus and control
contrast at 3:1, surface hierarchy, standalone parity, all six button variants
and their hover colors composited over canvas/card/popover surfaces, both switch
states, and five routes at 1440/1024/768/390 pixels. Disabled controls are excluded
from contrast requirements. Screenshots use `/tmp/yads-light-theme-*.png`.

These checks are targeted palette checks, not a complete WCAG conformance audit.
