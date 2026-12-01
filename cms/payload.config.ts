import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { buildConfig } from 'payload';
import { isCatalogSlug } from './catalog-slug';
import { resolve } from 'node:path';

if (!process.env.PAYLOAD_SECRET) throw new Error('Set PAYLOAD_SECRET in cms/.env.local');

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET,
  db: sqliteAdapter({ client: { url: process.env.CATALOG_DATABASE_URL || 'file:./catalog.db' } }),
  admin: { user: 'users', importMap: { importMapFile: resolve('app/admin/importMap.js') } },
  graphQL: { disable: true },
  collections: [
    { slug: 'users', auth: true, fields: [] },
    {
      slug: 'catalog', admin: { useAsTitle: 'name' },
      access: { read: ({ req }) => Boolean(req.user) },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true,
          validate: (value: string | null | undefined) => isCatalogSlug(value) || 'Use a lowercase URL slug other than 404 or index.' },
        { name: 'group', type: 'select', required: true, options: ['Design Tokens', 'Components'] },
        { name: 'position', type: 'number', defaultValue: 0, required: true },
        { name: 'published', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
});
