# Vyas Family Memorial (Cloudflare Pages + Access + D1)

This repo is a simple static site:

- Public: Home + cover pages (`/`, `/memorial/*`)
- Private (requires approved-email Access): everything under `/p/*` and `/api/*`
- Guestbook comments: Pages Functions + D1 database
- Admins can delete comments (no moderation)

## 0) Replace placeholders

- Replace:
  - `assets/images/arun.jpg`
  - `assets/images/tara.jpg`
- Paste speeches into:
  - `p/memorial/arun-vyas/speech.html`
  - `p/memorial/tara-vyas/speech.html`

## 1) Create the Cloudflare Pages project

1. Push this repo to GitHub.
2. In Cloudflare Dashboard → **Workers & Pages** → **Pages** → **Create a project**.
3. Connect the GitHub repo and deploy.

## 2) Create + bind the D1 database

Install Wrangler (or use npx):

```bash
npm i -g wrangler
wrangler login
```

Create a D1 DB:

```bash
wrangler d1 create vyasfamily_comments
```

Copy the returned `database_id` into `wrangler.toml`.

Apply schema:

```bash
wrangler d1 execute vyasfamily_comments --file=./db/schema.sql
```

Bind D1 to Pages:

- Cloudflare Dashboard → Pages project → **Settings** → **Functions** → **D1 database bindings**
- Variable name: `DB`
- Select DB: `vyasfamily_comments`
- Redeploy

## 3) Set up approved-email access (private paths)

In Cloudflare Zero Trust → **Access** → **Applications**:

Create two *Self-hosted* applications:

1) `www.vyasfamily.com` path `/p/*`
2) `www.vyasfamily.com` path `/api/*`

For each application, add an **Allow** policy using email addresses you approve.

Admins are controlled separately (see `wrangler.toml` → `ADMIN_EMAILS`).

## 4) Add the custom domain

In Pages project → **Custom domains**:

- Add `vyasfamily.com`
- Add `www.vyasfamily.com`

If your apex domain is used (`vyasfamily.com`), the domain must be on the same Cloudflare account/zone as the Pages project.

## 5) Local dev

```bash
wrangler pages dev . --d1=DB
```

Then open the local URL shown.

> Note: Access headers will not exist locally. You can still test list/create by temporarily allowing a dev header or by deploying to Pages.
