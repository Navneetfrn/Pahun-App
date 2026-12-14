# Pahun app settings

Every setting the app depends on, in one place. Update this file in the same change as the setting.
No secret values here: only names, where they live and what they do.

## App environment variables (public, built into the app)

Set in `.env` for local work and as EAS environment variables for store builds. All are public by
design; secrets never go in `EXPO_PUBLIC_*`.

| Variable | What it does |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | The Supabase project. Empty means demo mode. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable key. |
| `EXPO_PUBLIC_API_URL` | Optional override for the `api` function (default: `<supabase>/functions/v1/api`). |
| `EXPO_PUBLIC_CONTENT_URL` | Optional override for the craft content pack (default: Supabase public storage `content/`). |
| `EXPO_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key id (public). The key secret lives only on the server. |
| `EXPO_PUBLIC_DEMO_MODE` | `true` forces sample data and simulated payments. |
| `EXPO_PUBLIC_SOCIAL_SIGN_IN` | `true` shows "Continue with Google / Apple". Leave off until both work end to end. |

## In the code (`src/services/config.ts`)

| Setting | Value |
| --- | --- |
| Support email | `support@pahun.in` (Help & support screen) |
| Privacy notice version | `2026-12-11`. Saved on each new account with the time of consent; bump it when the notice changes. |
| Privacy and terms pages | `https://pahun.in/privacy`, `https://pahun.in/terms` |
| Feedback limits | 1 a minute, 5 a day per phone (`src/services/feedback.ts`), plus the server's own limits in `collect`. |

## App identity (`app.json`, `eas.json`)

- Bundle id and package: `in.pahun.app`; URL scheme `pahun`; web base URL `/app`.
- `owner` in `app.json` must be set to the Expo account before the first EAS build.
- EAS build profiles: `development`, `preview`, `production`.

## Server functions this app calls (Pahun-Admin repo, `supabase/functions`)

- `api`: everything that costs money or sends messages, with daily limits.
- `submit`: artisan uploads to the review queue.
- `collect`: error reports and in-app feedback (`kind: "contact"`, `topic: "App feedback"`) to the admin inbox.

## Sign-in (Supabase Auth)

- Phone codes by SMS through the Supabase SMS hook; email codes through Supabase SMTP. The "Magic link"
  email template must show `{{ .Token }}`.
- New accounts store `role`, `privacy_agreed_at` and `privacy_version` in user metadata.

## GitHub

- CI: `.github/workflows/ci.yml` (typecheck, lint, tests, translation keys, Prettier on new files, `npm audit --audit-level=high`). Actions pinned to commits.
- Dependabot: `.github/dependabot.yml`, weekly on Mondays (IST). Expo and React Native packages are upgraded with `npx expo install --fix` instead.
