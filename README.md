# Pahun app

Pahun connects Indian artisans directly with patrons. This repository holds the iOS and Android
app (one codebase), a backend starter for payments and shipping, and everything needed to
publish to the App Store and Google Play.

Built from prototype v4. Sample artisans, prices and counts are bundled so the app runs end to
end before the backend is live ("demo mode").

## What's inside

| Path | What it is |
|---|---|
| `src/app/` | Screens (Expo Router: every file is a screen) |
| `src/app/(patron)/` | Patron tabs: Explore, Learn, **Following** (centre), Melas, Profile |
| `src/app/(artisan)/` | Artisan tabs: Home, Upload, **Followers** (centre), Melas, Profile |
| `src/app/index.tsx` | Animated splash (the founder's logo video) |
| `src/app/[slug].tsx` | Share links: `https://pahun.in/<artisan>` opens that artisan's profile |
| `src/components/` | UI kit, icons, sheets and toasts |
| `src/services/` | API client, OTP sign-in, Razorpay checkout, Shiprocket calls |
| `src/i18n/` | 16 artisan-side languages (**draft translations, need native review**) |
| `src/data/` | Sample content from the prototype |
| `src/theme/` | **The design system**: colours, fonts, type scale, spacing, radii, sizes. See [DESIGN.md](DESIGN.md) |
| `src/data/copy.ts` | Longer explanations shown behind the ⓘ info buttons |
| `assets/` | App icon (tasselled "p"), Android adaptive icon, splash video, logo, sample photos |
| `store/` | Store listing draft, privacy answers, screenshot guide |
| `web-well-known/` | Files for pahun.in so share links open the app |

Stack: React Native 0.88 + Expo SDK 58, Expo Router, TypeScript, Zustand, EAS Build and Submit.

## Run it

```bash
npm install
cp .env.example .env          # demo mode is on by default
npx expo start                # press w for web preview
```

The app uses native modules (Razorpay, video), so on a phone you need a **development build**,
not Expo Go:

```bash
npx eas-cli@latest build --profile development --platform ios      # or android
```

Install the build on your phone, then `npx expo start` and scan the QR code.

Checks: `npm run typecheck`, `npm run lint`.

### Backend

The backend is Supabase (project `pahun`, Mumbai). Its database setup and server functions live
in the **Pahun-Admin** repo under `supabase/` (one place, deployed by its "Admin panel" workflow):

- Sign-in: Supabase Auth with a phone code. Codes go through the `sms-hook` function (MSG91),
  capped at 5 per number a day. The store reviewer uses a Supabase test number with a fixed code.
- The app's server: Edge Function `api` (same routes the old `server/` had: follows, requests,
  orders, payments, shipping, delete account). Prices always come from the database.
- Each person's rows are locked to them by row-level rules; lists come 50 at a time.
- Offline: the app keeps its lists on the phone and queues follows and connections made
  offline (`src/services/api.ts`), sending them when the server is back.
