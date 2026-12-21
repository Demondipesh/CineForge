# CineForge

A cinematic, responsive movie and TV discovery app built with Next.js App Router, TypeScript, Tailwind CSS, and Lucide icons. CineForge uses TMDB for movie and TV metadata, search, credits, and artwork. Playback is available only for sources explicitly registered by an administrator as authorized.

## Requirements

- Node.js 20.9 or later
- npm

## Run locally

```bash
npm install
```

Copy `.env.example` to `.env.local` and configure the TMDB API read access token, database, and a strong administrator token:

```env
TMDB_ACCESS_TOKEN=your_tmdb_api_read_access_token
DATABASE_URL="file:./dev.db"
CINEFORGE_ADMIN_TOKEN=a-long-random-secret
```

The TMDB and admin tokens are used only by server-side code. Do not prefix them with `NEXT_PUBLIC_`. Initialize the local SQLite database before running the app:

```bash
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite URL above creates `prisma/dev.db`.

## Production build

```bash
npm run build
npm start
```

## Features

- Dynamic homepage sections for trending, popular, top-rated, now-playing, upcoming movies, and popular/trending TV
- Movie and TV catalogues with real genre filtering for movies
- Debounced movie, TV show, and people search with loading, empty, and error states
- Movie and TV details with cast, director when available, similar titles, recommendations, and official YouTube trailers
- Server-side TMDB v3 requests using Bearer authentication, with response revalidation
- Movie playback pages with HTML5, HLS.js/native HLS, restricted provider embeds, source selection, captions, and playback error states
- Administrator-only source registration backed by SQLite, with a server-side provider-domain allowlist and recorded authorization references
- Responsive reusable hero, content rails, title cards, genre tiles, and navigation

## Authorized playback configuration

No movie sources are preloaded. A source must be added by an administrator at `/admin/video-sources`, and only sources marked authorized and enabled are exposed on movie pages. The supplied license/authorization reference is an administrator attestation; CineForge does not independently verify rights. Do not add sources unless your organization has distribution and embedding rights.

YouTube is the only provider configured by default. YouTube embeds are normalized to the privacy-enhanced embed origin. To configure another provider, set `CINEFORGE_VIDEO_PROVIDERS` on the server to a JSON array, for example:

```env
CINEFORGE_VIDEO_PROVIDERS='[{"name":"Your licensed provider","allowedDomains":["player.your-provider.example","media.your-provider.example"],"supportedTypes":["iframe","html5","hls"]}]'
```

Use exact HTTPS hostnames owned/approved by the provider; wildcard domains are not accepted. The configured host and supported playback types are checked on every source write and again before a source is served. HTML5 video paths must end in `.mp4`, `.webm`, or `.ogv`; HLS paths must end in `.m3u8`; external captions must be WebVTT (`.vtt`) hosted on an allowed provider domain. Do not enter credentials, signed access tokens, or private secrets in URLs. Sources are served directly from their configured provider; CineForge does not proxy or bypass provider embedding restrictions.

The database contains provider and video-source records keyed to TMDB movie IDs. Deployments should use a persistent database volume or migrate the Prisma datasource to the deployment's managed database before production; the example SQLite database is intended for local development.

Full-length playback has not been demonstrated by this repository: no authorized sample source or provider licensing configuration was supplied. The player implementation and source validation are present, but playback, HLS, and provider iframe behavior must be tested with a source your organization is authorized to use before claiming streaming availability.

## Data source

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie and TV imagery is loaded from TMDB's image CDN.
