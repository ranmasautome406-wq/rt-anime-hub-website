# RT Anime Hub Website — Phase 1 frontend

Mobile-first anime catalog website for RT Anime Hub. Static preview works without an API. It includes Home, Anime Library, search, genre/status filters, anime detail modal, episode link groups, and Telegram channel links.

## Files
- `index.html` — page structure
- `styles.css` — responsive dark anime-inspired design
- `app.js` — catalog rendering and API integration
- `config.js` — public API base URL setting

## Deploy on Vercel (free static site)
1. Upload these four files plus this README into a new GitHub repository or a new folder in your existing repo.
2. In Vercel, import that repository.
3. Framework Preset: **Other**. Build Command: leave empty. Output Directory: `.`
4. Deploy.

## API contract expected by this frontend
Set `window.RT_CONFIG.API_BASE` in `config.js` to your public backend URL. The frontend requests `GET /api/anime` and accepts either an array or `{ "items": [...] }`.

Anime object fields: `id`, `title`, `poster_url` (or `image_url`), `synopsis` (or `description`), `genres` (array), `status`, `official_url`, `telegram_post_url`, `episodes` (array).
Episode fields: `number`, `official_url`, `own_video_url`, `telegram_post_url`.

## Important
- The static preview has no shared database yet. Catalog data will appear after the API/database is connected.
- Do not put Telegram bot tokens, webhook secrets, database service-role keys, or other private credentials in `config.js` or frontend code.
- `own_video_url` is only for videos you created or are authorized to distribute. For third-party anime episodes, use official streaming links.
- Free hosting may sleep or change limits; do not promise uninterrupted streaming or 24/7 availability.
Deployment trigger update
