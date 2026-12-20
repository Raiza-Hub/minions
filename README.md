# Teacher Upload

Next.js App Router, Convex, shadcn/ui, Tailwind CSS 4, Geist, and pnpm.

The page is intentionally empty. Global styles provide the Geist font, typography scale, and charcoal background inspired by [Frankfurter](https://frankfurter.dev/).

## Development

Use Node.js 22 or newer and pnpm 10.

```bash
pnpm install
pnpm dev
```

The `dev` script starts Next.js and the Convex development process. If your cloud deployment is not configured yet, run `pnpm exec convex dev` and follow the Convex cloud setup prompts. The CLI writes the deployment URL to `.env.local`.

Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start Next.js and Convex |
| `pnpm dev:web` | Start Next.js only |
| `pnpm dev:convex` | Start the Convex development process |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Check TypeScript |
| `pnpm build` | Build Next.js |
| `pnpm start` | Serve the production build |

## Structure

- `src/app/` contains the App Router layout, empty home page, and global styles.
- `src/components/ui/` contains shadcn/ui components.
- `src/components/convex-client-provider.tsx` connects React to the configured Convex deployment.
- `convex/` contains Convex generated types and is ready for backend functions.
- `components.json` configures the shadcn CLI.

Add components with `pnpm dlx shadcn@latest add <component>`.
