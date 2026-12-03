// The launch items in #14, not the entire evolving component catalog.
export const releaseItems = ["button", "card", "switch"];

export function releaseInstallCommand(item, revision) {
  return `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/${item}#${revision}`;
}
