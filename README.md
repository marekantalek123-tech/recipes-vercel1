# Second Helping

A shared recipe box. Search and filter by meal, prep time, cuisine and tag, open a recipe to cook from it, and add new ones in seconds.

## What it does

- **Browse** (`/`): search by name, ingredient or tag, and filter by meal, time, cuisine and tags. Filters live in the URL, so a filtered view can be bookmarked or shared.
- **Cook** (`/recipes/:id`): ingredients with checkboxes that stay ticked in that browser, numbered steps, servings, and a video link. Links to a specific YouTube or TikTok video play in the page.
- **Add and edit** (`/new`, `/recipes/:id/edit`): only a name and ingredients are required. Ingredients and steps are pasted one per line.

## Built with

- TanStack Start (React 19, TypeScript, Vite)
- Tailwind CSS 4 with shadcn/ui components
- Netlify Database (Postgres) through Drizzle ORM
- Netlify Image CDN for the photos

## Run it locally

Needs Node 24, pnpm and the Netlify CLI.

```bash
pnpm install
netlify dev
```

The local database starts empty. With `netlify dev` running, create the table and the nine starter recipes from a second terminal:

```bash
netlify db migrations apply
```

If `NETLIFY_DB_URL` is set in your shell, unset it first so the command targets the local database.

Other commands: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm format`.
