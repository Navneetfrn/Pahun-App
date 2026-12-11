# Pahun admin panel

A browser tool for the Pahun team, at **https://admin.pahun.in** (also `https://<api>/admin`). No coding needed.

- **Craft catalogue**: add or edit any GI craft: name, state, region, category, GI number,
  photos, summary, story, how it's made, materials and sources. A live phone preview shows the
  craft page as patrons will see it. **Publish to app** puts it in Explore within minutes,
  with no app update.
- **Review queue**: everything artisans upload from the app's Upload tab lands here first. The
  team sees the artisan's original next to an editable copy, tidies the title, story, price and
  photos, then **Publish**, **Ask for a change** (the artisan gets a push with the note) or
  **Don't publish**. Followers are told only once the piece is live.
- **AI helpers**
  - *Research and draft* (Claude Opus 5.5 with web search): type a craft's name and it reads the
    GI Registry and trusted sources, writes the entry in our own words, lists the sources it
    used and suggests the GI application number.
  - *Clean up with AI* (review queue): translates an upload from any of the 16 artisan
    languages, fixes spelling and capitals, keeps the artisan's voice, removes phone numbers and
    links, and lists problems to check (missing size, odd price, photo that doesn't match).
  - *Photo clean-up* (runs in the browser, no key): remove background (AI cut-out model),
    brighten and balance, place on the Pahun background with a soft shadow, crop, rotate.

**Guard rails.** A GI number only shows in the app after a person ticks "I opened application N
on the GI Registry and it matches". AI text is always shown as a suggestion with its sources;
someone has to press Use and then Publish. Artisans' originals are kept unchanged.

## Try it without a server

Open `admin/index.html` from any web host (or the preview link): it runs in **demo mode** with
the real 47-craft catalogue and four sample artisan uploads, kept in that browser only. AI
research works for "Kinnauri shawl" and the sample uploads.

## How it fits together

| Piece | Where |
|---|---|
| Admin page (HTML, CSS, JS, no build step) | `admin/` (served by the API at `/admin`) |
| Admin API, review queue, artisan uploads | `server/src/admin.ts` (`/admin/api/*`, `POST /artisan/submissions`) |
| Catalogue storage and publishing | `server/src/catalogue.ts` |
| AI (Anthropic SDK) | `server/src/ai.ts` |
| App reads the live list | `src/services/content.ts` (`refreshCatalogue`, called in `src/app/_layout.tsx`) |
| App sends uploads for review | `src/app/(artisan)/upload.tsx` |

Publishing writes `crafts/index.json` and `crafts/details/<id>.json` into `CONTENT_DIR`, the
same files the app already reads, and the API serves them at `/content`. Drafts and artisan
uploads stay in `DATA_DIR`, which is never served. On first start the 47 bundled crafts are
imported, so everything is editable from day one. From then on the admin panel is the source of
truth; `scripts/crafts-source.py` is only for the original import.

## Publish at admin.pahun.in

One Render service runs the API and the admin panel. It answers **admin.pahun.in** (the
panel) and **api.pahun.in** (the API and live craft content). Cost: US$7 a month for the
service plus about US$0.50 for the 2 GB disk. The website stays on Netlify.

**1. Render (about 10 minutes)**
1. Sign up at [render.com](https://render.com) with your GitHub account.
2. Click **New +** > **Blueprint**, pick the **Pahun-App** repository, and click **Connect**.
   Render reads `render.yaml`.
3. It asks for two values:
   - `ADMIN_ACCOUNTS`: for example
     `Navneet <navneet@pahun.in>:a-long-password, Asha <asha@pahun.in>:another-long-password`
   - `ANTHROPIC_API_KEY`: paste the key, or leave it empty for now (the AI buttons stay off).
4. Click **Apply**, add a card when asked, and wait for the first deploy to show **Live**.
5. Open the service, go to **Settings** > **Custom Domains**. Render has already added
   `admin.pahun.in` and `api.pahun.in` from the blueprint. Each shows the address to point it
   to, like `pahun-api.onrender.com`. Copy that address.

**2. Squarespace DNS (about 5 minutes)**
1. Sign in at [account.squarespace.com/domains](https://account.squarespace.com/domains) and
   click **pahun.in**.
2. Click **DNS** in the side panel, then **Add record** (Squarespace may ask for your
   password). Fill in Type **CNAME**, Name **admin**, Data **pahun-api.onrender.com** (the
   address from Render). Leave Priority and TTL as they are. Click **Save**.
3. Add a second record the same way, with Name **api**.
4. Leave the existing records for the website alone.

**3. Back in Render**
1. In **Custom Domains**, click **Verify** next to each domain. DNS can take from a few minutes
   up to a few hours. Render issues the HTTPS certificates itself.
2. Open **https://admin.pahun.in** and sign in with an email and password from `ADMIN_ACCOUNTS`.

**4. Point the app at the live catalogue**: set
`EXPO_PUBLIC_CONTENT_URL=https://api.pahun.in/content/` and
`EXPO_PUBLIC_API_URL=https://api.pahun.in` for the web build on Netlify and in EAS for the
store builds. Until then, crafts published in the admin panel don't reach the app.

Change a password or add staff later under the service's **Environment** tab in Render: edit
`ADMIN_ACCOUNTS`, then save, which redeploys the service. The disk keeps everything.

## Setup checklist (things only you can do)

- [ ] **Anthropic API key** for the AI helpers: sign in at
      [platform.claude.com](https://platform.claude.com), add billing credit, create a key under
      API keys, and set `ANTHROPIC_API_KEY` on the server. Without it everything works except
      the two "AI" buttons. Rough cost: 10 to 40 US cents per craft researched (it reads several
      web pages), about 1 to 2 cents per upload cleaned.
- [ ] **Staff logins**: choose emails and long passwords and set
      `ADMIN_ACCOUNTS="Name <email>:password, Name2 <email2>:password2"`.
- [ ] **Host the API with a disk that survives restarts**: `render.yaml` sets this up on
      Render (steps above), including `CONTENT_DIR`, `DATA_DIR` and a random `JWT_SECRET`.
- [ ] **Point the app at the live content**: set `EXPO_PUBLIC_CONTENT_URL=https://<api>/content/`
      in EAS environment variables (or proxy `pahun.in/content/*` to the API on Netlify and keep
      `https://pahun.in/content/`).
- [ ] Optional: if you host the admin page on the website (`pahun.in/admin`) rather than on the
      API, set `ADMIN_ORIGIN=https://pahun.in` and enter the API address in Settings.

Photo clean-up needs nothing: the background-removal model (BiRefNet lite, MIT licence) is
downloaded by the browser from Hugging Face the first time it is used, then cached.
