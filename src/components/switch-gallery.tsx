"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ExampleFrame } from "@/components/docs/example-frame";

const rowClass = 'flex items-center gap-3 min-w-0 max-w-full';
const wrapClass = 'flex flex-wrap gap-6 w-full';
const rowSource =
  'className="flex items-center gap-3 min-w-0 max-w-full"';
const wrapSource =
  'className="flex flex-wrap gap-6 w-full"';

function moduleSource(body: string, controlled = false) {
  return `"use client";

import { useId${controlled ? ", useState" : ""} } from "react";
${controlled ? 'import { Button } from "@/components/ui/yads-button";\n' : ''}import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";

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
    <div className={wrapClass}>
      {comparisons.map(({ label, checked, disabled }, index) => (
        <div key={label} className={rowClass}>
          <Switch
            id={`${id}-${index}`}
            defaultChecked={checked}
            disabled={disabled}
          />
          <Label
            htmlFor={`${id}-${index}`}
            className="break-words"
          >
            {label}
          </Label>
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
    <div className={`${rowClass} ${before ? 'flex-row-reverse' : 'flex-row'}`}>
      <Switch
        id={id}
        aria-describedby={description ? `${id}-description` : undefined}
      />
      <div className="min-w-0 break-words">
        <Label htmlFor={id}>{label}</Label>
        {description && (
          <p
            id={`${id}-description`}
            className="mt-1 mb-0 text-sm"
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
  return `      <div className="flex items-center gap-3 min-w-0 max-w-full ${before ? 'flex-row-reverse' : 'flex-row'}">
        <Switch id={id + "-${suffix}"}${description ? ` aria-describedby={id + "-${suffix}-description"}` : ""} />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + "-${suffix}"}>${label}</Label>${
            description
              ? `
          <p id={id + "-${suffix}-description"} className="mt-1 mb-0 text-sm">${description}</p>`
              : ""
          }
        </div>
      </div>`;
}

function NamedSwitch() {
  const id = useId();
  return <Switch id={id} aria-label="Mute notifications" />;
}

const fieldsetClass = 'm-0 p-4 border border-current min-w-0';
const fieldsetSource =
  'className="m-0 p-4 border border-current min-w-0"';

function ControlledSetting() {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div className={wrapClass}>
      <div className={rowClass}>
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={setChecked}
          aria-describedby={`${id}-status`}
        />
        <Label htmlFor={id}>Live updates</Label>
      </div>
      <span id={`${id}-status`} role="status">
        Live updates: {checked ? "On" : "Off"}
      </span>
      <Button
        type="button"
        onClick={() => setChecked((value) => !value)}
      >
        Toggle from application
      </Button>
    </div>
  );
}

function UncontrolledSetting() {
  const id = useId();
  return (
    <div className={rowClass}>
      <Switch id={id} defaultChecked />
      <Label htmlFor={id}>Automatic backups</Label>
    </div>
  );
}

function SettingsGroups() {
  return (
    <div className="grid gap-6 w-full">
      <fieldset className={fieldsetClass}>
        <legend>Delivery channels</legend>
        <div
          className="flex flex-col items-start gap-4"
        >
          <Setting label="Email updates" />
          <Setting label="SMS updates" />
        </div>
      </fieldset>
      <fieldset className={fieldsetClass}>
        <legend>Workspace preferences</legend>
        <div className={wrapClass}>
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
    <div className={rowClass}>
      <style>{customizationCss}</style>
      <Switch id={id} className="yads-gallery-accent" />
      <Label htmlFor={id}>Accent setting</Label>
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
        <Label htmlFor={id + "-${index}"} className="break-words">${label}</Label>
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
          <div className={wrapClass}>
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
        <Label htmlFor={id}>Live updates</Label>
      </div>
      <span id={id + "-status"} role="status">Live updates: {checked ? "On" : "Off"}</span>
      <Button type="button" onClick={() => setChecked(value => !value)}>Toggle from application</Button>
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
      <Label htmlFor={id}>Automatic backups</Label>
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
        source={moduleSource(`    <div className="grid gap-6 w-full">
      <fieldset ${fieldsetSource}>
        <legend>Delivery channels</legend>
        <div className="flex flex-col items-start gap-4">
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
      <Label htmlFor={id}>Accent setting</Label>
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
