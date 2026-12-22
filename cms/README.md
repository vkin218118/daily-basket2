# Daily Basket CMS (Strapi 5)

Lets editors change **recipes**, **help-centre FAQs** and **home-page banners** without touching code. Products, categories and orders stay in the main backend and MongoDB.

## Run it
Needs Node.js 20 to 24.

```bash
cd cms
cp .env.example .env     # then replace every changeMe value with a random secret
npm install
npm run develop          # admin panel: http://localhost:1337/admin
```

The first time you open the admin panel it asks you to create an admin account. On the first start, an empty CMS is filled with the sample recipes, FAQs and banners (set `SEED_CONTENT=false` to stop that).

Then tell the website where the CMS is. In `frontend/.env`:

```
VITE_CMS_URL=http://localhost:1337
```

Restart the frontend after changing it. If `VITE_CMS_URL` is empty, or the CMS is down, the website shows its built-in content and keeps working.

## Content types
| Type | Fields | Shown on |
|---|---|---|
| Recipe | title, slug, subtitle, time, serves, icon, tone, tags (comma separated), ingredients (one per line), steps (one per line), order | Home, `/recipes` |
| FAQ | category, question, answer, order | `/help` |
| Hero slide | kicker, title, body, cta, href, aside, order | Home banner |

- An entry appears on the site only after you click **Publish**.
- Lists are sorted by `order` (lowest first).
- If a list has at least one published entry, it replaces the built-in content for that list.
- A hero slide `href` must start with `/` (a page on this site). Other links are ignored.

## Security
- The public can only **read** these three types. Writing needs an admin login.
- CORS allows only the sites listed in `CLIENT_URL`.
- Never commit `.env`. Use a persistent database (Postgres via `DATABASE_CLIENT=postgres`) and persistent storage for `public/uploads` when you deploy.

## Deploy
Build and start with `npm run build && npm run start` on a Node host, set `NODE_ENV=production`, the secrets from `.env.example`, and `CLIENT_URL` to your website address. Then set `VITE_CMS_URL` to the CMS address and rebuild the frontend.
