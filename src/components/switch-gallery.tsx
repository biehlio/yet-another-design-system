"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { ExampleFrame } from "@/components/docs/example-frame";

const rowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.75rem",
  minWidth: 0,
  maxWidth: "100%",
} as const;
const wrapStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "1.5rem",
  width: "100%",
} as const;
const rowSource =
  'style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, maxWidth: "100%" }}';
const wrapSource =
  'style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", width: "100%" }}';

function moduleSource(body: string, controlled = false) {
  return `"use client";

import { useId${controlled ? ", useState" : ""} } from "react";
import { Switch } from "@/components/ui/yads-switch";

export default function Example() {
  const id = useId();${controlled ? "\n  const [checked, setChecked] = useState(false);" : ""}
  return (
${body}
  );
}
`;
}

function GalleryExample({
  id,
  title,
  children,
  preview,
  source,
}: {
  id: string;
  title: string;
  children: ReactNode;
  preview: ReactNode;
  source: string;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="min-w-0 space-y-4"
    >
      <h2 id={`${id}-title`} className="text-xl font-semibold">
        <a href={`#${id}`} className="underline-offset-4 hover:underline">
          {title}
        </a>
      </h2>
      <p className="text-sm leading-relaxed">{children}</p>
      <ExampleFrame preview={preview} source={source} />
    </section>
  );
}

const comparisons = [
  { label: "Off setting", checked: false, disabled: false },
  { label: "On setting", checked: true, disabled: false },
  { label: "Disabled off setting", checked: false, disabled: true },
  { label: "Disabled on setting", checked: true, disabled: true },
];

function StateComparison() {
  const id = useId();
  return (
    <div style={wrapStyle}>
      {comparisons.map(({ label, checked, disabled }, index) => (
        <div key={label} style={rowStyle}>
          <Switch
            id={`${id}-${index}`}
            defaultChecked={checked}
            disabled={disabled}
          />
          <label
            htmlFor={`${id}-${index}`}
            style={{ overflowWrap: "anywhere" }}
          >
            {label}
          </label>
        </div>
      ))}
    </div>
  );
}

