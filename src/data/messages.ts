/**
 * The app's standard messages in one place (progress board 594), so the same situation always
 * reads the same way. Patron screens use these; artisan screens use the matching keys in
 * src/i18n/langs.json (named beside each one) so they appear in all 16 languages.
 *
 * Rules: say what happened and what to do next, in about 8 words; never "Error" alone; no blame.
 */
export const MSG = {
  /** No internet. Artisan key: offline. */
  offline: 'No internet connection. Check your connection and try again.',
  /** A list or page could not load. Artisan key: loadFailed. Always next to a Try again button (retry). */
  loadFailed: 'This could not load. Please try again.',
  /** Something the person changed was kept. Artisan key: saved_ok. Shown on the button that saved. */
  saved: 'Saved ✓',
  /** A change could not be sent now and will be sent later (offline outbox). */
  willSend: 'Could not save. We’ll try again when you’re online.',
  /** Copying a link. */
  copied: 'Link copied',
  /** An app on the phone (WhatsApp, mail) could not be opened. */
  cantOpen: 'Could not open that app',
  /** Empty lists say what to do next, never just "Nothing here". Artisan key: fol_none (followers). */
  empty: {
    following: 'Follow an artisan to see their new work here.',
    orders: 'Your orders will show here after you buy.',
    notifications: 'Nothing new yet. We’ll let you know.',
  },
  /** Before losing typed text. Artisan keys: leave_t, leave_b, leave_ok, stay. */
  leave: { title: 'Leave without saving?', body: 'What you typed will be lost.', ok: 'Leave', stay: 'Keep editing' },
  /** Before anything that can't be undone (lib/confirm.ts confirmAction). */
  signOut: { title: 'Log out?', body: 'You can sign in again with your number or email.', ok: 'Log out' },
} as const;
