import { homepageComponents } from '@/lib/homepage-components';
import { Button } from '@/components/ui/button';
import { NotificationDemo } from './notification-demo';
import { ComponentDirectory } from './component-directory';
import styles from './landing-page.module.css';

export function LandingPage() {
  return <main id="main-content" className="min-w-0 flex-1 px-6 py-10 md:px-12 md:py-16">
    <section aria-labelledby="landing-title" className={styles.hero} data-enter>
      <div className={styles.intro}>
        <p className="mb-6 text-sm text-muted-foreground">Yet Another Design System</p>
        <h1 id="landing-title" className="text-4xl font-medium leading-tight tracking-tight sm:text-5xl">React components<br />with a shared style.</h1>
        <p className="mt-6 max-w-md leading-relaxed">{homepageComponents.length} components with scoped light and dark styles. Try a few together, then install just the primitives you need.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button asChild variant="secondary" size="lg"><a href="#components">View components</a></Button>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://github.com/biehlio/yet-another-design-system">View source</a>
        </div>
      </div>
      <div className={styles.demo} data-visual>
        <h2 className="sr-only">Notification demo</h2>
        <NotificationDemo />
      </div>
      <ComponentDirectory />
    </section>
  </main>;
}
