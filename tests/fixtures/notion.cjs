// Test-only Node preload. Exercise the production Notion client with synthetic data.
const fetchOriginal = globalThis.fetch;
const names = {
  '/v1/databases/fixture-tokens/query': 'Colors',
  '/v1/databases/fixture-components/query': 'Button',
};
Object.assign(process.env, {
  NOTION_DB_DESIGN_TOKENS: 'fixture-tokens', NOTION_DB_COMPONENTS: 'fixture-components',
  NOTION_API_KEY: 'fixture-only',
});
globalThis.fetch = async function (input, init) {
  const url = new URL(input.url ?? input);
  if (url.hostname !== 'api.notion.com') return fetchOriginal(input, init);
  const name = names[url.pathname];
  if (!name || init?.method !== 'POST') throw new Error(`Unexpected fixture query: ${url.pathname}`);
  const slug = name.toLowerCase();
  return Response.json({ results: [{ id: slug, properties: {
    name: { title: [{ text: { content: name } }] }, status: { status: { name: 'published' } },
    slug: { formula: { string: slug } }, href: { formula: { string: `/${slug}` } },
  } }] });
};
