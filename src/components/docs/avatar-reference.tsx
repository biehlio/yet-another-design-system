import styles from './documentation-page.module.css';

const props = [
  ['Avatar', 'AvatarProps', 'span, 40 × 40px', 'Root context for one AvatarImage and its AvatarFallback. Children, className, style, native span props and span ref forward.'],
  ['AvatarImage src / alt', 'AvatarImageProps', 'Not set', 'Native img attributes and img ref forward when mounted. Supply meaningful alt or empty alt for a decorative image. Only renders after Radix preload succeeds.'],
  ['onLoadingStatusChange', '(status: idle | loading | loaded | error) => void', 'Not set', 'Radix status changes, not a progress percentage or a native load event. Cached images may skip loading.'],
  ['AvatarFallback children', 'AvatarFallbackProps', 'Not set', 'Consumer-provided initials or other fallback. No initials or accessible name are generated. Native span props and ref forward while mounted.'],
  ['delayMs', 'number', 'Not set (immediate)', 'Fallback mount delay in milliseconds, not an image timeout. Once elapsed it stays eligible through source changes. Remount to restart the delay.'],
  ['asChild', 'boolean on each part', 'false', 'Inherited Radix composition: one compatible child must forward props/ref. Native element/ref descriptions assume default rendering.'],
] as const;

export function AvatarReference() {
  return <>
    <section id="avatar-accessibility" tabIndex={-1} aria-labelledby="avatar-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="avatar-accessibility-title" className="text-xl font-semibold"><a href="#avatar-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name meaningful images.</strong> Supply an appropriate alt on AvatarImage, such as the person’s name. Give the fallback the same identity with role=&quot;img&quot; and aria-label; initials alone may not identify someone. Radix renders image or fallback, not both after successful loading, avoiding two names for the same portrait.</li>
        <li><strong>Avoid duplicate identity.</strong> If adjacent text already identifies the person, use aria-hidden=&quot;true&quot; on Avatar, empty alt on the image and no fallback name. Do not hide an avatar that is the only label for a control.</li>
        <li><strong>Delay can leave a naming gap.</strong> Before an image loads and the fallback delay elapses, neither child may exist. Keep important identity in persistent adjacent text, or name a containing native control independently. Do not depend on delayed fallback text as a button’s only accessible name.</li>
        <li><strong>Not a control or live region.</strong> Avatar adds no role, focus behavior, keyboard handlers or loading announcement. Use a named native button/link around it if interaction is needed; keep focus on that control outside the clipped root. Announce only useful application-level changes, not every image lifecycle transition.</li>
      </ul>
    </section>
    <section id="avatar-api" tabIndex={-1} aria-labelledby="avatar-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="avatar-api-title" className="text-xl font-semibold"><a href="#avatar-api">API reference</a></h2>
      <p>Import <code>{'{ Avatar, AvatarImage, AvatarFallback, type AvatarProps, type AvatarImageProps, type AvatarFallbackProps }'}</code> from <code>@/components/ui/yads-avatar</code>. Types follow the corresponding Radix parts. Default elements are span, img and span, with refs to those real nodes. Use one image per root. Put the fallback inside the same root context.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Avatar props" tabIndex={0}>
        <table><caption className="sr-only">Avatar parts, props, defaults and behavior</caption>
          <thead><tr><th scope="col">Part / prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, value, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{value}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Loading, source changes and delay</h3>
      <p>Radix preloads src using a browser Image, propagating crossOrigin and referrerPolicy. Until loaded, AvatarImage renders no DOM image and has no mounted ref. Missing or broken src produces error; fallback renders when eligible. A changed src starts a new preload; success replaces the fallback and failure restores it. Source changes cancel old listeners; they do not restart an elapsed fallback delay. There is no guaranteed initial idle callback or visit to every status, especially for cached/data images. Native onLoad/onError concern the rendered img, not the preload; use onLoadingStatusChange for Radix state.</p>
      <p>delayMs delays fallback eligibility from its mount; it neither delays image display nor aborts a slow request. Changing delayMs after it has elapsed does not hide an already eligible fallback. The playground deliberately remounts when changing delay or pressing Remount avatar. Reset restores the local portrait, immediate fallback and meaningful identity. Source, delay and identity controls are documentation controls, not new Avatar props.</p>
      <p>The preloader follows src, crossOrigin and referrerPolicy, not srcSet/sizes, loading or decoding. Native image props are forwarded to the rendered image but do not configure preload scheduling or responsive selection. Supply a valid src even when using srcSet. Image/fallback refs attach and detach as their elements mount and unmount. Server markup initially has no loaded image; do not rely on AvatarImage as eager server-rendered content.</p>
      <h3 className="text-base font-semibold">Themes, typography and browser support</h3>
      <p>Standalone is light. The nearest .dark or data-theme=&quot;dark&quot; scope selects dark colors; .light or data-theme=&quot;light&quot; stops an outer dark scope, including live changes and inner dark scopes. Explicit data-theme takes precedence over a conflicting class. Dark styling uses native @scope (Chrome/Edge 118+, Safari 17.4+, Firefox 146+); older browsers retain the light base. The registry installs and imports JetBrains Mono automatically. No Tailwind, reset, global tokens, site styles or provider is needed.</p>
      <p>Root width/height default to 2.5rem; font size is .875rem. The image and fallback fill that square. Use className/style on any part for consumer dimensions and crop position. There is no group, overflow counter, generated profile service, automatic initials, size variant, request framework, retry policy or focus management API.</p>
    </section>
  </>;
}
