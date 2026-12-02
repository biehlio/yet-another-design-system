import { createRef } from 'react';
import { DialogContent, DialogTitle } from '../src/components/ui/yads-dialog';

// Compile-only public API regressions, included by the root TypeScript check.
export const supportedContent = <DialogContent
  ref={createRef<HTMLDivElement>()}
  className="custom-panel"
  style={{ maxWidth: '40rem' }}
  aria-describedby="details"
  data-test="native-attribute"
  onOpenAutoFocus={event => event.preventDefault()}
><DialogTitle>Supported div content</DialogTitle></DialogContent>;

// @ts-expect-error Content owns its div and close button; Slot composition is unsupported.
export const unsupportedAsChild = <DialogContent asChild><section /></DialogContent>;

// @ts-expect-error Content owns its portal lifecycle and cannot force-mount while closed.
export const unsupportedForceMount = <DialogContent forceMount />;
