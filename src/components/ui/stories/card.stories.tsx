import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

const meta = {
  title: 'Components/Card',
  tags: ['autodocs'],
  component: Card,
  subcomponents: { CardHeader, CardTitle, CardDescription, CardContent, CardFooter },
  parameters: {
    controls: { disable: true },
    docs: { description: { component: 'A bordered surface with optional header, title, description, content and footer. These stories show composition, not invented hover, selected or disabled states. Light/dark styling is included in the registry install.' } },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Composed: Story = {
  render: () => <Card className="w-full max-w-md">
    <CardHeader>
      <CardTitle>Type specimen</CardTitle>
      <CardDescription>JetBrains Mono</CardDescription>
    </CardHeader>
    <CardContent>Aa Bb Cc</CardContent>
    <CardFooter>Weight 500</CardFooter>
  </Card>,
};

export const HeaderAndContent: Story = {
  render: () => <Card className="w-full max-w-md">
    <CardHeader><CardTitle>Component notes</CardTitle><CardDescription>Optional parts</CardDescription></CardHeader>
    <CardContent>Leave out the footer when the content stands on its own.</CardContent>
  </Card>,
};

export const ContentOnly: Story = {
  render: () => <Card className="w-full max-w-md"><CardContent style={{ paddingTop: '1.5rem' }}>A surface does not need a heading or footer.</CardContent></Card>,
};

export const Dark: Story = { ...Composed, globals: { theme: 'dark' } };
