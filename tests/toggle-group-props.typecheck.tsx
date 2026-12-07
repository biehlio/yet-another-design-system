import { createRef } from 'react';
import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps, type ToggleGroupItemProps } from '../src/components/ui/toggle-group';
const single: ToggleGroupProps = { type: 'single', value: '', onValueChange: next => { const text: string = next; void text; }, orientation: 'vertical', dir: 'rtl', loop: false, rovingFocus: true };
const multiple: ToggleGroupProps = { type: 'multiple', value: [], onValueChange: next => { const values: string[] = next; void values; } };
const item: ToggleGroupItemProps = { value: 'Notes', name: 'layer', form: 'review', type: 'button', disabled: true, 'aria-label': 'Notes' };
export const valid = <><ToggleGroup {...single} ref={createRef<HTMLDivElement>()} onFocus={event => event.currentTarget.focus()} /><ToggleGroup {...multiple}><ToggleGroupItem {...item} ref={createRef<HTMLButtonElement>()} onClick={event => event.currentTarget.checkValidity()} /></ToggleGroup></>;
// @ts-expect-error Required discriminant.
export const missingType = <ToggleGroup />;
// @ts-expect-error Single selection is a string.
export const invalidSingle = <ToggleGroup type="single" value={[]} />;
// @ts-expect-error Multiple selection is an array.
export const invalidMultiple = <ToggleGroup type="multiple" value="Notes" />;
// @ts-expect-error Root ref is a div.
export const invalidRootRef = <ToggleGroup type="single" ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error Item ref is a button.
export const invalidItemRef = <ToggleGroupItem value="Notes" ref={createRef<HTMLInputElement>()} />;
// @ts-expect-error Root owns selection.
export const invalidPressed = <ToggleGroupItem value="Notes" pressed />;
// @ts-expect-error Item value is required.
export const missingValue = <ToggleGroupItem />;
