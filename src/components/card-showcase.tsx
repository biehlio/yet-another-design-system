import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ShowcaseInstall } from './showcase-install';

const snippet = `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/yads-card";

export default function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Type specimen</CardTitle>
        <CardDescription>JetBrains Mono</CardDescription>
      </CardHeader>
      <CardContent>Aa Bb Cc</CardContent>
      <CardFooter>Weight 500</CardFooter>
    </Card>
  );
}`;

export function CardShowcase() {
  return <section id="card" aria-labelledby="card-title" className="mx-auto max-w-3xl space-y-6">
    <h1 id="card-title" className="text-5xl font-bold tracking-tight">Card</h1>
    <p>Group a heading, description, content and footer inside one bordered surface. Leave out the parts you don’t need.</p>
    <h2 className="sr-only">Card preview</h2>
    <Card data-card-preview>
      <CardHeader><CardTitle>Type specimen</CardTitle><CardDescription>JetBrains Mono</CardDescription></CardHeader>
      <CardContent>Aa Bb Cc</CardContent>
      <CardFooter>Weight 500</CardFooter>
    </Card>
    <ShowcaseInstall item="card" snippet={snippet} />
  </section>;
}
