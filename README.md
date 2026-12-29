# TagAll

One library for everything I watch, read and play: films, series, books, manga,
comics, visual novels, video games and board games. It pulls metadata and cover
art from external catalogues and recommends similar titles using text
embeddings.

**[Live demo](https://tagall.inanitionnn.space/)** is a read-only view of my own
library. The source is open, but the app is built for a single user: Google
sign-in is limited to an email allowlist.

## Features

- Search external catalogues and add a title with its metadata and cover.
- Track status (not started, in progress, waiting, completed, abandoned), rate
  from 1 to 10, write comments and add your own tags.
- Filter, sort and group the collection; view statistics by status and rating.
- Drag and drop titles in a tier list, or pick random ones.
- See similar titles on every item page, and search your library by free text.
- Public read-only page with the collection, tier list and random picks.
- System health page with configuration and connectivity checks.

## Architecture

A single Next.js application (App Router). The client talks to the server
through tRPC, and the server code is split into feature modules under
`src/server/api/modules`.

```mermaid
flowchart LR
  UI[React UI] -->|tRPC| API[Next.js server modules]
  API --> DB[(PostgreSQL + pgvector)]
  API --> Cache[(Redis, optional)]
  API --> Providers[Media catalogues and artwork APIs]
  API --> OpenAI[OpenAI embeddings]
  API --> CDN[Cloudinary]
```

- **Provider adapters.** Each catalogue implements a common interface and is
  reached through a registry. A provider without credentials is disabled instead
  of breaking the search. Requests are rate limited per provider, and results
  are deduplicated and ranked.
- **Covers.** Remote images are validated, downloaded and stored in Cloudinary
  rather than hotlinked. If no usable cover exists, a gradient poster can be
  generated (on by default).

### Recommendations

1. When a title is added, its title, description, year, collection and other
   metadata fields are sent to OpenAI `text-embedding-3-small`. This runs in the
   background, so adding does not wait for it.
2. The 1536-dimensional vector is stored next to the item in PostgreSQL
   (`pgvector`) and indexed with HNSW.
3. "Similar titles" is a nearest-neighbour query by L2 distance. Free-text search
   embeds the query and uses the same index.

## Stack

TypeScript, Next.js 14, React 18, tRPC 11, Prisma 5, PostgreSQL with pgvector,
Redis, NextAuth (Google), OpenAI API, Cloudinary, Tailwind CSS, Radix UI,
TanStack Query, dnd-kit, Recharts, Vitest, Docker.

## Running locally

Requirements: Node.js 20, pnpm 8, PostgreSQL with the `pgvector` extension,
a Google OAuth client, an OpenAI API key and a Cloudinary account. Redis is
optional.

```bash
docker run -d --name tagall-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tagall -p 5432:5432 pgvector/pgvector:pg17
```

```bash
cp .env.example .env   # fill in; DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tagall
pnpm install
pnpm db:migrate
pnpm exec prisma db seed
pnpm dev
```

The Google OAuth redirect URI for local development is
`http://localhost:3000/api/auth/callback/google`. Run `pnpm test` and
`pnpm lint` to check changes.

## Data sources

| Source | Used for | Credentials |
| --- | --- | --- |
| [TMDB](https://www.themoviedb.org/) | films, series | access token or API key |
| [AniList](https://anilist.co/) | manga | none |
| [Open Library](https://openlibrary.org/) | books, comics | none (contact email recommended) |
| [Hardcover](https://hardcover.app/) | book and comic enrichment | token |
| [VNDB](https://vndb.org/) | visual novels | none |
| [IGDB](https://www.igdb.com/) | video games | Twitch client ID and secret |
| [RAWG](https://rawg.io/) | video games | API key |
| [BoardGameGeek](https://boardgamegeek.com/) | board games | approved application token |
| [Fanart.tv](https://fanart.tv/) | artwork for films and series | API key |
| [MangaDex](https://mangadex.org/) | manga covers | none |
| [SteamGridDB](https://www.steamgriddb.com/) | game artwork | API key |

The app credits the enabled sources, with links and required notices, in the page footer.

## License

[MIT](LICENSE)
