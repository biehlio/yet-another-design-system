import { getPayload } from 'payload';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import config from '../payload.config';
import { isCatalogSlug } from '../catalog-slug';

const snapshot = process.env.CATALOG_SNAPSHOT ? pathToFileURL(process.env.CATALOG_SNAPSHOT) : new URL('../../src/lib/catalog.json', import.meta.url);
const payload = await getPayload({ config });
try {
  switch (process.argv[2]) {
    case 'seed': {
      const entries = JSON.parse(await readFile(snapshot, 'utf8'));
      for (const [position, entry] of entries.entries()) {
        const existing = await payload.find({ collection: 'catalog', where: { slug: { equals: entry.slug } }, limit: 1 });
        if (!existing.totalDocs) await payload.create({ collection: 'catalog', data: { ...entry, position, published: true } });
      }
      break;
    }
    case 'export': {
      const { docs } = await payload.find({ collection: 'catalog', where: { published: { equals: true } }, sort: ['position', 'slug'], pagination: false, depth: 0 });
      // Existing rows may predate the current CMS validation rules.
      const invalid = docs.find(doc => !isCatalogSlug(doc.slug));
      if (invalid) throw new Error(`Change the invalid published slug "${invalid.slug}" before exporting.`);
      const rows = docs.map(({ group, name, slug }) => ({ group, name, slug }));
      const temp = new URL(`catalog.${process.pid}.tmp`, snapshot);
      await writeFile(temp, JSON.stringify(rows, null, 2) + '\n');
      await rename(temp, snapshot);
      console.log(`Exported ${rows.length} entries. Review the Git diff before publishing.`);
      break;
    }
    default: throw new Error('Expected seed or export');
  }
} finally {
  await payload.destroy();
}
// Payload can keep background handles alive after its database adapter closes.
process.exit(0);
