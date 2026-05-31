# Deploying Junjulaa to `creativenetwork.studio/junjulaa` on SiteGround

This app is a **Next.js 16 server app** (it needs a running Node.js process — it
is **not** static files). It will run at the `/junjulaa` sub-path of your site
while your existing static "Reels" site keeps serving the root.

---

## 0. Prerequisites (check these first)

1. **Node.js support.** SiteGround Node.js lives in **Site Tools → Devs →
   Node.js**. It is available on **GrowBig, GoGeek, and Cloud** plans — **not on
   StartUp**. If you don't see "Node.js", this app cannot run on your current
   plan; upgrade, or host it elsewhere (Vercel/Railway/Render) and point a
   sub-domain at it.
2. **A PostgreSQL database.** SiteGround only offers MySQL, but this app uses
   Postgres. Create a free database at **[Neon](https://neon.tech)** and copy its
   connection string. (No code changes needed — it's just a URL.)
3. **SSH access** (GrowBig+), so you can run build/migration commands. You can do
   most of it through Site Tools buttons too.

---

## 1. Get the code onto the server

In **Site Tools → Devs → Git**, create a repository pointed at your GitHub repo
`teamdhen-design/reels-new`, branch `claude/wizardly-goodall-2XwHI`, and pull it.
The app lives in the **`junjulaa/`** subfolder of the repo.

(Or download the `junjulaa/` folder and upload it via File Manager / SFTP.)

---

## 2. Create the Node.js application

In **Site Tools → Devs → Node.js → Create Application**:

| Field | Value |
|---|---|
| **Node.js version** | 20 or 22 (latest available) |
| **Application root** | path to the `junjulaa` folder (e.g. `www/creativenetwork.studio/public_html/junjulaa`) |
| **Application URL** | `creativenetwork.studio/junjulaa` |
| **Application startup file** | `server.js` |

This mounts the Node app at `/junjulaa` while Apache keeps serving your static
site at the root.

---

## 3. Set environment variables

In the Node.js app's **environment variables** section (or a `.env` file in the
app root), set — see `.env.example` for details:

```
DATABASE_URL=postgres://...your Neon string...?sslmode=require
AUTH_SECRET=<run: openssl rand -base64 32>
AUTH_URL=https://creativenetwork.studio/junjulaa/api/auth
NEXT_PUBLIC_BASE_PATH=/junjulaa
UPLOAD_DIR=/home/customer/uploads-junjulaa   # any writable folder OUTSIDE the app
```

> ⚠️ **`NEXT_PUBLIC_BASE_PATH` is baked in at build time.** It must be set
> **before** you run `npm run build` (step 4), not just at runtime.

---

## 4. Install, set up the database, and build

Over SSH, from the `junjulaa/` folder (or use the Site Tools "Run NPM Install"
button for the first step):

```bash
npm install

# Create the database tables, then seed starter data + login accounts:
npm run db:push
npm run db:seed

# Build for production (NEXT_PUBLIC_BASE_PATH must be exported here):
npm run build
```

> 💡 **If `npm run build` runs out of memory** on shared hosting, build it on
> your own computer (with the same env vars) and upload the generated `.next`
> folder along with `node_modules`. Then skip the build on the server.

---

## 5. Restart and test

Click **Restart** on the Node.js app in Site Tools, then visit:

**https://creativenetwork.studio/junjulaa**

You should be redirected to the login page. Seeded accounts (created by
`db:seed`):

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | Producer (full access) |
| `director` | `admin123` | Director |
| `crew` | `admin123` | Crew (limited) |

**Change these passwords immediately** (there's a "Password" page in the app),
or edit `src/db/seed.ts` before seeding.

---

## 6. Link it from your Reels site (optional)

Add a link in your static `reels html` pages, e.g.:

```html
<a href="/junjulaa">Production Dashboard</a>
```

---

## Troubleshooting

- **Login loops / "host not trusted":** make sure `AUTH_URL` and
  `NEXT_PUBLIC_BASE_PATH` are set and you **rebuilt** after setting them.
- **CSS/JS 404s or links go to the wrong place:** the build didn't pick up
  `NEXT_PUBLIC_BASE_PATH=/junjulaa`. Re-export it and `npm run build` again.
- **Uploaded images don't show:** confirm `UPLOAD_DIR` is writable and the same
  value was set at both upload time and serve time.
- **Build keeps crashing on the server:** use the "build locally, upload `.next`"
  approach from step 4.

---

## Easier alternative: a sub-domain

A sub-path (`/junjulaa`) is the trickiest way to run a Node app behind Apache.
If you hit walls, running it on a **dedicated sub-domain** is far more reliable:

1. Create sub-domain `junjulaa.creativenetwork.studio` in SiteGround.
2. Set the Node app's **Application URL** to that sub-domain.
3. Set `NEXT_PUBLIC_BASE_PATH=` (empty) and
   `AUTH_URL=https://junjulaa.creativenetwork.studio/api/auth`, then rebuild.

Everything else stays the same. The code already supports both modes via the
single `NEXT_PUBLIC_BASE_PATH` variable.
