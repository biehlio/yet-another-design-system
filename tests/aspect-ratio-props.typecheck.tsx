import { createRef } from 'react';
import { AspectRatio, type AspectRatioProps } from '../src/components/ui/aspect-ratio';
const props: AspectRatioProps = { ratio: 7 / 5, title: 'Frame', tabIndex: -1, 'aria-label': 'Frame', style: { display: 'grid' }, onClick: event => { const node: HTMLDivElement = event.currentTarget; node.focus(); } };
export const valid = <><AspectRatio {...props} ref={createRef<HTMLDivElement>()} /><AspectRatio asChild><div /></AspectRatio><AspectRatio /></>;
// @ts-expect-error Ratios are numeric.
export const badRatio = <AspectRatio ratio="16/9" />;
// @ts-expect-error Default ref target is a div, not a button.
export const badRef = <AspectRatio ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error No decorative variants.
export const badVariant = <AspectRatio variant="wide" />;
// @ts-expect-error Native image props belong on children.
export const badImageProps = <AspectRatio src="chart.svg" />;
