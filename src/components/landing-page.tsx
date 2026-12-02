import Link from 'next/link';
import catalog from '@/lib/catalog.json';
import { Button } from '@/components/ui/button';
import { NotificationDemo } from './notification-demo';
import styles from './landing-page.module.css';

const descriptions: Record<string, string> = {
  button: 'Six variants. Four sizes.',
  card: 'A surface for your content.',
  switch: 'A setting, on or off.',
};

export function LandingPage() {
  const components = catalog.filter(({ group, slug }) => group === 'Components' && Object.hasOwn(descriptions, slug));
  return <main id="main-content" className="min-w-0 flex-1 px-6 py-10 md:px-12 md:py-16">
    <section aria-labelledby="landing-title" className={styles.hero} data-enter>
      <div className={styles.intro}>
        <p className="mb-6 text-sm text-muted-foreground">Yet Another Design System</p>
        <h1 id="landing-title" className="text-4xl font-medium leading-tight tracking-tight sm:text-5xl">React components<br />with a shared style.</h1>
        <p className="mt-6 max-w-md leading-relaxed">Button, Card and Switch, with scoped light and dark styles. Try them together, then install just the primitives you need.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {components.length > 0 && <Button asChild variant="secondary" size="lg"><a href="#components">View components</a></Button>}
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://github.com/biehlio/yet-another-design-system">View source</a>
        </div>
      </div>
      <div className={styles.demo} data-visual>
        <h2 className="sr-only">Notification demo</h2>
        <NotificationDemo />
      </div>
      {components.length > 0 && <nav id="components" aria-label="Demo components" className={styles.components}>
        {components.map(({ name, slug }) => <Link id={slug} key={slug} className={styles.componentLink} href={`/${slug}/`}>
          <span className="flex items-center justify-between gap-4 font-medium"><span>{name}</span><span aria-hidden="true">↗</span></span>
          <span className="mt-2 block text-sm text-muted-foreground">{descriptions[slug]}</span>
        </Link>)}
      </nav>}
    </section>
  </main>;
}
