This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Use Node 24 LTS and pnpm 10.30.3. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. The live sidebar requires a read-only Notion integration with `NOTION_API_KEY`, `NOTION_DB_DESIGN_TOKENS` and `NOTION_DB_COMPONENTS`. For local verification without account access, use the fixture below.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Verify the demo and Storybook

Run these checks from the repo root in a disposable checkout. The fixture provides synthetic Notion rows only to the process that loads it. **Do not deploy the fixture build**; builds still need network access for the JetBrains Mono font.

```sh
pnpm lint && pnpm typecheck
NODE_OPTIONS='--require=./tests/fixtures/notion.cjs' pnpm build
pnpm build-storybook
```

Serve the built app and stories in separate terminals:

```sh
NODE_OPTIONS='--require=./tests/fixtures/notion.cjs' pnpm start
# In another terminal:
python3 -m http.server 6006 --bind 127.0.0.1 --directory storybook-static
```

With Google Chrome installed, run `pnpm test:smoke http://localhost:3000 http://localhost:6006`. This exercises the notification demo, switch, light/dark menu, and primary Button story. These checks passed at Next 14.2.13, 15.5.29, and 16.4.6. The first checkpoint used Storybook 8; the latter two use Storybook 11's Next/Vite adapter. The pinned shadcn CLI is available via `pnpm exec shadcn`; updating it does not replace the project's copied components or Tailwind 3 theme.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
