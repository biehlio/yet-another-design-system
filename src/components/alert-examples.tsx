'use client';

import { useId, useState } from 'react';
import { Alert, AlertTitle, AlertDescription, type AlertProps } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '32rem', minWidth: 0 } as const;
const imports = `'use client';

import { useId, useState } from 'react';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/yads-alert";
`;
const layoutSource = `const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '32rem', minWidth: 0 } as const;`;
const iconSource = `function NoticeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>;
}`;

export function NoticeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>;
}

type Content = 'both' | 'title' | 'description';
type Semantics = 'alert' | 'status' | 'region';
export function alertPlaygroundSource(variant: AlertProps['variant'], role: Semantics, content: Content, icon: boolean, title: string) {
  return `${imports}
${layoutSource}
${icon ? iconSource : ''}

export default function NoticeExample() {
  const id = useId();
  return <div style={layout}>
    <Alert variant=${JSON.stringify(variant)} role=${JSON.stringify(role)} ${content !== 'description' && title.trim() ? 'aria-labelledby={id}' : 'aria-label="Project notice"'}>
      ${icon ? '<NoticeIcon />' : ''}
      ${content !== 'description' ? `<AlertTitle id={id}>{${JSON.stringify(title)}}</AlertTitle>` : ''}
      ${content !== 'title' ? '<AlertDescription>Your project settings are ready for the next review.</AlertDescription>' : ''}
    </Alert>
  </div>;
}
`;
}

