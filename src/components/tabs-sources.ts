export const accountSource = `'use client';

import { useId, useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/yads-tabs';
import { Input } from '@/components/ui/yads-input';
import { Label } from '@/components/ui/yads-label';
import { Button } from '@/components/ui/yads-button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/yads-card';

export default function AccountTabsExample() {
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
            setResult(\`Saved locally: \${new FormData(event.currentTarget).get('name')}\`);
          }}>
            <Label htmlFor={\`\${id}-name\`}>Display name</Label>
            <Input id={\`\${id}-name\`} name="name" defaultValue="Alex" required />
            <Button type="submit">Save account</Button>
          </form>
        </CardContent></Card>
      </TabsContent>
      <TabsContent value="password">
        <Card><CardHeader><CardTitle>Change password</CardTitle></CardHeader><CardContent>
          <form style={{ display: 'grid', gap: '.75rem' }} onSubmit={event => {
            event.preventDefault(); setResult('Password checked locally; nothing was sent.');
          }}>
            <Label htmlFor={\`\${id}-password\`}>New password (8 characters minimum)</Label>
            <Input id={\`\${id}-password\`} type="password" name="password" autoComplete="new-password" required minLength={8} />
            <Button type="submit">Check password</Button>
          </form>
        </CardContent></Card>
      </TabsContent>
    </Tabs>
    <p role="status">{result}</p>
  </div>;
}
`;

export const mountingSource = `'use client';

import { useId } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/yads-tabs';
import { Input } from '@/components/ui/yads-input';
import { Label } from '@/components/ui/yads-label';

export default function RetainedTabsExample() {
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
`;

export const customizationSource = `'use client';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/yads-tabs';

export default function CustomTabsExample() {
  return <>
    <style>{\`.projectTabs.projectTabs { --yads-tabs-active: #c9e8c3; }
.projectTab.projectTab { border-style: dashed; }\`}</style>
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
`;
