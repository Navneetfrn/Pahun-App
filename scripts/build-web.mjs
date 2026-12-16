#!/usr/bin/env node
/**
 * Builds the web version of the app for https://pahun.in/app.
 *
 *   npm run build:web                       -> builds into dist-web/
 *   npm run build:web -- ../pahun-website   -> also copies it into <website>/app/
 *
 * The app is exported as a single-page app with experiments.baseUrl = "/app" (app.json).
 * index.html is then rewritten so that:
 *   - on a phone (or any narrow window) the app runs full screen, like the installed app;
 *   - on a computer the page shows a phone frame with the app running inside it
 *     (an iframe of the same URL, so the app sees a phone-sized window);
 *   - it can be added to the home screen (web manifest + icons);
 *   - the craft content pack (content/) is served at /app/content/;
 *   - 404.html + .nojekyll at the site root make deep links work on GitHub Pages.
 * Add ?frame=0 to the URL to skip the phone frame on a computer.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Store listings. Fill these in when the apps are live; until then the badges show
// "coming soon" and don't link anywhere.
const STORE = {
  appStore: '', // e.g. https://apps.apple.com/in/app/pahun/id0000000000
  googlePlay: '', // e.g. https://play.google.com/store/apps/details?id=in.pahun.app
};

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-web');
const base = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')).expo.experiments?.baseUrl ?? '';
if (base !== '/app') console.warn(`warning: experiments.baseUrl is "${base}", expected "/app"`);

// The website is the live app, so a demo build may never be copied into it by mistake.
const site = process.argv[2];
const DEMO = process.env.EXPO_PUBLIC_DEMO_MODE ? process.env.EXPO_PUBLIC_DEMO_MODE === 'true' : !hasSupabase();
if (site && DEMO && process.env.PAHUN_ALLOW_DEMO !== '1') {
  throw new Error('Refusing to publish a demo build to the website: add the Supabase values to .env (or set PAHUN_ALLOW_DEMO=1 on purpose).');
}
console.log(DEMO ? 'Building the DEMO app (sample data, any code signs in).' : 'Building the LIVE app (real sign-in and data).');

rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out, '--clear'], {
  cwd: root,
  stdio: 'inherit',
  // With Supabase set (.env), the build is the real app: real sign-in, real data. Without it,
  // the browser app runs on the built-in demo data.
  env: {
    ...process.env,
    NODE_ENV: 'production',
    EXPO_PUBLIC_DEMO_MODE: DEMO ? 'true' : 'false',
    // Craft content pack (stories, photos) is served next to the app at /app/content/.
    // An absolute URL, so it also works on deep links such as /app/craft/madhubani.
    // When Supabase is set, the app reads published crafts from Supabase storage instead.
    ...(hasSupabase() ? {} : { EXPO_PUBLIC_CONTENT_URL: process.env.EXPO_PUBLIC_CONTENT_URL ?? `${base}/content/` }),
  },
});

// ---- craft content pack ------------------------------------------------------
cpSync(join(root, 'content'), join(out, 'content'), { recursive: true });

// ---- icons + manifest -------------------------------------------------------
cpSync(join(root, 'assets/icon.png'), join(out, 'icon-1024.png'));
// Favicons, home-screen icons and the link-preview picture from the Pahun logo kit.
cpSync(join(root, 'assets/web'), out, { recursive: true });
cpSync(join(root, 'assets/brand/logo.png'), join(out, 'logo.png'));
writeFileSync(
  join(out, 'manifest.webmanifest'),
  JSON.stringify(
    {
      name: 'Pahun',
      short_name: 'Pahun',
      description: 'Meet India’s artisans, learn their crafts and buy straight from the maker.',
      start_url: `${base}/`,
      scope: `${base}/`,
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#EFECE4',
      theme_color: '#F7F5F0',
      icons: [
        { src: `${base}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: `${base}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: `${base}/icon-maskable-192.png`, sizes: '192x192', type: 'image/png', purpose: 'maskable' },
        { src: `${base}/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ),
);

// ---- index.html -------------------------------------------------------------
const indexPath = join(out, 'index.html');
let html = readFileSync(indexPath, 'utf8');

// Pull out the app's <script src> tags; the loader below decides whether to run them.
const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map((m) => m[1]);
if (!scripts.length) throw new Error('No app scripts found in exported index.html');
html = html.replace(/<script src="[^"]+" defer><\/script>/g, '');

// Release id: changes whenever the app's code changes. Open and installed copies of the app
// compare it with version.json and reload themselves when a new release is out.
const RELEASE = createHash('sha256').update(scripts.join('|')).digest('hex').slice(0, 12);
writeFileSync(join(out, 'version.json'), JSON.stringify({ release: RELEASE }));

html = html
  .replace('httpEquiv=', 'http-equiv=')
  .replace(
    /<meta name="viewport"[^>]*>/,
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
  )
  .replace(
    '</head>',
    `  <meta name="description" content="Pahun connects Indian artisans directly with patrons. Discover crafts, follow makers and buy straight from the artisan." />
    <meta name="theme-color" content="#F7F5F0" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Pahun" />
    <!-- Link previews (WhatsApp, X, Facebook): title, text and a picture instead of a bare link. -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Pahun" />
    <meta property="og:title" content="Pahun · Indian crafts, straight from the artisan" />
    <meta property="og:description" content="Discover crafts, follow makers and buy straight from the artisan." />
    <meta property="og:url" content="https://pahun.in${base}/" />
    <meta property="og:image" content="https://pahun.in${base}/og-image-1200x630.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <style id="pahun-polish-css">
      /* Nothing scrolls sideways; the app fills the visible screen as phone toolbars show and hide. */
      html, body { overflow-x: hidden; }
      @supports (height: 100dvh) { html:not(.pahun-desktop) body, html:not(.pahun-desktop) #root { height: 100dvh; } }
      /* Like a phone app: lists scroll with a finger, wheel or keys, but no scrollbar is drawn. */
      * { scrollbar-width: none; -ms-overflow-style: none; }
      *::-webkit-scrollbar { display: none; width: 0; height: 0; }
      /* Keep a visible focus ring for keyboard and switch users. */
      [role="button"]:focus-visible, [role="tab"]:focus-visible, [role="link"]:focus-visible, [role="checkbox"]:focus-visible, [role="switch"]:focus-visible, [tabindex]:focus-visible, a:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
        outline: 3px solid #B83A24 !important; outline-offset: 2px; }
    </style>
    <link rel="manifest" href="${base}/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="${base}/apple-touch-icon.png" />
    <link rel="icon" href="${base}/favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="${base}/favicon.ico" sizes="any" />
    <style id="pahun-frame-css">${FRAME_CSS()}</style>
    <script>${UPDATE_CHECK(RELEASE, base)}</script>
  </head>`,
  )
  .replace('</body>', `  <script>${LOADER(scripts, base)}</script>\n</body>`);

writeFileSync(indexPath, html);

// ---- 404.html: GitHub Pages serves it for any unknown address -----------------
// Placed at the website root, it opens the app for deep links such as /app/discover
// sends share links (/<artisan>) to /app/<artisan>, and shows a plain "page not found" otherwise.
writeFileSync(
  join(out, '404.html'),
  html.replace('<script>', `<script>${NOT_FOUND_GUARD(base)}</script>\n  <script>`),
);

console.log(`\nWeb app built in ${out}`);

// ---- optional: copy into the website repo -------------------------------------
if (site) {
  const dest = join(resolve(site), 'app');
  if (!existsSync(join(resolve(site), 'index.html'))) throw new Error(`${site} does not look like the website folder`);
  // Keep the previous release's script and style files for one more release. A browser can hold
  // the old index.html in its cache for up to 10 minutes; if the files it points at were deleted,
  // the app would open as a blank white screen.
  const STATIC = join('_expo', 'static');
  const LIST = 'release-files.json';
  const keep = new Map();
  try {
    for (const f of JSON.parse(readFileSync(join(dest, LIST), 'utf8'))) {
      const from = join(dest, f);
      if (existsSync(from)) keep.set(f, readFileSync(from));
    }
  } catch {
    // First release with this list, or no app folder yet: nothing to carry over.
  }
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(out, dest, { recursive: true, filter: (p) => !p.endsWith('404.html') && !p.endsWith('metadata.json') });
  for (const [f, bytes] of keep) {
    const to = join(dest, f);
    if (existsSync(to)) continue;
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, bytes);
  }
  writeFileSync(join(dest, LIST), JSON.stringify(listFiles(join(out, STATIC)).map((f) => join(STATIC, f)), null, 1));
  cpSync(join(out, '404.html'), join(resolve(site), '404.html'));
  // Without this, GitHub Pages runs Jekyll, which drops folders starting with "_" (the app's _expo/).
  writeFileSync(join(resolve(site), '.nojekyll'), '');
  console.log(`Copied to ${dest} (and 404.html, .nojekyll at the site root)`);
}

// -----------------------------------------------------------------------------

function listFiles(dir, prefix = '') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listFiles(join(dir, e.name), join(prefix, e.name)) : [join(prefix, e.name)],
  );
}

/**
 * Keeps open and installed copies (home screen, desktop app) on the latest release: checks
 * version.json, never from cache, when the app opens and whenever it comes back to the front.
 * Reloads at most once a minute, so a slow deploy can never cause a reload loop.
 */
function UPDATE_CHECK(release, baseUrl) {
  return `(function(){
  var R='${release}', K='pahun-reloaded-at';
  function check(){
    if (!window.fetch) return;
    fetch('${baseUrl}/version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(v){
        if (!v || !v.release || v.release === R) return;
        var last = 0; try { last = +sessionStorage.getItem(K) || 0; sessionStorage.setItem(K, String(Date.now())); } catch (e) {}
        if (Date.now() - last > 60000) location.reload();
      })
      .catch(function(){});
  }
  if (window.top !== window) return; // the desktop phone frame's inner app follows the outer page
  check();
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') check(); });
})();`;
}

function hasSupabase() {
  if (process.env.EXPO_PUBLIC_SUPABASE_URL) return true;
  try {
    return /^EXPO_PUBLIC_SUPABASE_URL=\S+/m.test(readFileSync(join(root, '.env'), 'utf8'));
  } catch {
    return false;
  }
}

function NOT_FOUND_GUARD(baseUrl) {
  return `
