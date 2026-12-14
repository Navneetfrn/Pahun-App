## What changed

## How it was checked
<!-- Screenshots or a preview for anything people will see (owner's rule: demo first). -->

## Checklist
- [ ] Typecheck, lint and tests pass (`npm run typecheck`, `npm run lint`, `npm test`)
- [ ] Colours and sizes only from `src/theme`; no new hues
- [ ] New artisan-side text goes through `useT()` in all 16 languages (`npm run check:i18n`)
- [ ] Lists ask for 50 rows at a time, never "select everything"
- [ ] Anything that costs money or sends messages goes through the `api` function (daily limits)
- [ ] Prices and who-owns-what are decided on the server
- [ ] No secrets in `EXPO_PUBLIC_*`; no phone numbers or codes in logs
- [ ] Loading, error (with Retry) and empty states on new screens
- [ ] Works with Reduce motion on and at large text sizes; every control has a screen-reader label
- [ ] Checked against the New app checklist (docs/new-app-checklist.md in Pahun-Admin)
- [ ] Nothing published (store build, web build, Supabase) without the owner saying "publish"
