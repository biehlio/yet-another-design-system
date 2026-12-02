import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  DropdownActions,
  DropdownPreferences,
} from "@/components/dropdown-menu-examples";

const meta = {
  title: "Components/Dropdown Menu",
  tags: ["autodocs"],
  component: DropdownActions,
  parameters: {
    docs: {
      description: {
        component:
          "Contextual actions, a portaled export submenu, and controlled editor preferences. Keyboard navigation and checked states are provided by Radix. Styles and fonts install independently; portals retain the trigger canvas theme.",
      },
    },
  },
} satisfies Meta<typeof DropdownActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Actions: Story = {};
export const Preferences: Story = { render: () => <DropdownPreferences /> };
export const Dark: Story = { globals: { theme: "dark" } };
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Document actions" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Rename" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(body.getByRole("menuitem", { name: "Export" })).toHaveFocus();
    await expect(
      body.getByRole("menuitem", { name: "Delete (owner only)" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Markdown" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");
    await expect(
      canvas.getByRole("status", { hidden: true }),
    ).toHaveTextContent("Prepared Markdown export.");
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("dup");
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const Selection: Story = {
  ...Preferences,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole("button", { name: "Editor preferences" }),
    );
    await userEvent.click(
      body.getByRole("menuitemcheckbox", { name: "Line numbers" }),
    );
    await expect(
      body.getByRole("menuitemcheckbox", { name: "Line numbers" }),
    ).toHaveAttribute("aria-checked", "false");
    await expect(
      canvas.getByRole("status", { hidden: true }),
    ).toHaveTextContent("Line numbers off; comfortable spacing.");
    await userEvent.click(body.getByRole("menuitemradio", { name: "Compact" }));
    await expect(
      canvas.getByRole("status", { hidden: true }),
    ).toHaveTextContent("Line numbers off; compact spacing.");
  },
};
export const ScopedPortal: Story = {
  globals: { theme: "light" },
  render: () => (
    <div
      className="dark"
      style={{ background: "#20221d", color: "#eeeee2", padding: "1rem" }}
    >
      <DropdownActions />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole("button", {
      name: "Document actions",
    });
    await userEvent.click(trigger);
    const menu = body.getByRole("menu", { name: "Document actions" });
    await waitFor(() =>
      expect(menu).toHaveAttribute("data-yads-theme", "dark"),
    );
    await expect(getComputedStyle(menu).backgroundColor).toBe(
      "rgb(32, 34, 29)",
    );
    await userEvent.keyboard("{Escape}");
  },
};
