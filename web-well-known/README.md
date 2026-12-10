# Share links (pahun.in/&lt;artisan&gt;) opening the app

Upload the two files in `.well-known/` to the pahun.in website so that
`https://pahun.in/<artisan>` opens the Pahun app when it is installed (and the website otherwise).

- `https://pahun.in/.well-known/apple-app-site-association`: served as `application/json`, no redirect, no `.json` extension. Replace `REPLACE_TEAM_ID` with your Apple Team ID.
- `https://pahun.in/.well-known/assetlinks.json`: replace the fingerprint with the SHA-256 of the **app signing key** from Play Console > Test and release > App integrity.

The website also needs a page at `/<artisan>` for people without the app (the artisan's public story page).
