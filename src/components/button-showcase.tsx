"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

import { ShowcaseInstall } from './showcase-install';

const variants = ["default", "secondary", "outline", "ghost", "link", "destructive"] as const;
const sizes = ["default", "sm", "lg", "icon"] as const;

export function ButtonShowcase() {
  const [variant, setVariant] = useState<(typeof variants)[number]>("secondary");
  const [size, setSize] = useState<(typeof sizes)[number]>("default");
  const [disabled, setDisabled] = useState(false);
  const [notice, setNotice] = useState("");
  const icon = size === "icon";
  const snippet = `import { Button } from "@/components/ui/yads-button";\n\nexport default function Example() {\n  return <Button variant="${variant}" size="${size}"${disabled ? " disabled" : ""}${icon ? ' aria-label="Add item"' : ''}>${icon ? '+' : 'Add item'}</Button>;\n}`;
  return (
      <section id="button" aria-labelledby="button-title" className="mx-auto max-w-3xl space-y-6">
        <h1 id="button-title" className="text-5xl font-bold tracking-tight">Button</h1>
        <p>One action, six variants. Choose a size and style to get the matching React example.</p>
        <div className="grid min-h-32 place-items-center border border-border p-8">
          <Button variant={variant} size={size} disabled={disabled} aria-label={icon ? 'Add item' : undefined} onClick={() => setNotice('Item added.')}>{icon ? '+' : 'Add item'}</Button>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label>Variant <select className="border border-input bg-background p-1" value={variant} onChange={e => setVariant(variants.find(v => v === e.target.value) ?? 'default')}>{variants.map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Size <select className="border border-input bg-background p-1" value={size} onChange={e => setSize(sizes.find(v => v === e.target.value) ?? 'default')}>{sizes.map(v => <option key={v}>{v}</option>)}</select></label>
          <label><input type="checkbox" checked={disabled} onChange={e => setDisabled(e.target.checked)} /> Disabled</label>
        </div>
        <ShowcaseInstall item="button" snippet={snippet} />
        <p className="min-h-5 text-sm" role="status">{notice}</p>
      </section>
  );
}
