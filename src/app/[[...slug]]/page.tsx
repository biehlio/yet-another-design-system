import catalog from "@/lib/catalog.json";
import Link from "next/link";
import { CardShowcase } from '@/components/card-showcase';
import { SwitchShowcase } from '@/components/switch-showcase';
import { ButtonShowcase } from "@/components/button-showcase";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import React from "react";
import { IconBell, IconCheck } from "@tabler/icons-react";

// The homepage is always a real export path, even with no published entries.
export function generateStaticParams() {
  return [{ slug: [] }, ...catalog.map(({ slug }) => ({ slug: [slug] }))];
}

const notifications = [
  {
    title: "Your call has been confirmed.",
    description: "1 hour ago",
  },
  {
    title: "You have a new message!",
    description: "1 hour ago",
  },
  {
    title: "Your subscription is expiring soon!",
    description: "2 hours ago",
  },
];

export default async function Page({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  if (!slug?.length) {
    return <main className="min-w-0 flex-1 space-y-16 overflow-auto p-6 md:p-12">
      {catalog.filter(entry => entry.group === 'Components').map(({ slug }) => {
        if (slug === 'button') return <ButtonShowcase key={slug} />;
        if (slug === 'card') return <CardShowcase key={slug} />;
        if (slug === 'switch') return <SwitchShowcase key={slug} />;
        return null;
      })}
    </main>;
  }
  return (
    <div className="flex flex-col p-8">
      <p>page for {slug}</p>
      {slug[0] === 'button' && <Link className="underline" href="/#button">Try and install Button</Link>}
      {slug[0] === 'card' && <Link className="underline" href="/#card">View and install Card</Link>}
      {slug[0] === 'switch' && <Link className="underline" href="/#switch">Try and install Switch</Link>}
      <section className="py-8">
        <Button>Button</Button>
        <Button variant="secondary">Secondary</Button>
        <Button className="w-fit" variant="ghost">
          Ghost
        </Button>
        <Button className="w-fit" variant="destructive">
          Destructive
        </Button>
      </section>
      <section>
        <CardDemo />
      </section>
    </div>
  );
}

type CardProps = React.ComponentProps<typeof Card>;

function CardDemo({ className, ...props }: CardProps) {
  return (
    <Card className={cn("w-[380px]", className)} {...props}>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>You have 3 unread messages.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center space-x-4 rounded-md border p-4">
          <IconBell />
          <div className="flex-1 space-y-1">
            <label htmlFor="demo-notifications" className="text-sm font-medium leading-none">
              Push Notifications
            </label>
            <p className="text-sm text-muted-foreground">
              Send notifications to device.
            </p>
          </div>
          <Switch id="demo-notifications" />
        </div>
        <div>
          {notifications.map((notification, index) => (
            <div
              key={index}
              className="mb-4 grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0"
            >
              <span className="flex h-2 w-2 translate-y-1 rounded-full bg-primary" />
              <div className="space-y-1">
                <p className="text-sm font-medium leading-none">
                  {notification.title}
                </p>
                <p className="text-sm text-muted-foreground">
                  {notification.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full">
          <IconCheck className="mr-2 h-4 w-4" /> Mark all as read
        </Button>
      </CardFooter>
    </Card>
  );
}