- Crashes and errors are sent to the admin's Logs page (`src/services/errors.ts`).

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`); without
them the app runs in demo mode.

## Following and push notifications

- Patrons follow artisans. The **Following** tab is their profile page: who they follow, updates
  from those artisans (each with Support and Share buttons), their sharing impact and orders.
- The artisan's **Followers** tab shows their follower count and list, a Thank button per
  follower, and **Notify followers**, which pushes an update to every follower's phone.
- Publishing new work has a "Tell my followers" switch (on by default) that sends a push asking
  followers to support and share. Tapping the notification opens the share screen.
- Server (`api` function): `POST /artisans/:id/follow`, `POST /me/push-token`, `POST /artisan/notify-followers`
  (queued and sent 500 people at a time by `push-worker`, at most one update per artisan every 12 hours).

## How money moves (Razorpay Route)

1. Patron taps Pay. The server creates a Razorpay order with a **transfer to the artisan's
   linked account, on hold** (92% of the price; 8% stays as the craft community fund).
2. Razorpay Checkout opens in the app (UPI, cards including international, netbanking).
3. The server checks the payment signature and the `payment.captured` webhook.
4. The artisan marks the order packed, then "Ship with Shiprocket": the server creates the
   Shiprocket order, assigns a courier (AWB) and books pickup from the artisan.
5. Patron taps **I received it** and the server releases the held transfer to the artisan's
   bank. If the patron doesn't respond, it releases automatically 7 days after the courier
   marks it delivered (`AUTO_RELEASE_DAYS`).

Each artisan needs a Razorpay **Linked Account** (created by Pahun through the Route API or
dashboard after their KYC and verification visit). Store its `acc_...` id on the artisan record.

## What you need to supply

These can't be created from code. Items marked **before store submission** block publishing.

### Accounts

- [ ] **Apple Developer Program** (US$99 a year), enrolled as an organisation if Pahun is a company (needs a D-U-N-S number). **Before store submission.**
- [ ] **Google Play Console** (one-time US$25). New personal accounts must run a closed test with at least 12 testers for 14 days before production; organisation accounts skip this. **Before store submission.**
- [ ] **Expo account** (free) for EAS Build and Submit. Run `npx eas-cli@latest init` and it fills `extra.eas.projectId` and `owner` in `app.json`.

### Payments and shipping

- [ ] **Razorpay** business account with **Route** enabled (ask Razorpay support) and **international cards** enabled. You get: Key ID (goes in the app as `EXPO_PUBLIC_RAZORPAY_KEY_ID`), Key Secret and Webhook Secret (server only).
- [ ] Razorpay webhook pointing to `https://<ref>.supabase.co/functions/v1/razorpay-webhook` for `payment.captured`, `refund.processed`, `transfer.processed`.
- [ ] **Shiprocket** account, KYC done, an API user (Settings > API), and one **pickup location per artisan**. For orders abroad, enable Shiprocket X.
- [ ] Shiprocket webhook to `https://<ref>.supabase.co/functions/v1/shiprocket-webhook` with a token in `x-api-key`.

### Backend and services

- [x] API and database: Supabase project `pahun` (set up from the Pahun-Admin repo).
- [ ] **SMS OTP provider** (MSG91, Twilio Verify or similar) and **DLT registration** of the sender ID and template (required for SMS in India).
- [ ] Google sign-in: OAuth client IDs for iOS and Android (Google Cloud console), if you keep the Google button.
- [ ] Media storage and CDN for artisan photos and videos (S3 or Cloudflare R2), and the background-removal model for the photo tool.
- [ ] Push notifications: an Apple push key (APNs) and a Firebase project for Android (FCM). Upload both with `npx eas-cli@latest credentials`. Optional `EXPO_ACCESS_TOKEN` on the server for secured push.

### Website (pahun.in)

- [ ] Privacy policy at `/privacy` and terms at `/terms`. **Before store submission.**
- [ ] Help page at `/help` (support URL in the listing).
- [ ] Upload `web-well-known/.well-known/*` so `pahun.in/<artisan>` links open the app.

### Content

- [ ] Real artisan photos, videos, awards and written consent to show them.
- [ ] Native-speaker review of the 16 artisan-side translations in `src/i18n/langs.json`.
- [ ] Device screenshots for the stores (`store/listing.md` lists sizes).
- [ ] Demo patron and artisan logins with fixed OTPs for App Review.

## Web app at pahun.in/app

The same app runs in the browser at `https://pahun.in/app`, served by the website (GitHub Pages)
from the `app/` folder of the Pahun-Website repository. On a phone it is full screen and can be
added to the home screen; on a computer it shows inside a phone frame (add `?frame=0` to skip it).

To publish a new version after changing the app:

```bash
npm run build:web -- ../pahun-website       # path to your Pahun-Website checkout
cd ../pahun-website && git add -A && git commit -m "Update web app" && git push
```

