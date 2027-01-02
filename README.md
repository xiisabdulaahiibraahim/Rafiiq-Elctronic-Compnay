# RAFIIQ Marketing Agency website

Public website and admin dashboard. Everything shown on the site is managed in the dashboard at `/login`.

| Part | Built with |
|---|---|
| `client/` | React, Vite, Tailwind CSS, React Router |
| `server/` | Node.js, Express, Prisma, PostgreSQL |
| `tests/` | API tests and browser tests |
| `scripts/` | Local development database |

## Run it on your computer

You need Node.js 22.9 or newer.

```bash
npm install
npm run install:all
```

Copy `.env.example` to `.env` and fill it in. The first time only, start the database in its own window:

```bash
npm run db:local
```

This runs a real PostgreSQL from `node_modules` and keeps its data in `.data/`. If you already have PostgreSQL, or prefer `docker compose up -d`, use that instead and point `DATABASE_URL` at it.

and prepare it from a second window:

```bash
npm run db:migrate   # create or update the tables
npm run db:seed      # first admin and starting content
```

From then on, one command starts the database, the API and the website. Press Ctrl+C to stop them:

```bash
npm run dev
```

Open http://localhost:5173. Log in at http://localhost:5173/login with `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

`db:seed` is safe to run again. It never changes an existing password or brings back content you deleted.

## Environment variables

| Name | Needed | Meaning |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string. On Vercel the connected Supabase database supplies it |
| `JWT_SECRET`, `CSRF_SECRET` | yes | Two different random strings, at least 32 characters each |
| `CLIENT_URL` | in production, optional on Vercel | Public address, for example `https://example.com`. Also the only origin CORS allows |
| `NODE_ENV` | in production | `production`. Vercel sets this itself |
| `PORT` | no | Server port, 4100 by default. Most hosts set this themselves |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | for the first seed | First admin. Remove the password after the first deployment |
| `TRUST_PROXY` | no | Reverse proxies in front of the server. 1 in production by default |

The server refuses to start in production with missing, short or example secrets.

## Database commands

| Command | Use |
|---|---|
| `npm run db:migrate` | Apply the migrations. Run on every deployment |
| `npm run db:seed` | Create the first admin and content if there are none |
| `npm run db:migrate:dev --prefix server -- --name change_name` | Create a new migration after editing `server/prisma/schema.prisma` |

## Deploy on Vercel with Supabase

`vercel.json` holds the build settings, so nothing needs to be filled in under Build Settings.

1. In Vercel choose **Add New > Project** and import the GitHub repository. Leave the root directory as it is.
2. Under **Settings > Environment Variables**, add these for Production:

   | Name | Value |
   |---|---|
   | `JWT_SECRET` | A new random string, at least 32 characters |
   | `CSRF_SECRET` | A different random string, at least 32 characters |
   | `ADMIN_USERNAME` | Name of the first admin |
   | `ADMIN_PASSWORD` | At least 10 characters. Only needed for the first deployment |
   | `CLIENT_URL` | Only with your own domain, for example `https://example.com` |

   Do not copy your local `.env` to Vercel. Its `DATABASE_URL`, `NODE_ENV` and `CLIENT_URL` only work on your computer.
3. Under **Storage**, connect the Supabase database to this project. Vercel then adds the `POSTGRES_...` variables itself. To connect by hand instead, set `DATABASE_URL` to the **Transaction pooler** address (port 6543) from Supabase. The direct address often cannot be reached from Vercel.
4. Redeploy. A production build creates the tables, the first admin and the starting content. Preview builds never touch the database.
5. Open `/api/public/content` to check that the site reaches the database. Then log in, change the password under Account, and remove `ADMIN_PASSWORD` from Vercel.

The server runs in Frankfurt (`fra1` in `vercel.json`). Change this to the region nearest your Supabase database.

## Deploy on another host

In production one Node.js server delivers the website, the dashboard and the API. You need a host that runs Node.js (Render, Railway, a VPS) and a PostgreSQL database.

1. Set the environment variables above, with `NODE_ENV=production`.
2. Build command: `npm run install:all && npm run build`
3. Start command: `npm run db:migrate && npm run db:seed && npm start`
4. Health check address: `/api/health`
5. Use HTTPS. The login cookie is only sent over HTTPS in production.
6. Log in, change the password under Account, and remove `ADMIN_PASSWORD` from the host.

Uploaded images are converted to WebP and stored in PostgreSQL, so they survive redeployment without a separate disk or storage service. Back up the database and you have backed up everything.

## Tests

```bash
npm test             # both, at the same time
npm test api
npm test browser     # needs Microsoft Edge or Google Chrome, and about 2 GB of free memory
```

The tests start their own temporary database and server. They never touch your data.

## API

State-changing admin requests need the session cookie and the `X-CSRF-Token` header. The token comes from `login` or `me`. Errors look like `{ "error": "message", "code": "CODE" }`.

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password` | Session |
| `GET /api/public/content` | Everything the public site shows |
| `POST /api/contact` | Save a message |
| `GET /api/admin/overview` | Dashboard numbers |
| `GET`, `PUT /api/admin/sections/:key` | Read or save a section |
| `PATCH /api/admin/sections/:key/visibility`, `POST /api/admin/sections/:key/reset` | Show, hide or reset |
| `/api/admin/services`, `/projects`, `/team`, `/items/{process,values,industries,whyUs}` | `GET`, `POST`, `GET/PUT/DELETE /:id`, `POST /reorder` |
| `GET /api/admin/messages`, `PATCH`, `DELETE /api/admin/messages/:id` | Messages |
| `POST /api/admin/media` | Upload one image, field name `image` |

## What you still need to supply

- The original logo, About photo and project images. The current ones in `server/seed-assets/` were cut from screenshots and are small.
- A browser tab icon (Logo & Brand).
- Names, skills and photos for team members 3 and 4 (Team), which are labelled placeholders, and larger photos for the first two.
- Facebook and TikTok links (Contact). They stay hidden until added.
- A check of the texts in Values, Industries and Why Us before you show them.
- A domain, if you want your own address.
