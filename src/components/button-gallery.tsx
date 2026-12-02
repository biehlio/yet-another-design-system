import type { ReactNode } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';

const groupStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '1rem',
  width: '100%',
} as const;
const groupSource =
  '<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem", width: "100%" }}>';
const variants = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
] as const;

const iconSource = `function AddIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}`;

function AddIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

const customizationCss = `/* Repeating the class outranks the base and size classes, regardless of stylesheet order. */
.yads-custom-action.yads-custom-action {
  height: 3rem;
  padding-inline: 1.5rem;
  border: 2px dashed currentColor;
  letter-spacing: 0.08em;
}`;
const compositionCss = `.yads-composed-action.yads-composed-action {
  height: 3rem;
  padding-inline: 1.5rem;
  border: 2px dashed currentColor;
  font-weight: 700;
}`;

function exampleSource(body: string, dependencies = '', imported = 'Button') {
  return `import { ${imported} } from "@/components/ui/yads-button";
${dependencies ? `\n${dependencies}\n` : ''}
export default function Example() {
  return (
${body}
  );
}
`;
}

function GalleryExample({
  id,
  title,
  children,
  preview,
  source,
}: {
  id: string;
  title: string;
  children: ReactNode;
  preview: ReactNode;
  source: string;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="min-w-0 scroll-mt-24 space-y-4"
    >
      <h2 id={`${id}-title`} className="text-xl font-semibold">
        <a href={`#${id}`} className="underline-offset-4 hover:underline">
          {title}
        </a>
      </h2>
      <p className="text-sm leading-relaxed">{children}</p>
      <ExampleFrame preview={preview} source={source} />
    </section>
  );
}

export function ButtonComparisons() {
  return (
    <div className="min-w-0 space-y-10">
      <GalleryExample
        id="button-variants"
        title="Variants"
        source={exampleSource(`    ${groupSource}
${variants.map((variant) => `      <Button variant="${variant}">${variant[0].toUpperCase() + variant.slice(1)}</Button>`).join('\n')}
    </div>`)}
        preview={
          <div style={groupStyle}>
            {variants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant[0].toUpperCase() + variant.slice(1)}
              </Button>
            ))}
          </div>
        }
      >
        Compare all six variants. Default is the primary action; secondary,
        outline, ghost and link offer quieter choices. Reserve destructive for
        risky actions.
      </GalleryExample>
      <GalleryExample
        id="button-sizes"
        title="Sizes"
        source={exampleSource(
          `    ${groupSource}
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" aria-label="Add item"><AddIcon /></Button>
    </div>`,
          iconSource,
        )}
        preview={
          <div style={groupStyle}>
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Add item">
              <AddIcon />
            </Button>
          </div>
        }
      >
        Small (sm), default and large (lg) adjust height and padding. The square
        icon size is for a single icon and needs an accessible name.
      </GalleryExample>
      <GalleryExample
        id="button-icons"
        title="Leading and trailing icons"
        source={exampleSource(
          `    ${groupSource}
      <Button variant="secondary"><AddIcon />Add item</Button>
      <Button variant="outline">Continue<AddIcon /></Button>
    </div>`,
          iconSource,
        )}
        preview={
          <div style={groupStyle}>
            <Button variant="secondary">
              <AddIcon />
              Add item
            </Button>
            <Button variant="outline">
              Continue
              <AddIcon />
            </Button>
          </div>
        }
      >
        Place an icon before or after the visible label. These decorative inline
        SVGs are hidden from assistive technology and require no icon package.
      </GalleryExample>
      <GalleryExample
        id="button-icon-only"
        title="Icon only"
        source={exampleSource(
          `    <Button variant="outline" size="icon" aria-label="Add item">
      <AddIcon />
    </Button>`,
          iconSource,
        )}
        preview={
          <Button variant="outline" size="icon" aria-label="Add item">
            <AddIcon />
          </Button>
        }
      >
        Give an icon-only action a meaningful aria-label. The icon itself is
        decorative; its shape is not an accessible name.
      </GalleryExample>
      <GalleryExample
        id="button-full-width"
        title="Full width"
        source={exampleSource(`    <Button variant="secondary" style={{ width: "100%" }}>
      Create account
    </Button>`)}
        preview={
          <Button variant="secondary" style={{ width: '100%' }}>
            Create account
          </Button>
        }
      >
        Fill the available container with an inline width. This recipe works
        without Tailwind or any site utility classes.
      </GalleryExample>
      <GalleryExample
        id="button-disabled"
        title="Disabled"
        source={exampleSource(
          `    ${groupSource}
      <Button disabled>Unavailable</Button>
      <Button variant="outline" size="icon" aria-label="Add item" disabled><AddIcon /></Button>
    </div>`,
          iconSource,
        )}
        preview={
          <div style={groupStyle}>
            <Button disabled>Unavailable</Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Add item"
              disabled
            >
              <AddIcon />
            </Button>
          </div>
        }
      >
        Native disabled buttons cannot be activated or reached with Tab. Explain
        why an action is unavailable in nearby text rather than only in a
        tooltip.
      </GalleryExample>
    </div>
  );
}

// Keep the complete gallery available to its existing Storybook reference.
export function ButtonGallery() {
  return <div className="min-w-0 space-y-10"><ButtonComparisons /><ButtonCustomization /></div>;
}

export function ButtonCustomization() {
  return (
    <div className="min-w-0 space-y-10">
      <GalleryExample
        id="button-customization"
        title="className customization"
        source={exampleSource(`    <>
      <style>{\`
${customizationCss}
\`}</style>
      <Button type="button" variant="outline" className="yads-custom-action">
        Custom action
      </Button>
    </>`)}
        preview={
          <>
            <style>{customizationCss}</style>
            <Button
              type="button"
              variant="outline"
              className="yads-custom-action"
            >
              Custom action
            </Button>
          </>
        }
      >
        Pass a className and your own CSS to override height, padding, border
        and letter spacing while keeping YADS colors, square corners and focus
        styles. The repeated class selector deliberately outranks the
        component’s base and size classes: stylesheet order alone is not a
        reliable override. Include the recipe CSS wherever you use the class; no
        Tailwind or private component variables are needed.
      </GalleryExample>
      <GalleryExample
        id="button-composition"
        title="buttonVariants composition"
        source={exampleSource(
          `    <>
      <style>{\`
${compositionCss}
\`}</style>
      <button
        type="button"
        className={buttonVariants({ variant: "secondary", size: "lg", className: "yads-composed-action" })}
      >
        Compose styles
      </button>
    </>`,
          '',
          'buttonVariants',
        )}
        preview={
          <>
            <style>{compositionCss}</style>
            <button
              type="button"
              className={buttonVariants({
                variant: 'secondary',
                size: 'lg',
                className: 'yads-composed-action',
              })}
            >
              Compose styles
            </button>
          </>
        }
      >
        buttonVariants returns the supported variant and size classes for your
        own element. Its className option adds recipe styles with the same
        deliberate specificity. It supplies styling only, not Button behavior:
        use a native button for actions, set its type, and provide an accessible
        name.
      </GalleryExample>
    </div>
  );
}
