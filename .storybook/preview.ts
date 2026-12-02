import type { Preview } from '@storybook/nextjs-vite';
import '@fontsource-variable/jetbrains-mono';
import '../src/app/globals.css';
import { ThemeDecorator } from './theme-decorator';

const preview: Preview = {
  decorators: [ThemeDecorator],
  initialGlobals: { theme: 'light' },
  globalTypes: {
    theme: {
      description: 'Component color mode',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        dynamicTitle: true,
        items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }],
      },
    },
  },
  parameters: {
    layout: 'fullscreen',
    options: { storySort: { order: ['Components', ['Button', 'Card', 'Switch'], 'Examples'] } },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
};

export default preview;
