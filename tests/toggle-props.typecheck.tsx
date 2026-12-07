import { createRef } from 'react';
import { Toggle, type ToggleProps } from '../src/components/ui/toggle';

const props: ToggleProps = { pressed: true, onPressedChange: next => { const pressed: boolean = next; void pressed; }, disabled: false, type: 'button', name: 'format', value: 'italic', form: 'document', 'aria-label': 'Italic' };
const ref = createRef<HTMLButtonElement>();
export const native = <Toggle {...props} ref={ref} onFocus={event => event.currentTarget.focus()} onClick={event => event.currentTarget.checkValidity()} />;
export const composed = <Toggle asChild ref={ref}><button type="button">Italic</button></Toggle>;
// @ts-expect-error Toggle has boolean pressed state, not a string.
export const invalidPressed = <Toggle pressed="true" />;
// @ts-expect-error Native ref targets a button.
export const invalidRef = <Toggle ref={createRef<HTMLInputElement>()} />;
// @ts-expect-error No speculative size variants.
export const invalidSize = <Toggle size="small" />;
