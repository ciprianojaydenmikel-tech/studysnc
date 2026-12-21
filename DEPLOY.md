# Putting Aralync online

## The one thing to understand first
`server.js` is a Node program with a SQLite database file. It is **not** a static site.
Whatever host you pick must (1) run Node 22.13+ and (2) keep the database file on a **persistent disk**.
Hosts with an ephemeral disk (many free tiers) wipe `studysync.db` on every restart or redeploy,
which deletes every account. Check this before you pick a host.

## Easiest: one host runs everything
`server.js` already serves `public/index.html` and the `/api`, so you do not need Netlify at all.

1. Push this folder to GitHub.
2. Create a web service on a Node or Docker host (Render, Railway, Fly.io, or a small VPS).
   The included `Dockerfile` works on all of them. Start command: `node server.js`.
3. Attach a persistent volume/disk and mount it at `/data` (the Dockerfile sets `DB_PATH=/data/studysync.db`).
   Without a Dockerfile, set `DB_PATH` yourself to a path on the persistent disk.
4. Set environment variables:

| Variable | Value | Why |
|---|---|---|
| `NODE_ENV` | `production` | Secure cookies; reset codes are never printed to logs |
| `TRUST_PROXY` | `1` | Host sits behind a proxy. Without it every student shares one IP and the login/sign-up rate limits lock people out together |
| `DB_PATH` | `/data/studysync.db` | Database on the persistent disk |
| `TZ_NAME` | `Asia/Manila` (default) | Campus time zone for "open now" and crowd status. Servers usually run in UTC |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | your mail account | **Required.** Sends email verification codes and password-reset codes (port 465, implicit TLS). Gmail needs an App Password |
| `ADMIN_EMAILS` | `you@example.com,other@example.com` | Who gets the Admin tab (reports, photo review, suspensions) |
| `PORT` | usually set by the host | |

5. Open `https://your-app/healthz`. It should say `ok`.

## If you really want Netlify for the page
Netlify cannot run `server.js`. Host the backend as above, then rename `netlify.toml.example` to `netlify.toml`
and put your backend URL in it. The `200` rewrite keeps one origin, which the `SameSite=Strict` login cookie needs.
Set `TRUST_PROXY=1` on the backend as well.

## Before real students use it
- **Tailwind CDN:** the page loads `cdn.tailwindcss.com`, which Tailwind says is for development only
  (slower first paint, needs internet to the CDN). For production, build the CSS once:
  `npm i -D tailwindcss@3 && npx tailwindcss -c tailwind.config.js -i in.css -o public/app.css --minify`,
  then replace the CDN `<script>` tags in `index.html` with `<link rel="stylesheet" href="/app.css">`.
  (`tailwind.config.js` needs `content: ["./public/index.html"]` and the `iit` colours from `index.html`.)
- **HTTPS** is required (the cookie is `Secure` in production). Every host above provides it.
- **Backups:** copy `studysync.db` off the server regularly (`sqlite3 studysync.db ".backup backup.db"`).
- **Reports and photos:** an admin (see `ADMIN_EMAILS`) reviews reports and new profile photos in the Admin tab.
  Someone needs to check it regularly; new photos stay hidden from other students until approved.
- **Moderation word lists** live at the top of `filter.js`. Review the Tagalog/Cebuano entries with students.
- **Scale:** the 3-second polling is fine for hundreds of students. For thousands, move to WebSockets/SSE.
