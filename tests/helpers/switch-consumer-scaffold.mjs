import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function writeSwitchConsumerScaffold(consumer) {
  await writeFile(
    join(consumer, 'src/main.tsx'),
    `import { createRoot } from 'react-dom/client';
import Examples from './examples';
createRoot(document.getElementById('root')!).render(<Examples />);
`,
  );
  // A server component must be able to import the actual copied client module.
  await mkdir(join(consumer, 'app'));
  await writeFile(
    join(consumer, 'app/layout.tsx'),
    `import type { ReactNode } from 'react';
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
`,
  );
  await writeFile(
    join(consumer, 'app/page.tsx'),
    `import Examples from '../src/examples';
export default function Page() { return <Examples />; }
`,
  );
  await writeFile(
    join(consumer, 'next.config.mjs'),
    'export default { output: "export" };\n',
  );
}