`experiments.baseUrl` in `app.json` is `/app`; it only affects the web build. The build also writes
`404.html` and `.nojekyll` to the website root, so on GitHub Pages links like `pahun.in/app/discover`
open the app and share links like `pahun.in/ananya` go to `/app/ananya`. Without Supabase settings it
runs on demo data and serves the craft pack from `/app/content/`; with them it uses the live backend.

## Publish

```bash
npx eas-cli@latest login
npx eas-cli@latest init                       # links the project, sets projectId
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://api.pahun.in
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_RAZORPAY_KEY_ID --value rzp_live_xxx

npm run build:prod                            # signed iOS .ipa and Android .aab in the cloud
npm run submit:ios                            # to App Store Connect / TestFlight
npm run submit:android                        # to Play internal testing (draft)
```

EAS creates and stores the iOS certificates and the Android upload key for you. Fill in
`eas.json > submit.production` (Apple ID, App Store Connect app id, Team ID) and put the Google
Play service-account JSON at `secrets/google-play-service-account.json` (git-ignored).

Then in each console: paste the listing from `store/listing.md`, upload screenshots, answer the
privacy questionnaires (answers are in the same file), and send for review.

## Notes

- Bundle id / package: `in.pahun.app`. Changing it after the first store upload is not possible.
- iPhone only (no iPad layout); the app is portrait and supports every current iPhone including 18 Pro Max, and Android phones.
- The language picker is on the artisan side only; patron screens are in English.
- In-app account deletion is included (required by both stores).

## Admin panel

Staff add GI crafts, review artisans' uploads and use AI helpers in a browser at
`https://admin.pahun.in`. It lives in its own repo, [Pahun-Admin](https://github.com/Navneetfrn/Pahun-Admin), which is public for GitHub Pages and holds the Supabase setup. This repo stays private.

## Craft catalogue (content pack)

Explore lists 53 Indian crafts across 28 states and union territories. Only a 15 KB index ships in the app. Each
craft's story, making steps, materials, sources and photo are in `content/crafts/details/` and
load when someone opens that craft.

- **Edit** crafts in the [admin panel](https://github.com/Navneetfrn/Pahun-Admin). Published changes reach the app without a
  release. (`scripts/crafts-source.py` built the first 47 and is no longer the source of truth.)
  Stories are written in our own words from public sources (GI Registry, PIB, craft
  compendiums, Wikipedia). Crafts marked `gi: "check"` need their GI status confirmed on the
  [GI Registry search](https://search.ipindia.gov.in/GIRPublicSearch/) before launch.
- **Photos**: run `node scripts/fetch-craft-photos.mjs` on a computer with internet. It takes
  the lead photo of each craft's Wikipedia article from Wikimedia Commons, keeps only public
  domain, CC0, CC BY and CC BY-SA images, saves them to `content/crafts/img/` and records the
  credit and licence. The app shows the credit under the photo. Look at each photo before
  publishing, then re-run the Python script so the index knows which crafts have photos.
- **Host** the `content/` folder on the website at `https://pahun.in/content/` (or let the API
  serve it at `/content`) and set `EXPO_PUBLIC_CONTENT_URL`. Content can then change without an
  app release. Without it, the app falls back to a bundled copy loaded as a separate chunk.

## Tags and My Network

- Every artisan is tagged by **craft**, **home state** and **causes** (women-led, tribal,
  endangered craft, young artisan, natural materials, GI-tagged). Patrons filter by these on
  the **Find artisans** screen and save their own reasons, which Explore uses to suggest people.
- **My Network** (centre tab on both sides) replaces Following. Patrons follow artisans,
  connect with other patrons, and send an artisan a message or a request for a video call, a
  meet-up at a mela or a visit to their village, with an optional homestay where the artisan
  hosts. Artisans see requests, accept or decline them, and connect with fellow artisans.
- API: `GET /artisans?craft=&state=&cause=`, `POST|DELETE /connections/:key`,
  `POST /artisans/:id/asks`, `GET /me/asks`, `PATCH /asks/:id`. Both sides get a push for new
  requests and answers. Homestays need a host check by the Pahun team before the first stay.