export function AlertPlayground() {
  const id = useId();
  const [variant, setVariant] = useState<'default' | 'destructive'>('default');
  const [role, setRole] = useState<Semantics>('status');
  const [content, setContent] = useState<Content>('both');
  const [icon, setIcon] = useState(true);
  const [title, setTitle] = useState('Changes saved');
  return <section id="alert-playground" tabIndex={-1} aria-labelledby="alert-playground-title" className="space-y-4">
    <h2 id="alert-playground-title" className="text-xl font-semibold"><a href="#alert-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Choose appearance separately from urgency. Status is polite feedback, alert is urgent feedback, and region is a named, non-live notice. These controls only edit a local preview; no request is sent.</p>
    <ExampleFrame source={alertPlaygroundSource(variant, role, content, icon, title)} preview={<div style={layout}>
      <Alert variant={variant} role={role} aria-labelledby={content !== 'description' && title.trim() ? id : undefined} aria-label={content === 'description' || !title.trim() ? 'Project notice' : undefined}>
        {icon && <NoticeIcon />}
        {content !== 'description' && <AlertTitle id={id}>{title}</AlertTitle>}
        {content !== 'title' && <AlertDescription>Your project settings are ready for the next review.</AlertDescription>}
      </Alert>
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label>Variant<PlaygroundChoice label="Variant" value={variant} options={['default', 'destructive']} onValueChange={setVariant} /></label>
      <label>Semantics<PlaygroundChoice label="Semantics" value={role} options={['status', 'alert', 'region']} onValueChange={setRole} /></label>
      <label>Content<PlaygroundChoice label="Content" value={content} options={[{ value: 'both', label: 'Title and description' }, { value: 'title', label: 'Title only' }, { value: 'description', label: 'Description only' }]} onValueChange={setContent} /></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={icon} onChange={event => setIcon(event.target.checked)} />Decorative icon</label>
      <label className="grid min-w-0 gap-2">Title<input className="min-w-0 border bg-transparent p-2" value={title} onChange={event => setTitle(event.target.value)} /></label>
      <Button type="button" variant="ghost" onClick={() => { setVariant('default'); setRole('status'); setContent('both'); setIcon(true); setTitle('Changes saved'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const layoutsSource = `${imports}
${layoutSource}
${iconSource}

export default function LayoutsExample() {
  return <div style={layout}>
    <Alert role="status"><NoticeIcon /><AlertTitle>Review complete</AlertTitle><AlertDescription>All chapters are ready to publish.</AlertDescription></Alert>
    <Alert role="status"><NoticeIcon /><AlertTitle>Everything is up to date</AlertTitle></Alert>
    <Alert role="region" aria-label="Review schedule"><AlertDescription>Reviews reopen on Monday. No action is needed now.</AlertDescription></Alert>
  </div>;
}
`;
export function AlertLayoutsExample() {
  return <div style={layout}>
    <Alert role="status"><NoticeIcon /><AlertTitle>Review complete</AlertTitle><AlertDescription>All chapters are ready to publish.</AlertDescription></Alert>
    <Alert role="status"><NoticeIcon /><AlertTitle>Everything is up to date</AlertTitle></Alert>
    <Alert role="region" aria-label="Review schedule"><AlertDescription>Reviews reopen on Monday. No action is needed now.</AlertDescription></Alert>
  </div>;
}

export const destructiveSource = `${imports}
${layoutSource}

export default function PaymentWarningExample() {
  const id = useId();
  return <div style={layout}>
    <Alert variant="destructive" aria-labelledby={id}>
      <AlertTitle id={id}>Payment could not be processed</AlertTitle>
      <AlertDescription>
        <p>Your subscription has not changed. Check the following before trying again:</p>
        <ul><li>The billing address matches your card.</li><li>The card has not expired and has sufficient funds.</li></ul>
        <p>Contact your billing administrator if the problem continues. This example does not process a payment.</p>
      </AlertDescription>
    </Alert>
  </div>;
}
`;
export function AlertDestructiveExample() {
  const id = useId();
  return <div style={layout}><Alert variant="destructive" aria-labelledby={id}>
    <AlertTitle id={id}>Payment could not be processed</AlertTitle>
    <AlertDescription>
      <p>Your subscription has not changed. Check the following before trying again:</p>
      <ul><li>The billing address matches your card.</li><li>The card has not expired and has sufficient funds.</li></ul>
      <p>Contact your billing administrator if the problem continues. This example does not process a payment.</p>
    </AlertDescription>
  </Alert></div>;
}

export const formSource = `${imports}
${layoutSource}

export default function FormResultExample() {
  const id = useId();
  const [result, setResult] = useState('No local result yet.');
  return <form style={layout} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult('Saved locally: ' + data.get('project'));
  }} onReset={() => setResult('No local result yet.')}>
    <label htmlFor={id}>Project name</label>
    <input id={id} name="project" required defaultValue="Atlas" style={{ minWidth: 0, width: '100%', boxSizing: 'border-box' }} />
    <div><button type="submit">Save locally</button> <button type="reset">Reset form</button></div>
    <Alert role="status" aria-labelledby={\`\${id}-result\`}>
      <AlertTitle id={\`\${id}-result\`}>Form result</AlertTitle>
      <AlertDescription>{result}</AlertDescription>
    </Alert>
  </form>;
}
`;

export function AlertFormExample() {
  const id = useId();
  const [result, setResult] = useState('No local result yet.');
  return <form style={layout} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult('Saved locally: ' + data.get('project'));
  }} onReset={() => setResult('No local result yet.')}>
    <label htmlFor={id}>Project name</label>
    <input id={id} name="project" required defaultValue="Atlas" style={{ minWidth: 0, width: '100%', boxSizing: 'border-box', color: 'inherit', background: 'transparent', border: '1px solid', padding: '.5rem' }} />
    <div className="flex flex-wrap gap-2"><Button type="submit">Save locally</Button><Button type="reset" variant="outline">Reset form</Button></div>
    <Alert role="status" aria-labelledby={`${id}-result`}><AlertTitle id={`${id}-result`}>Form result</AlertTitle><AlertDescription>{result}</AlertDescription></Alert>
  </form>;
}

export const customizationSource = `${imports}
${layoutSource}

export default function CustomNoticeExample() {
  return <div style={layout}>
    <style>{\`.reviewNotice.reviewNotice { border-inline-start-width: .375rem; max-width: 28rem; }\`}</style>
    <Alert role="region" aria-label="Review window" className="reviewNotice">
      <AlertTitle>Review window</AlertTitle>
      <AlertDescription>Keep the scoped colors and focus styles while changing the border weight.</AlertDescription>
    </Alert>
  </div>;
}
`;

export function AlertExamples() {
  return <>
    <section id="alert-layouts" tabIndex={-1} aria-labelledby="alert-layouts-title" className="space-y-4">
      <h2 id="alert-layouts-title" className="text-xl font-semibold"><a href="#alert-layouts">Titles, descriptions and icons</a></h2>
      <p className="text-sm leading-relaxed">Compose either text part or both. An optional direct-child SVG gets a leading column; mark decorative icons aria-hidden and focusable=false. No icon package is required, and meaning must remain clear without the icon.</p>
      <ExampleFrame source={layoutsSource} preview={<AlertLayoutsExample />} />
    </section>
    <section id="alert-destructive" tabIndex={-1} aria-labelledby="alert-destructive-title" className="space-y-4">
      <h2 id="alert-destructive-title" className="text-xl font-semibold"><a href="#alert-destructive">Destructive and long content</a></h2>
      <p className="text-sm leading-relaxed">Destructive styling does not change the role. Explain the problem and the next step in text, not just color. Descriptions accept paragraphs and lists; long words wrap without truncation.</p>
      <ExampleFrame source={destructiveSource} preview={<AlertDestructiveExample />} />
    </section>
    <section id="alert-form" tabIndex={-1} aria-labelledby="alert-form-title" className="space-y-4">
      <h2 id="alert-form-title" className="text-xl font-semibold"><a href="#alert-form">Form result</a></h2>
      <p className="text-sm leading-relaxed">This native form uses FormData and browser constraints. Enter submits locally, reset restores Atlas, and no data is sent. The existing status region changes text after submission; Alert does not validate fields or manage focus. Connect field-specific errors to their fields separately.</p>
      <ExampleFrame source={formSource} preview={<AlertFormExample />} />
    </section>
    <section id="alert-customization" tabIndex={-1} aria-labelledby="alert-customization-title" className="space-y-4">
      <h2 id="alert-customization-title" className="text-xl font-semibold"><a href="#alert-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Use ordinary CSS or inline style for dimensions and border weight. This complete recipe preserves scoped theme colors and keyboard focus outlines.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}>
        <style>{`.reviewNotice.reviewNotice { border-inline-start-width: .375rem; max-width: 28rem; }`}</style>
        <Alert role="region" aria-label="Review window" className="reviewNotice"><AlertTitle>Review window</AlertTitle><AlertDescription>Keep the scoped colors and focus styles while changing the border weight.</AlertDescription></Alert>
      </div>} />
    </section>
  </>;
}
