'use client';

import { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

// A local wide image makes cover-cropping visible without an image service or network.
export const avatarPortrait = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 160 80"><path fill="#727a60" d="M0 0h160v80H0z"/><path fill="#ffe97a" d="M40 0h80v80H40z"/><circle fill="#121212" cx="80" cy="30" r="16"/><path fill="#121212" d="M52 80V64a28 24 0 0 1 56 0v16z"/></svg>')}`;
export const avatarBroken = 'data:image/png;base64,bm90LWFuLWltYWdl';
const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;
const imports = `'use client';

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/yads-avatar";
`;

export function avatarPlaygroundSource(src: string, delay: number, decorative: boolean) {
  return `${imports}
import { useState } from 'react';

const portrait = ${JSON.stringify(avatarPortrait)};
const broken = ${JSON.stringify(avatarBroken)};
const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;

export default function AvatarPreview() {
  const [src, setSrc] = useState(${JSON.stringify(src)});
  const [status, setStatus] = useState('idle');
  const [attempt, setAttempt] = useState(0);
  return <div style={layout}>
    <Avatar key={attempt}${decorative ? ' aria-hidden="true"' : ''}>
      <AvatarImage src={src} alt=${decorative ? '""' : '"Alex Morgan"'} onLoadingStatusChange={setStatus} />
      <AvatarFallback delayMs={${delay}}${decorative ? ' aria-hidden="true"' : ' role="img" aria-label="Alex Morgan"'}>AM</AvatarFallback>
    </Avatar>
    <p data-image-status>Image status: {status}</p>
    <label style={layout}>Image source<input style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }} value={src} onChange={event => setSrc(event.target.value)} /></label>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
      <button type="button" onClick={() => setSrc(portrait)}>Use portrait</button>
      <button type="button" onClick={() => setSrc(broken)}>Use broken image</button>
      <button type="button" onClick={() => setSrc('')}>Remove image</button>
      <button type="button" onClick={() => { setStatus('idle'); setAttempt(value => value + 1); }}>Remount avatar</button>
    </div>
  </div>;
}
`;
}

export function AvatarLifecycleExample({ initialSrc = avatarPortrait, delay = 0, decorative = false, documentationControls = false }: { initialSrc?: string; delay?: number; decorative?: boolean; documentationControls?: boolean }) {
  const [src, setSrc] = useState(initialSrc);
  const [status, setStatus] = useState('idle');
  const [attempt, setAttempt] = useState(0);
  const [delayMs, setDelayMs] = useState(delay);
  const [hidden, setHidden] = useState(decorative);
  const preview = <div style={layout}>
    <Avatar key={attempt} aria-hidden={hidden || undefined} data-avatar-preview>
      <AvatarImage src={src} alt={hidden ? '' : 'Alex Morgan'} onLoadingStatusChange={setStatus} />
      <AvatarFallback delayMs={delayMs} role={hidden ? undefined : 'img'} aria-label={hidden ? undefined : 'Alex Morgan'} aria-hidden={hidden || undefined}>AM</AvatarFallback>
    </Avatar>
    <p data-image-status>Image status: {status}</p>
    <label style={layout}>Image source<input style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }} value={src} onChange={event => setSrc(event.target.value)} /></label>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
      <Button type="button" onClick={() => setSrc(avatarPortrait)}>Use portrait</Button>
      <Button type="button" onClick={() => setSrc(avatarBroken)}>Use broken image</Button>
      <Button type="button" onClick={() => setSrc('')}>Remove image</Button>
      <Button type="button" onClick={() => { setStatus('idle'); setAttempt(value => value + 1); }}>Remount avatar</Button>
    </div>
  </div>;
  return documentationControls ? <ExampleFrame source={avatarPlaygroundSource(src, delayMs, hidden)} preview={preview} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
    <label className="flex flex-wrap items-center gap-2">Fallback delay
      <PlaygroundChoice label="Fallback delay" value={String(delayMs)} options={[{ value: '0', label: 'Immediate' }, { value: '600', label: '600ms' }]} onValueChange={value => { setDelayMs(Number(value)); setAttempt(current => current + 1); }} />
    </label>
    <label className="flex flex-wrap items-center gap-2">Identity
      <PlaygroundChoice label="Identity" value={hidden ? 'decorative' : 'meaningful'} options={[{ value: 'meaningful', label: 'Meaningful' }, { value: 'decorative', label: 'Decorative' }]} onValueChange={value => setHidden(value === 'decorative')} />
    </label>
    <Button type="button" variant="ghost" onClick={() => { setSrc(avatarPortrait); setDelayMs(0); setHidden(false); setStatus('idle'); setAttempt(current => current + 1); }}>Reset playground</Button>
  </div>} /> : preview;
}

