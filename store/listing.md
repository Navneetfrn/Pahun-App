# Pahun store listing (draft)

Draft copy for App Store Connect and Google Play Console. Character limits are noted; every
field below fits. Review the wording, then paste it into each console.

## Shared

- **App name** (30): `Pahun: Indian Artisans`
- **Category**: Shopping (primary), Lifestyle (secondary, App Store only)
- **Support URL**: https://pahun.in/help
- **Marketing URL**: https://pahun.in
- **Privacy policy URL**: https://pahun.in/privacy (page must exist before submission)
- **Contact email**: hello@pahun.in
- **Age rating**: 4+ (App Store) / Everyone (IARC questionnaire on Play). No user-generated content is shown without moderation; messaging between users exists, so answer "yes" to user interaction.

## App Store

- **Subtitle** (30): `Buy direct from craft makers`
- **Promotional text** (170): `Meet the artisans behind India's living crafts. Follow their stories, share them with friends and buy, gift or pre-order straight from the maker.`
- **Keywords** (100): `handicraft,artisan,handmade,madhubani,pottery,indian art,craft,gift,GI tag,mela,weaving,folk art`

## Google Play

- **Short description** (80): `Discover Indian crafts and buy, gift or pre-order straight from the artisan.`

## Full description (both stores, 4,000 max)

Pahun means "honoured guest" in Maithili. It is a home for India's artisans and the people who love their work, with no middleman in between.

FOR PATRONS
• Explore crafts across India by art form, region or GI tag, with a map of where each craft lives and how many artisans still practise it.
• Follow artisans like you follow friends. Get a notification when they add new work, then support them or share it in one tap.
• Watch the story behind each piece: why it was made, what its symbols mean and how it was made, day by day.
• Buy now, pre-order a piece made just for you, or send it as a gift with a message and a printed story card.
• Your payment is held safely by Pahun until you confirm delivery, then released to the artisan.
• Share an artisan's story on WhatsApp, Instagram, X or Facebook with their own link (pahun.in/name) and see how far your shares travel.
• Find craft melas and city meets, set reminders and book classes taught by master artisans.

FOR ARTISANS
• Tell your story, show your work and sell across India and abroad. You are always paid in rupees.
• Use Pahun in your own language: 16 Indian languages are available.
• Add new work from your phone; photos are cleaned up automatically.
• See orders, held payments and payouts in one place. Pahun books courier pickups for you.
• See your followers and send them an update when you add new work, asking them to support and share.
• Thank the patrons who share your work, announce fairs and run classes.

Artisans with the Verified badge have been checked in person by our team.

## What's new (version 1.0.0)

First release.

## Screenshots needed

| Store | Size | Count |
|---|---|---|
| App Store, iPhone 6.9" (iPhone 16/17/18 Pro Max) | 1320 × 2868 portrait | 3 to 10 |
| Google Play, phone | 1080 × 1920 or larger, 9:16 | 2 to 8 |
| Google Play, feature graphic | 1024 × 500 | 1 |

Google Play: the listing text (English and Hindi), icon, feature graphic and phone screenshots
that Play gets are in `fastlane/metadata/android/`; Actions > Play listing > Run workflow sends
them. Those screenshots come from the real app, with no sample artisans.

`store/screenshots/` holds older demo-mode captures (sample artisans, do not upload) of the main screens as a guide for which
screens to show. Replace them with captures from a real device or simulator
(`xcrun simctl io booted screenshot` on iPhone 18 Pro Max simulator, or Android emulator).
Suggested order: Following, Explore, artisan profile, story of a piece, checkout with held
payment, share card, artisan Followers page.

## App Privacy (App Store) and Data safety (Google Play)

Data collected, linked to the user, not used for tracking:

| Data | Why |
|---|---|
| Name, phone number, email | Account and sign-in (OTP) |
| Physical address | Delivery (patrons), courier pickup (artisans) |
| Photos and videos | Artisans' product listings (only what they choose) |
| Purchase history | Orders and delivery |
| Payment info | Handled by Razorpay; Pahun does not store card numbers |
| Customer support messages | Support |
| Device push token | Notifications about followed artisans and orders |
| Messages between patrons and artisans | App functionality |

- No third-party advertising or tracking SDKs. Answer "No" to App Tracking Transparency.
- Data is encrypted in transit. Users can delete their account in the app (Settings > Delete my account).
- Artisans' bank and KYC details are collected by Razorpay for payouts.

## App Review notes (App Store)

- Provide a demo patron and a demo artisan phone number with a fixed OTP for the reviewer.
- Explain that Pahun sells physical goods, so payments use Razorpay (not in-app purchase), which is allowed under guideline 3.1.3(e) / 3.1.5 for physical goods.
- Mention that artisans with the Verified badge have been checked in person, and that the reviewer's demo artisan account is already verified.
