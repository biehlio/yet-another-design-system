import type { Decorator } from '@storybook/nextjs-vite';

export const ThemeDecorator: Decorator = (Story, context) => {
  const theme = context.globals.theme === 'dark' ? 'dark' : 'light';
  // Scope the class to each canvas so a fixed Dark story cannot recolor the
  // neighboring Light stories when autodocs renders several previews together.
  return <div className={`${theme} bg-background p-6 text-foreground`} data-story-theme={theme}
    style={{ colorScheme: theme, minHeight: context.viewMode === 'story' ? '100vh' : undefined }}>
    <div className="mx-auto max-w-4xl"><Story /></div>
  </div>;
};