if (!/^${baseUrl.replace(/\//g, '\\/')}(\\/|$)/.test(location.pathname)) {
  window.__PAHUN_NOT_FOUND__ = true;
  // Share links: pahun.in/<artisan> opens that artisan in the app.
  var slug = location.pathname.match(/^\\/([a-z0-9-]{2,60})\\/?$/);
  // Personal share links: pahun.in/s/<code> are counted for the sharer, then open the artisan.
  var short = location.pathname.match(/^\\/s\\/([A-Za-z0-9]{8})\\/?$/);
  // QR stickers on artisans' stalls: pahun.in/q/<code> (for phones without the app).
  var stall = location.pathname.match(/^\\/q\\/([A-Za-z0-9]{6})\\/?$/);
  if (stall) location.replace('${baseUrl}/q/' + stall[1].toUpperCase());
  else if (short) location.replace('${baseUrl}/s/' + short[1]);
  else if (slug) location.replace('${baseUrl}/' + slug[1] + location.search);
  else document.addEventListener('DOMContentLoaded', function () {
    document.title = 'Page not found | Pahun';
    document.body.style.overflow = 'auto';
    var a = 'display:inline-block;margin:6px;padding:12px 20px;border-radius:999px;font-weight:600;text-decoration:none;';
    document.body.innerHTML = '<main style="font:17px/1.55 Inter,system-ui,sans-serif;text-align:center;padding:64px 24px;color:#26221E;background:#F7F5F0;min-height:100%;box-sizing:border-box">' +
      '<img src="/img/logo.png" alt="Pahun" width="101" height="54" style="margin:0 auto 28px;display:block">' +
      '<h1 style="font:600 30px/1.2 Fraunces,Georgia,serif;margin:0 0 10px">We couldn&rsquo;t find that page</h1>' +
      '<p style="margin:0 auto 24px;max-width:440px">The link may be old or mistyped. If someone sent you a link to an artisan, check the spelling, or find them in the app.</p>' +
      '<p style="margin:0 0 28px"><a href="/" style="' + a + 'background:#B83A24;color:#F7F5F0">Go to the home page</a>' +
      '<a href="/app/" style="' + a + 'border:1.5px solid #B83A24;color:#B83A24">Open the app</a></p>' +
      '<p style="margin:0;font-size:15px"><a href="/crafts.html" style="color:#B83A24">Explore crafts</a> &middot; <a href="/safety.html" style="color:#B83A24">Stay safe from scams</a> &middot; <a href="mailto:support@pahun.in" style="color:#B83A24">support@pahun.in</a></p></main>';
  });
}`;
}

function FRAME_CSS() {
  return `
      html.pahun-desktop, html.pahun-desktop body { height: 100%; margin: 0; overflow: hidden; }
      html.pahun-desktop body { background: #EFECE4; font-family: Inter, system-ui, -apple-system, 'Segoe UI', sans-serif; color: #26221E; }
      .pf-wrap { height: 100%; display: flex; align-items: center; justify-content: center; gap: 72px; padding: 24px; box-sizing: border-box; }
      .pf-side { max-width: 320px; }
      .pf-side img { width: 150px; height: auto; display: block; margin-bottom: 20px; }
      .pf-side h1 { font: 600 30px/1.2 Fraunces, Georgia, serif; margin: 0 0 12px; }
      .pf-side p { font-size: 15px; line-height: 1.55; margin: 0 0 18px; color: #5A534C; }
      .pf-side a { color: #B83A24; font-weight: 600; text-decoration: none; font-size: 14px; }
      .pf-side a:hover { text-decoration: underline; }
      .pf-stores { display: flex; gap: 12px; margin: 4px 0 10px; }
      .pf-side a.pf-badge { display: inline-flex; align-items: center; gap: 9px; height: 48px; padding: 0 16px 0 12px; box-sizing: border-box;
        background: #1D222B; color: #F7F5F0; border-radius: 10px; text-decoration: none; font-weight: 400; }
      .pf-side a.pf-badge:hover { text-decoration: none; background: #2A303B; }
      .pf-side a.pf-badge[aria-disabled="true"] { cursor: default; }
      .pf-badge svg { flex: none; }
      .pf-badge span { display: flex; flex-direction: column; line-height: 1.1; text-align: left; white-space: nowrap; }
      .pf-badge small { font-size: 10px; letter-spacing: .2px; }
      .pf-badge b { font-size: 18px; font-weight: 600; letter-spacing: -.2px; }
      .pf-side p.pf-soon { font-size: 13px; margin: 0 0 22px; }
      .pf-phone { position: relative; flex: none; background: #1E1B18; border-radius: 54px; padding: 12px;
        box-shadow: 0 30px 70px rgba(38,34,30,.28), 0 0 0 1px rgba(38,34,30,.4) inset; }
      .pf-screen { width: 100%; height: 100%; border: 0; border-radius: 42px; background: #F7F5F0; display: block; }
      @media (max-width: 980px) { .pf-side { display: none; } }`;
}

function STORE_BADGES() {
  const apple = `<svg width="20" height="24" viewBox="0 0 384 512" aria-hidden="true"><path fill="#F7F5F0" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>`;
  // Google Play's four-colour triangle (required by Google's badge rules).
  const play = `<svg width="22" height="24" viewBox="0 0 28 30" aria-hidden="true"><path fill="#00D7FE" d="M1.2.6C.9.9.7 1.5.7 2.2v25.6c0 .7.2 1.3.5 1.6l.1.1L15.6 15.2v-.4L1.3.5z"/><path fill="#FFCE00" d="M20.4 20l-4.8-4.8v-.4l4.8-4.8.1.1 5.7 3.2c1.6.9 1.6 2.4 0 3.4l-5.7 3.2z"/><path fill="#FF3A44" d="M20.5 19.9L15.6 15 1.2 29.4c.5.6 1.4.6 2.4.1l16.9-9.6"/><path fill="#00F076" d="M20.5 10.1L3.6.5C2.6-.1 1.7 0 1.2.6L15.6 15z"/></svg>`;
  const badge = (href, icon, small, big) =>
    `<a class="pf-badge" ${href ? `href="${href}" target="_blank" rel="noopener"` : 'aria-disabled="true" title="Coming soon"'} aria-label="${small} ${big}${href ? '' : ' (coming soon)'}">${icon}<span><small>${small}</small><b>${big}</b></span></a>`;
  const soon = !STORE.appStore || !STORE.googlePlay;
  return (
    `<div class="pf-stores">${badge(STORE.appStore, apple, 'Download on the', 'App Store')}${badge(STORE.googlePlay, play, 'GET IT ON', 'Google Play')}</div>` +
    (soon ? '<p class="pf-soon">The phone app is coming soon to both stores.</p>' : '')
  );
}

function LOADER(srcs, baseUrl) {
  // Runs before the app. Inside the frame (or on a phone) it loads the app scripts in order;
  // on a computer it draws the phone frame and points an iframe at the same URL.
  return `
(function () {
  if (window.__PAHUN_NOT_FOUND__) return;
  var srcs = ${JSON.stringify(srcs)};
  var framed = window.self !== window.top;
  var wide = window.matchMedia('(min-width: 700px) and (min-height: 560px) and (hover: hover)').matches;
  var off = /[?&]frame=0\\b/.test(location.search);

  function loadApp() {
    srcs.forEach(function (s) { var el = document.createElement('script'); el.src = s; el.async = false; document.body.appendChild(el); });
  }

  if (framed) {
    // Keep the address bar of the outer page in step with the screen shown in the phone.
    try {
      var top = window.top;
      if (top.location.origin === location.origin) {
        var sync = function () { top.history.replaceState(null, '', location.pathname + location.search + location.hash); top.document.title = document.title; };
        ['pushState', 'replaceState'].forEach(function (k) {
          var orig = history[k];
          history[k] = function () { var r = orig.apply(this, arguments); sync(); return r; };
        });
        window.addEventListener('popstate', sync);
      }
    } catch (e) {}
    loadApp();
    return;
  }
  if (!wide || off) { loadApp(); return; }

  document.documentElement.classList.add('pahun-desktop');
  var fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;600&display=swap';
  document.head.appendChild(fonts);
  var root = document.getElementById('root');
  if (root) root.remove();
  var wrap = document.createElement('div');
  wrap.className = 'pf-wrap';
  wrap.innerHTML =
    '<div class="pf-side">' +
      '<img src="${baseUrl}/logo.png" alt="Pahun" />' +
      '<h1>Pahun, in your browser</h1>' +
      '<p>This is the Pahun app. Tap around the phone to explore crafts, artisans and melas. On your phone, open <b>pahun.in/app</b> to use it full screen, or get the app from the App Store or Google Play.</p>' +
      ${JSON.stringify(STORE_BADGES())} +
      '<a href="/">\\u2190 Back to pahun.in</a>' +
    '</div>' +
    '<div class="pf-phone"><iframe class="pf-screen" title="Pahun app" allow="camera; microphone; clipboard-write; web-share; fullscreen"></iframe></div>';
  document.body.appendChild(wrap);
  var phone = wrap.querySelector('.pf-phone');
  var frame = wrap.querySelector('iframe');

  function size() {
    // Text must stay the size it is on a phone, so the phone is never scaled down to fit:
    // the screen keeps its 390 px width and only gets shorter on short windows (down to 600 px).
    // Below that the whole phone is scaled, as a last resort.
    var avail = window.innerHeight - 48 - 24;
    var h = Math.max(600, Math.min(844, avail));
    var s = Math.min(1, avail / h);
    phone.style.width = '390px';
    phone.style.height = h + 'px';
    phone.style.transform = s < 1 ? 'scale(' + s + ')' : '';
    phone.style.margin = s < 1 ? (-(1 - s) * (h + 24) / 2) + 'px ' + (-(1 - s) * (390 + 24) / 2) + 'px' : '';
  }
  size();
  window.addEventListener('resize', size);
  frame.src = location.pathname + location.search + location.hash;
})();`;
}