export function AvatarPlayground() {
  return <section id="avatar-playground" tabIndex={-1} aria-labelledby="avatar-playground-title" className="space-y-4">
    <h2 id="avatar-playground-title" className="text-xl font-semibold"><a href="#avatar-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Switch between a self-contained portrait, a broken image and no source. Edit the source to try your own image. Observe Radix loading status and recovery; the status text is diagnostic, not a live announcement. Remount to restart the fallback delay.</p>
    <AvatarLifecycleExample documentationControls />
  </section>;
}

export const compositionSource = `${imports}
export default function ContributorIdentity() {
  return <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
    <Avatar aria-hidden="true">
      <AvatarImage src=${JSON.stringify(avatarPortrait)} alt="" />
      <AvatarFallback>AM</AvatarFallback>
    </Avatar>
    <span>Alex Morgan</span>
  </div>;
}
`;
export const customizationSource = `${imports}
export default function LargePortrait() {
  return <>
    <style>{\`.contributorAvatar.contributorAvatar { width: 72px; height: 72px; font-size: 1.25rem; }\`}</style>
    <Avatar className="contributorAvatar">
      <AvatarImage src=${JSON.stringify(avatarPortrait)} alt="Alex Morgan" style={{ objectPosition: 'center top' }} />
      <AvatarFallback role="img" aria-label="Alex Morgan">AM</AvatarFallback>
    </Avatar>
  </>;
}
`;
export function AvatarExamples() {
  return <>
    <section id="avatar-composition" tabIndex={-1} aria-labelledby="avatar-composition-title" className="space-y-4">
      <h2 id="avatar-composition-title" className="text-xl font-semibold"><a href="#avatar-composition">Identity beside text</a></h2>
      <p className="text-sm leading-relaxed">When the person’s name is already present, hide the entire avatar from assistive technology and use empty image alt. The visible name remains available during loading, delay and failure without duplicate identity announcements.</p>
      <ExampleFrame source={compositionSource} preview={<div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Avatar aria-hidden="true"><AvatarImage src={avatarPortrait} alt="" /><AvatarFallback>AM</AvatarFallback></Avatar><span>Alex Morgan</span>
      </div>} />
    </section>
    <section id="avatar-customization" tabIndex={-1} aria-labelledby="avatar-customization-title" className="space-y-4">
      <h2 id="avatar-customization-title" className="text-xl font-semibold"><a href="#avatar-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">The default square is 40px. Set width and height on the root; image and fallback fill it. Images crop with object-fit: cover. Adjust objectPosition on AvatarImage to preserve the important part of a portrait. This complete CSS recipe keeps scoped typography and themes, without a size API.</p>
      <ExampleFrame source={customizationSource} preview={<>
        <style>{`.contributorAvatar.contributorAvatar { width: 72px; height: 72px; font-size: 1.25rem; }`}</style>
        <Avatar className="contributorAvatar"><AvatarImage src={avatarPortrait} alt="Alex Morgan" style={{ objectPosition: 'center top' }} /><AvatarFallback role="img" aria-label="Alex Morgan">AM</AvatarFallback></Avatar>
      </>} />
    </section>
  </>;
}
