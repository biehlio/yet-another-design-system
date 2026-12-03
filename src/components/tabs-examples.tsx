'use client';

import { useId, useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent, type TabsProps } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';
import { accountSource, mountingSource, customizationSource } from '@/components/tabs-sources';

export function AccountTabsExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <div style={{ display: 'grid', gap: '1rem', width: '100%' }}>
    <Tabs defaultValue="account">
      <TabsList aria-label="Account settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Card><CardHeader><CardTitle>Account details</CardTitle></CardHeader><CardContent>
          <form style={{ display: 'grid', gap: '.75rem' }} onSubmit={event => {
            event.preventDefault();
            setResult(`Saved locally: ${new FormData(event.currentTarget).get('name')}`);
          }}>
            <Label htmlFor={`${id}-name`}>Display name</Label>
            <Input id={`${id}-name`} name="name" defaultValue="Alex" required />
            <Button type="submit">Save account</Button>
          </form>
        </CardContent></Card>
      </TabsContent>
      <TabsContent value="password">
        <Card><CardHeader><CardTitle>Change password</CardTitle></CardHeader><CardContent>
          <form style={{ display: 'grid', gap: '.75rem' }} onSubmit={event => {
            event.preventDefault(); setResult('Password checked locally; nothing was sent.');
          }}>
            <Label htmlFor={`${id}-password`}>New password (8 characters minimum)</Label>
            <Input id={`${id}-password`} type="password" name="password" autoComplete="new-password" required minLength={8} />
            <Button type="submit">Check password</Button>
          </form>
        </CardContent></Card>
      </TabsContent>
    </Tabs>
    <p role="status">{result}</p>
  </div>;
}

export function RetainedTabsExample() {
  const id = useId();
  return <Tabs defaultValue="draft">
    <TabsList aria-label="Draft workspace">
      <TabsTrigger value="draft">Draft</TabsTrigger>
      <TabsTrigger value="review">Review</TabsTrigger>
    </TabsList>
    <TabsContent value="draft" forceMount>
      <div style={{ display: 'grid', gap: '.75rem' }}>
        <Label htmlFor={id}>Retained note</Label>
        <Input id={id} defaultValue="Keep this draft" />
      </div>
    </TabsContent>
    <TabsContent value="review" forceMount>Review the draft before publishing.</TabsContent>
  </Tabs>;
}

export function CustomTabsExample() {
  return <>
    <style>{`.projectTabs.projectTabs { --yads-tabs-active: #c9e8c3; }
.projectTab.projectTab { border-style: dashed; }`}</style>
    <Tabs defaultValue="overview" orientation="vertical" activationMode="manual" className="projectTabs">
      <TabsList aria-label="Project details" loop={false}>
        <TabsTrigger value="overview" className="projectTab">Overview</TabsTrigger>
        <TabsTrigger value="activity" className="projectTab">Activity</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">A quiet workspace for your next release.</TabsContent>
      <TabsContent value="activity">No new activity.</TabsContent>
    </Tabs>
  </>;
}

type Orientation = NonNullable<TabsProps['orientation']>;
type Activation = NonNullable<TabsProps['activationMode']>;

export function tabsPlaygroundSource(orientation: Orientation, activation: Activation, availability: string, label: string, value: string) {
  return `'use client';

import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/yads-tabs';

export default function WorkspaceTabsExample() {
  const [value, setValue] = useState(${JSON.stringify(value)});
  return <div style={{ display: 'grid', gap: '1rem', width: '100%' }}>
    <Tabs value={value} onValueChange={setValue} orientation="${orientation}" activationMode="${activation}">
      <TabsList aria-label="Workspace views">
        <TabsTrigger value="overview">{${JSON.stringify(label)}}</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="access"${availability === 'disabled' ? ' disabled' : ''}>Access</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Your next release starts here.</TabsContent>
      <TabsContent value="activity">Two changes are ready for review.</TabsContent>
      <TabsContent value="access">Manage who can join this workspace.</TabsContent>
    </Tabs>
    <p role="status">Selected view: {value}</p>
  </div>;
}
`;
}