function Setting({
  label,
  description,
  before = false,
}: {
  label: string;
  description?: string;
  before?: boolean;
}) {
  const id = useId();
  return (
    <div style={{ ...rowStyle, flexDirection: before ? "row-reverse" : "row" }}>
      <Switch
        id={id}
        aria-describedby={description ? `${id}-description` : undefined}
      />
      <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <label htmlFor={id}>{label}</label>
        {description && (
          <p
            id={`${id}-description`}
            style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function settingSource(
  suffix: string,
  label: string,
  description?: string,
  before = false,
) {
  return `      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0, maxWidth: "100%", flexDirection: "${before ? "row-reverse" : "row"}" }}>
        <Switch id={id + "-${suffix}"}${description ? ` aria-describedby={id + "-${suffix}-description"}` : ""} />
        <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <label htmlFor={id + "-${suffix}"}>${label}</label>${
            description
              ? `
          <p id={id + "-${suffix}-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>${description}</p>`
              : ""
          }
        </div>
      </div>`;
}

function NamedSwitch() {
  const id = useId();
  return <Switch id={id} aria-label="Mute notifications" />;
}

const applicationButtonStyle = {
  padding: "0.5rem",
  border: "1px solid currentColor",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
} as const;
const applicationButtonSource =
  'style={{ padding: "0.5rem", border: "1px solid currentColor", background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" }}';
const fieldsetStyle = {
  margin: 0,
  padding: "1rem",
  border: "1px solid currentColor",
  minWidth: 0,
} as const;
const fieldsetSource =
  'style={{ margin: 0, padding: "1rem", border: "1px solid currentColor", minWidth: 0 }}';

function ControlledSetting() {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div style={wrapStyle}>
      <div style={rowStyle}>
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={setChecked}
          aria-describedby={`${id}-status`}
        />
        <label htmlFor={id}>Live updates</label>
      </div>
      <span id={`${id}-status`} role="status">
        Live updates: {checked ? "On" : "Off"}
      </span>
      <button
        type="button"
        style={applicationButtonStyle}
        onClick={() => setChecked((value) => !value)}
      >
        Toggle from application
      </button>
    </div>
  );
}

function UncontrolledSetting() {
  const id = useId();
  return (
    <div style={rowStyle}>
      <Switch id={id} defaultChecked />
      <label htmlFor={id}>Automatic backups</label>
    </div>
  );
}

function SettingsGroups() {
  return (
    <div style={{ display: "grid", gap: "1.5rem", width: "100%" }}>
      <fieldset style={fieldsetStyle}>
        <legend>Delivery channels</legend>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "1rem",
          }}
        >
          <Setting label="Email updates" />
          <Setting label="SMS updates" />
        </div>
      </fieldset>
      <fieldset style={fieldsetStyle}>
        <legend>Workspace preferences</legend>
        <div style={wrapStyle}>
          <Setting label="Activity sounds" />
          <Setting label="Desktop badges" />
        </div>
      </fieldset>
    </div>
  );
}

const customizationCss = `/* Repeating the class outranks the scoped defaults, including dark mode. */
.yads-gallery-accent.yads-gallery-accent {
  --yads-switch-on: #0e7490;
  --yads-switch-off: #64748b;
  --yads-switch-thumb: #f8fafc;
}
.dark .yads-gallery-accent.yads-gallery-accent {
  --yads-switch-on: #67e8f9;
  --yads-switch-thumb: #111827;
}
.yads-gallery-accent.yads-gallery-accent[data-state="checked"] {
  border-color: var(--yads-switch-thumb);
}`;

function CustomSetting() {
  const id = useId();
  return (
    <div style={rowStyle}>
      <style>{customizationCss}</style>
      <Switch id={id} className="yads-gallery-accent" />
      <label htmlFor={id}>Accent setting</label>
    </div>
  );
}

export function SwitchGallery() {
  return (
    <div className="min-w-0 space-y-10">
      <GalleryExample
        id="switch-states"
        title="State comparison"
        preview={<StateComparison />}
        source={moduleSource(`    <div ${wrapSource}>
${comparisons
  .map(
    ({ label, checked, disabled }, index) => `      <div ${rowSource}>
        <Switch id={id + "-${index}"}${checked ? " defaultChecked" : ""}${disabled ? " disabled" : ""} />
        <label htmlFor={id + "-${index}"} style={{ overflowWrap: "anywhere" }}>${label}</label>
      </div>`,
  )
  .join("\n")}
    </div>`)}
      >
        Compare initially off and on settings, enabled and disabled. Enabled
        switches can be changed with their labels, Space or Enter. Disabled
        switches keep their state and are skipped by Tab.
      </GalleryExample>
      <GalleryExample
        id="switch-label-description"
        title="Label and description"
        preview={
          <Setting
            label="Security alerts"
            description="Receive alerts about new sign-ins."
          />
        }
        source={moduleSource(
          settingSource(
            "security",
            "Security alerts",
            "Receive alerts about new sign-ins.",
          ),
        )}
      >
        A visible label names the setting and activates its switch. Associate
        supporting text with aria-describedby so it supplements, rather than
        replaces, the stable name.
      </GalleryExample>
      <GalleryExample
        id="switch-accessible-name"
        title="Visually unlabeled"
        preview={<NamedSwitch />}
        source={moduleSource(
          '    <Switch id={id} aria-label="Mute notifications" />',
        )}
      >
        When surrounding context makes a compact control understandable
        visually, still provide a meaningful accessible name. This switch uses{" "}
        <code>aria-label=&quot;Mute notifications&quot;</code>; prefer a visible
        label when space permits.
      </GalleryExample>
      <GalleryExample
        id="switch-label-position"
        title="Label placement"
        preview={
          <div style={wrapStyle}>
            <Setting label="Daily summary" before />
            <Setting label="Weekly summary" />
          </div>
        }
        source={moduleSource(`    <div ${wrapSource}>
${settingSource("daily", "Daily summary", undefined, true)}
${settingSource("weekly", "Weekly summary")}
    </div>`)}
      >
        Place labels before or after the switch with flex layout. Each label
        targets only its own control. Label placement is composition, not a
        Switch prop; names stay the same in either state.
      </GalleryExample>
      <GalleryExample
        id="switch-controlled"
        title="Controlled state"
        preview={<ControlledSetting />}
        source={moduleSource(
          `    <div ${wrapSource}>
      <div ${rowSource}>
        <Switch id={id} checked={checked} onCheckedChange={setChecked} aria-describedby={id + "-status"} />
        <label htmlFor={id}>Live updates</label>
      </div>
      <span id={id + "-status"} role="status">Live updates: {checked ? "On" : "Off"}</span>
      <button type="button" ${applicationButtonSource} onClick={() => setChecked(value => !value)}>Toggle from application</button>
    </div>`,
          true,
        )}
      >
        The parent owns checked and accepts onCheckedChange. Both the switch and
        the application button update the same state; the visible result stays
        synchronized. The setting name never changes.
      </GalleryExample>
      <GalleryExample
        id="switch-uncontrolled"
        title="Uncontrolled initialization"
        preview={<UncontrolledSetting />}
        source={moduleSource(`    <div ${rowSource}>
      <Switch id={id} defaultChecked />
      <label htmlFor={id}>Automatic backups</label>
    </div>`)}
      >
        defaultChecked initializes this switch to on; the switch then owns its
        state. Changing defaultChecked is not ongoing control of an
        already-mounted instance. Use checked and onCheckedChange when
        application state must drive the setting.
      </GalleryExample>
      <GalleryExample
        id="switch-groups"
        title="Settings groups"
        preview={<SettingsGroups />}
        source={moduleSource(`    <div style={{ display: "grid", gap: "1.5rem", width: "100%" }}>
      <fieldset ${fieldsetSource}>
        <legend>Delivery channels</legend>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "1rem" }}>
${settingSource("email", "Email updates")}
${settingSource("sms", "SMS updates")}
        </div>
      </fieldset>
      <fieldset ${fieldsetSource}>
        <legend>Workspace preferences</legend>
        <div ${wrapSource}>
${settingSource("sounds", "Activity sounds")}
${settingSource("badges", "Desktop badges")}
        </div>
      </fieldset>
    </div>`)}
      >
        Native fieldset and legend name related settings. Stack controls
        vertically or use a wrapping horizontal row. Each switch has an
        independent name and state; this is layout composition, not a
        SwitchGroup API or a single shared value.
      </GalleryExample>
      <GalleryExample
        id="switch-customization"
        title="Customization"
        preview={<CustomSetting />}
        source={moduleSource(`    <div ${rowSource}>
      <style>{\`
${customizationCss}
\`}</style>
      <Switch id={id} className="yads-gallery-accent" />
      <label htmlFor={id}>Accent setting</label>
    </div>`)}
      >
        Use className, the existing scoped color variables and data-state
        selectors to adjust this instance. The repeated class wins over the
        default light/dark selectors. This recipe changes track/thumb colors and
        the checked border only: it preserves dimensions, thumb travel, focus
        and reduced motion. These are existing CSS hooks, not a new size, thumb
        or theming API.
      </GalleryExample>
    </div>
  );
}
