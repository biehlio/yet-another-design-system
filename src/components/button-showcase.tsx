"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const variants = ["default", "secondary", "outline", "ghost", "link", "destructive"] as const;
const sizes = ["default", "sm", "lg", "icon"] as const;

export function ButtonShowcase({ command }: { command: string }) {
  const [variant, setVariant] = useState<(typeof variants)[number]>("secondary");
  const [size, setSize] = useState<(typeof sizes)[number]>("default");
  const [disabled, setDisabled] = useState(false);
  const [notice, setNotice] = useState("");
  const icon = size === "icon";
  const snippet = `import { Button } from "@/components/ui/yads-button";\n\nexport default function Example() {\n  return <Button variant="${variant}" size="${size}"${disabled ? " disabled" : ""}${icon ? ' aria-label="Add item"' : ''}>${icon ? '+' : 'Add item'}</Button>;\n}`;
  return (
    <main className="min-w-0 flex-1 overflow-auto p-6 md:p-12">
      <section id="button" aria-labelledby="button-title" className="mx-auto max-w-3xl space-y-6">
        <h1 id="button-title" className="text-5xl font-bold tracking-tight">Button</h1>
        <p>One action, six variants. Choose a size and style to get the matching React example.</p>
        <div className="grid min-h-32 place-items-center border border-border p-8">
          <Button variant={variant} size={size} disabled={disabled} aria-label={icon ? 'Add item' : undefined} onClick={() => setNotice('Item added.')}>{icon ? '+' : 'Add item'}</Button>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label>Variant <select className="border bg-background p-1" value={variant} onChange={e => setVariant(variants.find(v => v === e.target.value) ?? 'default')}>{variants.map(v => <option key={v}>{v}</option>)}</select></label>
          <label>Size <select className="border bg-background p-1" value={size} onChange={e => setSize(sizes.find(v => v === e.target.value) ?? 'default')}>{sizes.map(v => <option key={v}>{v}</option>)}</select></label>
          <label><input type="checkbox" checked={disabled} onChange={e => setDisabled(e.target.checked)} /> Disabled</label>
        </div>
        <h2 className="text-lg font-semibold">Install from GitHub</h2>
        <div className="space-y-2"><code className="block break-all border p-3 text-sm" data-install-command>{command}</code>
          <button className="underline underline-offset-4" onClick={async () => { try { await navigator.clipboard.writeText(command); setNotice('Install command copied.'); } catch { setNotice('Select and copy the command above.'); } }}>Copy command</button></div>
        <h2 className="text-lg font-semibold">Use in React</h2>
        <pre className="overflow-auto border p-3 text-sm"><code>{snippet}</code></pre>
        <p className="min-h-5 text-sm" role="status">{notice}</p>
      </section>
    </main>
  );
}
