# Dark palette

The dark theme carries the light theme's warm paper and yellow into a quieter,
olive-tinted graphite palette. Typography and square corners are unchanged.
The companion [light-theme audit](light-theme.md) refines the paper palette.

| Role | Color | Purpose |
| --- | --- | --- |
| Background | `#181916` | Page canvas; not pure black |
| Foreground | `#eeeee2` | Soft ivory, matching the light theme's paper |
| Card | `#20221d` | First raised surface |
| Popover | `#282b23` | Menus above cards |
| Primary | `#ffe97a` | Existing signature yellow |
| Secondary | `#303329` | Quiet actions |
| Muted | `#25271f` | Recessed content |
| Muted foreground | `#b2b5a4` | Supporting text |
| Accent | `#3c402f` | Hover and selected surfaces |
| Border | `#555b48` | Decorative surface divisions |
| Input | `#727a60` | Control edges and inactive switch track |
| Ring | `#ffe97a` | Keyboard focus, consistent with primary |
| Destructive | `#a83232` | Red actions with light text |

`src/app/globals.css` contains semantic HSL tokens. Registry components intentionally
keep scoped hex values in `src/components/ui/{button,card,switch}.module.css` so
installing one does not depend on the consumer's global theme. Keep those values
aligned when changing the palette. Button outlines use the stronger input color,
not the decorative border. Switch thumbs remain graphite in both states to contrast
with the inactive olive and active yellow tracks.

Run `node tests/dark-theme.mjs http://localhost:3000` against a running site to check
surface hierarchy, semantic text contrast (WCAG AA 4.5:1), control and focus contrast
(3:1), standalone palette alignment, the preserved light canvas and responsive
overflow. Screenshots are written under `/tmp/yads-dark-theme-*.png`.
