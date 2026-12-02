import { createRef } from 'react';
import { Checkbox, type CheckboxProps } from '@/components/ui/checkbox';

const ref = createRef<HTMLButtonElement>();
const props: CheckboxProps = {
  checked: 'indeterminate',
  onCheckedChange: () => {},
  defaultChecked: true,
  disabled: false,
  required: true,
  name: 'formats',
  value: 'pdf',
  form: 'preferences',
  'aria-label': 'Formats',
};
export const supported = <Checkbox {...props} ref={ref} />;

// @ts-expect-error Checkbox owns its semantic root, not an arbitrary slotted child.
export const unsupportedAsChild = <Checkbox asChild />;
// @ts-expect-error Checkbox owns its decorative indicator; labels belong outside.
export const unsupportedChildren = <Checkbox><span>Label</span></Checkbox>;
// @ts-expect-error Checkbox owns its indicator; caller HTML would conflict with children.
export type UnsupportedHTML = CheckboxProps['dangerouslySetInnerHTML'];
