# Pahun admin panel

A browser tool for the Pahun team, at `https://<api>/admin`. No coding needed.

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

## Setup checklist (things only you can do)

- [ ] **Anthropic API key** for the AI helpers: sign in at
      [platform.claude.com](https://platform.claude.com), add billing credit, create a key under
      API keys, and set `ANTHROPIC_API_KEY` on the server. Without it everything works except
      the two "AI" buttons. Rough cost: 10 to 40 US cents per craft researched (it reads several
      web pages), about 1 to 2 cents per upload cleaned.
- [ ] **Staff logins**: choose emails and long passwords and set
      `ADMIN_ACCOUNTS="Name <email>:password, Name2 <email2>:password2"`.
- [ ] **Host the API with a disk that survives restarts** (Render with a Disk, Railway volume,
      or Fly.io volume) and set `CONTENT_DIR` and `DATA_DIR` to folders on it. Set a long
      random `JWT_SECRET`.
- [ ] **Point the app at the live content**: set `EXPO_PUBLIC_CONTENT_URL=https://<api>/content/`
      in EAS environment variables (or proxy `pahun.in/content/*` to the API on Netlify and keep
      `https://pahun.in/content/`).
- [ ] Optional: if you host the admin page on the website (`pahun.in/admin`) rather than on the
      API, set `ADMIN_ORIGIN=https://pahun.in` and enter the API address in Settings.

Photo clean-up needs nothing: the background-removal model (BiRefNet lite, MIT licence) is
downloaded by the browser from Hugging Face the first time it is used, then cached.
