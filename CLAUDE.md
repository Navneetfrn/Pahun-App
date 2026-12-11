# Pahun app: notes for Claude

See AGENTS.md for Expo rules and DESIGN.md for the design system (colours and sizes only from
`src/theme`). The backend (database setup and server functions) lives in the Pahun-Admin repo
under `supabase/`.

## Owner's rules
- Show a demo first (a preview or screenshots) before changing anything live.
- "push" = commit and push to GitHub. "publish" = make it live (store build, web build, Supabase).
- Never publish without the owner saying "publish".
- Never print secrets, the store reviewer's code or anyone's phone number in chat or logs.
- Check new work against the New app checklist (docs/new-app-checklist.md in Pahun-Admin).

## Rules from the checklist
- Every list asks for 50 rows at a time. Never "select everything".
- Anything that costs money or sends messages goes through the `api` function, which has daily limits.
- Prices and who-owns-what are decided on the server, never trusted from the phone.
- New screen text on the artisan side goes through `useT()` in all 16 languages in the same change.
