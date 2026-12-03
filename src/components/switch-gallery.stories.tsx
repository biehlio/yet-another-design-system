import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { SwitchGallery } from "./switch-gallery";

const meta = {
  title: "Documentation/Switch gallery",
  component: SwitchGallery,
  tags: ["autodocs"],
} satisfies Meta<typeof SwitchGallery>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const preview = (name: string) =>
      within(
        within(canvas.getByRole("region", { name })).getByRole("region", {
          name: "Live preview",
        }),
      );
    const states = preview("State comparison");
    for (const [name, checked, disabled] of [
      ["Off setting", false, false],
      ["On setting", true, false],
      ["Disabled off setting", false, true],
      ["Disabled on setting", true, true],
    ] as const) {
      const control = states.getByRole("switch", { name });
      await expect(control).toHaveAttribute("aria-checked", String(checked));
      if (disabled) {
        await expect(control).toBeDisabled();
        await userEvent.click(states.getByText(name, { exact: true }));
        await expect(control).toHaveAttribute("aria-checked", String(checked));
      } else {
        await userEvent.click(states.getByText(name, { exact: true }));
        await expect(control).toHaveAttribute("aria-checked", String(!checked));
        await userEvent.keyboard(" ");
        await expect(control).toHaveAttribute("aria-checked", String(checked));
        await expect(getComputedStyle(control).outlineWidth).toBe("2px");
        await userEvent.keyboard("{Enter}");
        await expect(control).toHaveAttribute("aria-checked", String(!checked));
        await userEvent.click(control);
      }
    }
    const labeled = preview("Label and description");
    const security = labeled.getByRole("switch", { name: "Security alerts" });
    await expect(security).toHaveAccessibleDescription(
      "Receive alerts about new sign-ins.",
    );
    await userEvent.click(
      labeled.getByText("Security alerts", { exact: true }),
    );
    await expect(security).toHaveAttribute("aria-checked", "true");
    await expect(security).toHaveAccessibleName("Security alerts");
    await userEvent.click(security);
    await expect(
      preview("Visually unlabeled").getByRole("switch"),
    ).toHaveAccessibleName("Mute notifications");
    const placement = preview("Label placement");
    await userEvent.click(
      placement.getByText("Daily summary", { exact: true }),
    );
    await expect(
      placement.getByRole("switch", { name: "Daily summary" }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      placement.getByRole("switch", { name: "Weekly summary" }),
    ).toHaveAttribute("aria-checked", "false");
    await userEvent.click(
      placement.getByRole("switch", { name: "Daily summary" }),
    );
    const controlled = preview("Controlled state");
    await userEvent.click(
      controlled.getByRole("button", { name: "Toggle from application" }),
    );
    await expect(controlled.getByRole("switch")).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(controlled.getByRole("status")).toHaveTextContent(
      "Live updates: On",
    );
    await userEvent.click(
      controlled.getByText("Live updates", { exact: true }),
    );
    await expect(controlled.getByRole("status")).toHaveTextContent(
      "Live updates: Off",
    );
    const initial = preview("Uncontrolled initialization").getByRole("switch", {
      name: "Automatic backups",
    });
    await expect(initial).toHaveAttribute("aria-checked", "true");
    await userEvent.click(initial);
    await expect(initial).toHaveAttribute("aria-checked", "false");
    await userEvent.click(initial);
    const groups = preview("Settings groups");
    for (const [first, second] of [
      ["Email updates", "SMS updates"],
      ["Activity sounds", "Desktop badges"],
    ]) {
      await userEvent.click(groups.getByText(first, { exact: true }));
      await expect(groups.getByRole("switch", { name: first })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await expect(
        groups.getByRole("switch", { name: second }),
      ).toHaveAttribute("aria-checked", "false");
      await userEvent.click(groups.getByRole("switch", { name: first }));
    }
    const custom = preview("Customization");
    await userEvent.click(custom.getByText("Accent setting", { exact: true }));
    await expect(custom.getByRole("switch")).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(custom.getByRole("switch").getBoundingClientRect().width).toBe(
      44,
    );
    await userEvent.click(custom.getByRole("switch"));
    const ids = Array.from(
      canvasElement.querySelectorAll("[id]"),
      (node) => node.id,
    );
    await expect(new Set(ids).size).toBe(ids.length);
    const controlledFrame = within(
      canvas.getByRole("region", { name: "Controlled state" }),
    );
    await userEvent.click(
      controlledFrame.getByRole("button", { name: "Expand sample" }),
    );
    await expect(
      controlledFrame.getByRole("region", { name: "React sample" }),
    ).toHaveTextContent("onCheckedChange={setChecked}");
    await userEvent.click(
      controlledFrame.getByRole("button", { name: "Collapse sample" }),
    );
  },
};
export const Dark: Story = { ...Gallery, globals: { theme: "dark" } };
