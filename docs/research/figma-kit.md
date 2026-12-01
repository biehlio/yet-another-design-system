# Which shadcn Figma kit can YADS adapt and share?

**Use the free [Obra shadcn/ui Community Edition (Figma file 1514746685758799870)][file], not Community+ or Pro.** [Obra’s license §11][obra-license] identifies this edition as CC BY 4.0; [CC BY §2(a)(1)(B)][cc] explicitly grants the right to “produce, reproduce, and Share Adapted Material.” That supports publishing a duplicable, editable derivative, not just screenshots or a finished app. The tradeoff is coverage: plan to build YADS’s Sidebar separately.

## What the publishers document

| Kit and cost | Editable coverage | Can we publish the modified library? |
| --- | --- | --- |
| **Obra Community — free** | The [edition page][community] specifies 30 core components, Nova style, light mode, with component properties, slots and theme variables. The [2.0.0 changelog][changes] documents the Alert’s `Variant` and `Show Icon` properties and focus states for Button and Icon Button. Sidebar, Chart and Date Picker are examples of **images only** in this edition. | **Yes, with attribution** for Community material. [§11][obra-license] requires credit, a license link, indication of changes and no additional restrictions. It does not grant rights to Pro content. Obra’s [Pro Figma + React starts at $349][obra]; §§1–2 prohibit publishing the kit in a design system or repository. |
| **shadcncraft Free Starter — free** | A [sample of components and blocks][craft], with eight styles switchable through native Figma variables. These are visual styles, not evidence that each YADS component state is included; the complete component set is in the paid bundle. | **No under the published [license][craft-license].** It covers free and paid items, permits customized end products, but prohibits public Figma libraries and derivative kits even if given away. Retaining notices is required, not an alternative to permission. Only explicitly marked components get the MIT exception; no such grant for the whole starter file was identified. |
| **shadcndesign Figma Kit — Personal Plus $299 once** | The [kit][sd] uses auto-layout and variants. Its [Button specification][sd-button] lists default, secondary, destructive, outline, ghost and link; four sizes; and hover, focus, disabled and loading states. The variant and size names match [YADS Button][button]. | **No under the [Figma Kit agreement][sd-license].** It allows distributing a customized end product but explicitly bars public Figma access, Community publication and redistribution with source files **even when modified**. Neither attribution nor a team seat cures this. |

## Before publishing an Obra derivative

1. **Check fit and edition.** Record the exact Community file/version and its notices. Obra’s [Community FAQ][community] distinguishes native components from Pro-only previews. Exclude those previews, Community+ assets and Pro content. Build missing components against [YADS’s own implementations][ui], not by tracing gated assets. Nova/light is not YADS’s [default/slate configuration][config]; check the six Button variants and four sizes against code before claiming parity.
2. **Make attribution travel with the file.** Put it on a Credits page and in the public listing. For example, after retheming: “Adapted from [Obra shadcn/ui Community Edition][file] by Obra Studio BV, [CC BY 4.0][cc]. YADS changed the theme tokens.” Describe the actual changes. Keep supplied copyright, license and disclaimer notices and prior change indications; do not imply endorsement or restrict downstream copying ([CC BY §§2–3][cc]).
3. **Check embedded assets separately.** [Obra’s credits][credits] identify Lucide icons as separately licensed. If retained, include the applicable notices from [Lucide’s own license][lucide], including MIT for listed Feather-derived icons and ISC for Lucide. Remove assets with unresolved provenance. If the actual file’s terms conflict or a restricted component is essential, get written permission covering public redistribution of the **editable derivative and downstream duplication** for that exact asset, or leave it out.

Research for [issue #3](https://github.com/biehlio/yet-another-design-system/issues/3), checked 2026-12-01. Coverage is publisher-reported, not a hands-on file inspection; no file was duplicated or purchased. The [shadcn directory][directory] identifies these as community contributions, not a common license for every design file.

[file]: https://www.figma.com/community/file/1514746685758799870/obra-shadcn-ui
[community]: https://shadcn.obra.studio/products/obra-shadcn-ui-community
[obra-license]: https://shadcn.obra.studio/license
[cc]: https://creativecommons.org/licenses/by/4.0/legalcode.en
[changes]: https://shadcn.obra.studio/changelog
[obra]: https://shadcn.obra.studio/
[craft]: https://shadcncraft.com/figma
[craft-license]: https://shadcncraft.com/license
[sd]: https://www.shadcndesign.com/figma-kit#pricing
[sd-button]: https://www.shadcndesign.com/components/button
[sd-license]: https://www.shadcndesign.com/licensing
[credits]: https://shadcn.obra.studio/credits
[lucide]: https://lucide.dev/license
[directory]: https://ui.shadcn.com/docs/figma
[button]: ../../src/components/ui/button.tsx
[ui]: ../../src/components/ui/
[config]: ../../components.json
