"use client";

import { useEffect, useId, useRef, useState } from 'react';
import { IconBell, IconCheck } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

const notifications = [
  { title: 'Your call has been confirmed.', time: '1 hour ago' },
  { title: 'You have a new message.', time: '1 hour ago' },
  { title: 'Your subscription is expiring soon.', time: '2 hours ago' },
];

export function NotificationDemo() {
  const [push, setPush] = useState(false);
  const [read, setRead] = useState(false);
  const id = useId();
  const switchRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // The action disables itself after activation; don't leave keyboard focus on it.
    if (read) resetRef.current?.focus();
  }, [read]);
  return <Card className="w-full max-w-md" data-notification-demo>
    <CardHeader>
      <CardTitle>Notifications</CardTitle>
      <CardDescription role="status">{read ? 'You have no unread messages.' : `You have ${notifications.length} unread messages.`}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      <div className="flex items-center gap-3 border border-border p-4">
        <IconBell className="hidden shrink-0 sm:block" size={20} aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-1">
          <label htmlFor={id} className="text-sm font-medium">Push notifications</label>
          <p id={`${id}-status`} className="text-sm text-muted-foreground">{push ? 'Push notifications are on.' : 'Push notifications are off.'}</p>
        </div>
        <Switch ref={switchRef} id={id} aria-describedby={`${id}-status`} checked={push} onCheckedChange={setPush} />
      </div>
      <ul className="space-y-5" aria-label="Messages">
        {notifications.map(({ title, time }) => <li key={title} className="flex items-start gap-3">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${read ? 'bg-muted-foreground' : 'bg-primary'}`} aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium leading-snug">{title}</p>
            <p className="text-sm text-muted-foreground">{time}</p>
          </div>
        </li>)}
      </ul>
    </CardContent>
    <CardFooter className="flex-col gap-3">
      <Button className="w-full" variant="secondary" disabled={read} onClick={() => setRead(true)}>
        <IconCheck size={16} aria-hidden="true" /> {read ? 'All messages read' : 'Mark all as read'}
      </Button>
      <Button ref={resetRef} variant="ghost" className="w-full" disabled={!read && !push} onClick={() => { setRead(false); setPush(false); switchRef.current?.focus(); }}>Reset demo</Button>
    </CardFooter>
  </Card>;
}
