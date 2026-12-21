# MSU-IIT Aralync

Full-stack student project: HTML/Tailwind front end, Node.js backend, SQLite database. No npm install needed.

## Requirements
Node.js 22.13 or newer (uses the built-in node:sqlite). Check with: node -v

## Run
    cd <your project folder>
    node server.js
Open http://localhost:3000 (PORT=4000 node server.js for another port).

## Accounts
Students register with an email, School ID and password, then **verify their email** with a 6-digit code
(valid 30 minutes, 5 attempts) before they can log in. Accounts that existed before verification was added
are asked for a code the next time they log in. An unverified sign-up from the last 24 hours can simply be
redone (typo in the email, lost code). Codes are sent with the same SMTP settings as password resets; without
SMTP they are printed in the server terminal (development only). In production, SMTP is required or nobody can verify.

## Password reset emails
"Forgot password?" emails a 6-digit code (valid 15 minutes, 5 attempts). Configure an SMTP account
(implicit TLS, port 465) with environment variables before starting the server.
Gmail example (use an App Password, not your normal password):

    SMTP_HOST=smtp.gmail.com SMTP_USER=yourname@gmail.com SMTP_PASS=your-app-password node server.js

Windows (cmd):
    set SMTP_HOST=smtp.gmail.com
    set SMTP_USER=yourname@gmail.com
    set SMTP_PASS=your-app-password
    node server.js

Optional: SMTP_PORT (default 465), SMTP_FROM (default SMTP_USER).
Without SMTP settings the code is printed in the server terminal instead (development only).

## Campus spots
The spots list is seeded once with real MSU-IIT study spots (libraries, The Lounge, collaboration rooms, the CCS lounge and the
college libraries), including floor, opening hours and an official-source link. Values still marked "placeholder" in the details
(seat counts, Wi-Fi ratings, some outlets and the CCS lounge hours) are estimates until someone confirms them. On a database that
already had the old sample spots, they are replaced the first time this version starts; spots students added are kept, and spots an
admin deletes are not re-added. "Open now" follows the weekday (libraries are closed on Sundays, shorter on Saturdays).

## Admin
Set `ADMIN_EMAILS` (comma separated) to the email(s) of the admins, e.g. `ADMIN_EMAILS=you@example.com node server.js`.
Those accounts (once verified) get an **Admin** tab with:
- **Reports**: open/resolved reports, with the last 10 messages saved at the moment of the report, plus Suspend / Mark resolved.
- **Photos**: every new profile photo waits here. Others only see it after you approve it. Rejected photos are deleted.
- **Users**: search by name, School ID or email; suspend or unsuspend. A suspended student is logged out, cannot log in,
  and disappears from Discover and chats.
- **Overview**: counts. To remove an admin, take the email out of `ADMIN_EMAILS` and restart.

## Blocking
Any student can block another (chat header, profile, group member list). Blocking deletes the chat between them, hides both
profiles from each other, stops connect requests, and hides the blocked person's messages in groups. Blocked students are
listed, with Unblock, in Profile > Edit profile.

## Notifications
Browser notifications (with a one-time "Turn on notifications" bar) appear when the tab is in the background and a message,
request or group invite arrives. This needs HTTPS in production (localhost is fine). It works while the browser is open; a
closed browser needs real Web Push (VAPID keys), which is not included.

## New in this version
- Email verification, admin page, user blocking, profile photo review (see above).
- Chats: "Seen" under your latest message (groups say who has seen it), delete your own messages for everyone (a group owner can
  delete any message), and a "... is typing" line.
- **Open groups**: tick "Open group" when creating one, or browse them with the "Open groups" button in Chats. Up to 15 people,
  anyone can join; a removed member cannot rejoin. Invite-only groups are unchanged (5 people).
- Only a group owner can rename a group (Members > name box). The owner can also switch a group between open and invite-only.

## Earlier changes
- Home header reads "Welcome, (name)!".
- **Message filter** (`filter.js`): in chats, profanity is hidden with asterisks, while sexual, flirty/dating
  and contact-sharing messages (emails, phone numbers, links, @handles, "add me on fb") are blocked.
  It also checks display names, bios, interests, group names, spot names and tips. Five blocked messages in
  10 minutes pauses that student's chat for 10 minutes. Works in English, Tagalog and Cebuano.
  Edit the word lists at the top of `filter.js`.
- **Group chats** (Chats > + New group): up to 5 people including the creator. Only the creator's matched buddies
  can be invited, and each person must accept. The owner can add/remove people while there is room (pending
  invites count toward the 5). Anyone can leave or report a member. If the owner leaves, ownership passes on;
  a group with fewer than 2 people is deleted. Groups have their own focus timer and unread badges.

## Environment variables
`PORT`, `DB_PATH` (database file), `NODE_ENV=production`, `TRUST_PROXY=1` (behind a proxy), `TZ_NAME` (default Asia/Manila),
`SMTP_HOST/SMTP_USER/SMTP_PASS/SMTP_PORT/SMTP_FROM`, `ADMIN_EMAILS`. See DEPLOY.md.

## Reset
- In the app: Profile > Edit profile > Reset my demo data (your matches, chats and tips).
- Whole database (all users): stop the server, then run: node server.js --reset

## Hosting note
See DEPLOY.md for a full guide.
The backend (server.js) must run on a Node host. A static host such as Netlify can only serve public/index.html;
the /api requests must be forwarded to wherever server.js runs (for example with a Netlify redirect rule
that proxies /api/* to your backend URL), and SMTP_* variables are set on the backend host.

## Files
- server.js: REST API, auth, password reset, matching, chat, group chats, spots, SQLite schema
- filter.js: message / profile content filter (word lists)
- DEPLOY.md, Dockerfile, package.json, netlify.toml.example: hosting
- public/index.html: single-page front end
- public/sw.js: service worker used for notifications
- studysync.db: created on first run