export function TabsPlayground() {
  const id = useId();
  const [value, setValue] = useState('overview');
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [activation, setActivation] = useState<Activation>('automatic');
  const [availability, setAvailability] = useState('disabled');
  const [label, setLabel] = useState('Overview');
  return <section id="tabs-playground" tabIndex={-1} aria-labelledby="tabs-playground-title" className="space-y-4">
    <h2 id="tabs-playground-title" className="text-xl font-semibold"><a href="#tabs-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Switch workspace views with the keyboard or pointer. Compare automatic selection on focus with manual activation using Enter or Space. Access starts unavailable; enable it below.</p>
    <ExampleFrame source={tabsPlaygroundSource(orientation, activation, availability, label, value)} preview={
      <div style={{ display: 'grid', gap: '1rem', width: '100%' }}>
        <Tabs value={value} onValueChange={setValue} orientation={orientation} activationMode={activation}>
          <TabsList aria-label="Workspace views">
            <TabsTrigger value="overview">{label}</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="access" disabled={availability === 'disabled'}>Access</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Your next release starts here.</TabsContent>
          <TabsContent value="activity">Two changes are ready for review.</TabsContent>
          <TabsContent value="access">Manage who can join this workspace.</TabsContent>
        </Tabs>
        <p role="status">Selected view: {value}</p>
      </div>
    } controls={<div className="grid gap-4 sm:grid-cols-2">
      <div><Label htmlFor={id}>Overview label</Label><Input id={id} value={label} onChange={event => setLabel(event.target.value)} maxLength={60} /></div>
      <div><span>Orientation</span><PlaygroundChoice label="Orientation" value={orientation} options={['horizontal', 'vertical']} onValueChange={setOrientation} /></div>
      <div><span>Activation mode</span><PlaygroundChoice label="Activation mode" value={activation} options={['automatic', 'manual']} onValueChange={setActivation} /></div>
      <div><span>Access tab</span><PlaygroundChoice label="Access tab" value={availability} options={['disabled', 'enabled']} onValueChange={next => { setAvailability(next); if (next === 'disabled' && value === 'access') setValue('overview'); }} /></div>
      <Button type="button" variant="ghost" onClick={() => { setValue('overview'); setOrientation('horizontal'); setActivation('automatic'); setAvailability('disabled'); setLabel('Overview'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export function TabsExamples() {
  return <>
    <section id="tabs-account" tabIndex={-1} aria-labelledby="tabs-account-title" className="space-y-4">
      <h2 id="tabs-account-title" className="text-xl font-semibold"><a href="#tabs-account">Account settings</a></h2>
      <p className="text-sm leading-relaxed">Uncontrolled selection starts with <code>defaultValue=&quot;account&quot;</code>. Each panel composes Card, Label, Input and Button into a separate form. Labels use unique IDs; native constraints still apply. Submissions report locally and send nothing. Switching away resets unsaved uncontrolled fields because panel children unmount.</p>
      <ExampleFrame source={accountSource} preview={<AccountTabsExample />} />
    </section>
    <section id="tabs-mounting" tabIndex={-1} aria-labelledby="tabs-mounting-title" className="space-y-4">
      <h2 id="tabs-mounting-title" className="text-xl font-semibold"><a href="#tabs-mounting">Panel mounting and state</a></h2>
      <p className="text-sm leading-relaxed">By default, inactive panel wrappers remain hidden but their children unmount: local state and uncontrolled input edits reset on return. Keep important values above Tabs in controlled state, or opt individual panels into forceMount. This example keeps both panels mounted; scoped CSS hides inactive panels from layout, keyboard and the accessibility tree. Effects in force-mounted children keep running. Hidden enabled form controls may still submit if placed in a shared form; use separate forms or manage disabled explicitly.</p>
      <ExampleFrame source={mountingSource} preview={<RetainedTabsExample />} />
    </section>
    <section id="tabs-customization" tabIndex={-1} aria-labelledby="tabs-customization-title" className="space-y-4">
      <h2 id="tabs-customization-title" className="text-xl font-semibold"><a href="#tabs-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Ordinary CSS can change the active color and trigger border without removing keyboard outlines. This vertical, manual example also sets loop=false: focus stops at each end. The complete copied module includes the recipe. Keep a single row or column when practical; wrapping on narrow screens does not change arrow-key order.</p>
      <ExampleFrame source={customizationSource} preview={<CustomTabsExample />} />
    </section>
  </>;
}
