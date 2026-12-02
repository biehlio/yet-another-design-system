"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { ExampleFrame } from "@/components/docs/example-frame";

const triggerStyle = {
  border: "1px solid currentColor",
  borderRadius: 0,
  padding: "0.5rem 1rem",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
} as const;

export function DropdownActions() {
  const [result, setResult] = useState("No action yet.");
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <DropdownMenu>
        <DropdownMenuTrigger style={triggerStyle}>
          Document actions
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" aria-label="Document actions">
          <DropdownMenuLabel>Project notes</DropdownMenuLabel>
          <DropdownMenuGroup aria-label="Edit document">
            <DropdownMenuItem
              onSelect={() =>
                setResult("Document renamed to Project notes (edited).")
              }
            >
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setResult("Created Project notes (copy).")}
            >
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem disabled>Delete (owner only)</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent aria-label="Export format" sideOffset={4}>
                <DropdownMenuItem
                  onSelect={() => setResult("Prepared Markdown export.")}
                >
                  Markdown
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => setResult("Prepared plain text export.")}
                >
                  Plain text
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
      <p role="status">{result}</p>
    </div>
  );
}

export function DropdownPreferences() {
  const [lineNumbers, setLineNumbers] = useState(true);
  const [density, setDensity] = useState("Comfortable");
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <DropdownMenu>
        <DropdownMenuTrigger style={triggerStyle}>
          Editor preferences
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" aria-label="Editor preferences">
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={lineNumbers}
            onCheckedChange={setLineNumbers}
            onSelect={(event) => event.preventDefault()}
          >
            Line numbers
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked disabled>
            Syntax highlighting (required)
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Density</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={density}
            onValueChange={setDensity}
            aria-label="Editor density"
          >
            <DropdownMenuRadioItem value="Comfortable">
              Comfortable
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="Compact">
              Compact
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <div
        aria-label="Editor preview"
        style={{
          border: "1px solid currentColor",
          padding: density === "Compact" ? "0.5rem" : "1rem",
          fontFamily: "monospace",
        }}
      >
        <div>{lineNumbers ? "1  " : ""}const project = &quot;notes&quot;;</div>
        <div>{lineNumbers ? "2  " : ""}export default project;</div>
      </div>
      <p role="status">
        Line numbers {lineNumbers ? "on" : "off"}; {density.toLowerCase()}{" "}
        spacing.
      </p>
    </div>
  );
}

export function DropdownCustomization() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger style={triggerStyle}>
        Custom palette
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="Custom palette"
        style={
          {
            "--yads-menu-background": "#172554",
            "--yads-menu-foreground": "#ffffff",
            "--yads-menu-border": "#93c5fd",
            "--yads-menu-highlight": "#bfdbfe",
            "--yads-menu-highlight-foreground": "#172554",
            minWidth: "13rem",
          } as React.CSSProperties
        }
      >
        <DropdownMenuItem>Blue highlight</DropdownMenuItem>
        <DropdownMenuItem disabled>Unavailable action</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const actionsSource = `"use client";

import { useState } from "react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup,
  DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal,
} from "@/components/ui/yads-dropdown-menu";

export default function Example() {
  const [result, setResult] = useState("No action yet.");
  return <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
    <DropdownMenu>
      <DropdownMenuTrigger style={{ border: "1px solid currentColor", borderRadius: 0, padding: "0.5rem 1rem", background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" }}>Document actions</DropdownMenuTrigger>
      <DropdownMenuContent align="start" aria-label="Document actions">
        <DropdownMenuLabel>Project notes</DropdownMenuLabel>
        <DropdownMenuGroup aria-label="Edit document">
          <DropdownMenuItem onSelect={() => setResult("Document renamed to Project notes (edited).")}>Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setResult("Created Project notes (copy).")}>Duplicate</DropdownMenuItem>
          <DropdownMenuItem disabled>Delete (owner only)</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent aria-label="Export format" sideOffset={4}>
              <DropdownMenuItem onSelect={() => setResult("Prepared Markdown export.")}>Markdown</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setResult("Prepared plain text export.")}>Plain text</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
    <p role="status">{result}</p>
  </div>;
}
`;

const preferencesSource = `"use client";

import { useState } from "react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from "@/components/ui/yads-dropdown-menu";

export default function Example() {
  const [lineNumbers, setLineNumbers] = useState(true);
  const [density, setDensity] = useState("Comfortable");
  return <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
    <DropdownMenu>
      <DropdownMenuTrigger style={{ border: "1px solid currentColor", borderRadius: 0, padding: "0.5rem 1rem", background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" }}>Editor preferences</DropdownMenuTrigger>
      <DropdownMenuContent align="start" aria-label="Editor preferences">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={lineNumbers} onCheckedChange={setLineNumbers} onSelect={event => event.preventDefault()}>Line numbers</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked disabled>Syntax highlighting (required)</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Density</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity} aria-label="Editor density">
          <DropdownMenuRadioItem value="Comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="Compact">Compact</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    <div aria-label="Editor preview" style={{ border: "1px solid currentColor", padding: density === "Compact" ? "0.5rem" : "1rem", fontFamily: "monospace" }}>
      <div>{lineNumbers ? "1  " : ""}const project = &quot;notes&quot;;</div>
      <div>{lineNumbers ? "2  " : ""}export default project;</div>
    </div>
    <p role="status">Line numbers {lineNumbers ? "on" : "off"}; {density.toLowerCase()} spacing.</p>
  </div>;
}
`;

const customizationSource = `"use client";

import type { CSSProperties } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/yads-dropdown-menu";

export default function Example() {
  return <DropdownMenu>
    <DropdownMenuTrigger style={{ border: "1px solid currentColor", borderRadius: 0, padding: "0.5rem 1rem", background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" }}>Custom palette</DropdownMenuTrigger>
    <DropdownMenuContent aria-label="Custom palette" style={{
      "--yads-menu-background": "#172554", "--yads-menu-foreground": "#ffffff",
      "--yads-menu-border": "#93c5fd", "--yads-menu-highlight": "#bfdbfe",
      "--yads-menu-highlight-foreground": "#172554", minWidth: "13rem",
    } as CSSProperties}>
      <DropdownMenuItem>Blue highlight</DropdownMenuItem>
      <DropdownMenuItem disabled>Unavailable action</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}
`;

export function DropdownMenuExamples({
  example,
}: {
  example: "actions" | "preferences" | "customization";
}) {
  if (example === "actions")
    return (
      <ExampleFrame preview={<DropdownActions />} source={actionsSource} />
    );
  if (example === "preferences")
    return (
      <ExampleFrame
        preview={<DropdownPreferences />}
        source={preferencesSource}
      />
    );
  return (
    <ExampleFrame
      preview={<DropdownCustomization />}
      source={customizationSource}
    />
  );
}
