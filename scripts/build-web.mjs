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
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-web');
const base = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')).expo.experiments?.baseUrl ?? '';
if (base !== '/app') console.warn(`warning: experiments.baseUrl is "${base}", expected "/app"`);

rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out, '--clear'], {
  cwd: root,
  stdio: 'inherit',
  // No backend yet: the browser app runs on the built-in demo data.
  env: {
    ...process.env,
    NODE_ENV: 'production',
    EXPO_PUBLIC_DEMO_MODE: process.env.EXPO_PUBLIC_DEMO_MODE ?? 'true',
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
      icons: [{ src: `${base}/icon-1024.png`, sizes: '1024x1024', type: 'image/png', purpose: 'any' }],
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
    <link rel="manifest" href="${base}/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="${base}/icon-1024.png" />
    <style id="pahun-frame-css">${FRAME_CSS()}</style>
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
const site = process.argv[2];
if (site) {
  const dest = join(resolve(site), 'app');
  if (!existsSync(join(resolve(site), 'index.html'))) throw new Error(`${site} does not look like the website folder`);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(out, dest, { recursive: true, filter: (p) => !p.endsWith('404.html') && !p.endsWith('metadata.json') });
  cpSync(join(out, '404.html'), join(resolve(site), '404.html'));
  // Without this, GitHub Pages runs Jekyll, which drops folders starting with "_" (the app's _expo/).
  writeFileSync(join(resolve(site), '.nojekyll'), '');
  console.log(`Copied to ${dest} (and 404.html, .nojekyll at the site root)`);
}

// -----------------------------------------------------------------------------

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
  if (slug) location.replace('${baseUrl}/' + slug[1] + location.search);
  else document.addEventListener('DOMContentLoaded', function () {
    document.title = 'Page not found \u00b7 Pahun';
    document.body.innerHTML = '<div style="font:16px/1.5 system-ui,sans-serif;text-align:center;padding:80px 24px;color:#26221E;background:#F7F5F0;height:100%;box-sizing:border-box">' +
      '<h1 style="font-weight:600;margin:0 0 8px">Page not found</h1><p style="margin:0 0 20px">This page isn\u2019t on pahun.in.</p>' +
      '<a href="/" style="color:#B83A24;font-weight:600;text-decoration:none">Go to the home page</a></div>';
  });
}`;
}

function FRAME_CSS() {
  return `
      html.pahun-desktop, html.pahun-desktop body { height: 100%; margin: 0; overflow: hidden; }
      html.pahun-desktop body { background: #EFECE4; font-family: Inter, system-ui, -apple-system, 'Segoe UI', sans-serif; color: #26221E; }
      .pf-wrap { height: 100%; display: flex; align-items: center; justify-content: center; gap: 72px; padding: 24px; box-sizing: border-box; }
      .pf-side { max-width: 300px; }
      .pf-side img { width: 150px; height: auto; display: block; margin-bottom: 20px; }
      .pf-side h1 { font: 600 30px/1.2 Fraunces, Georgia, serif; margin: 0 0 12px; }
      .pf-side p { font-size: 15px; line-height: 1.55; margin: 0 0 18px; color: #5A534C; }
      .pf-side a { color: #B83A24; font-weight: 600; text-decoration: none; font-size: 14px; }
      .pf-side a:hover { text-decoration: underline; }
      .pf-phone { position: relative; flex: none; background: #1E1B18; border-radius: 54px; padding: 12px;
        box-shadow: 0 30px 70px rgba(38,34,30,.28), 0 0 0 1px rgba(38,34,30,.4) inset; }
      .pf-screen { width: 100%; height: 100%; border: 0; border-radius: 42px; background: #F7F5F0; display: block; }
      @media (max-width: 980px) { .pf-side { display: none; } }`;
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
      '<p>This is the Pahun app. Tap around the phone to explore crafts, artisans and melas. On your phone, open <b>pahun.in/app</b> to use it full screen and add it to your home screen.</p>' +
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
