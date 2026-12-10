/**
 * Plerdy (heatmaps, session replay, UX analytics). Loaded only when the site
 * config carries both halves of the Plerdy site code, the hash and the user id
 * from the snippet in Plerdy's dashboard.
 *
 * Plerdy's own snippet is an inline script; the Content-Security-Policy here
 * forbids inline scripts, so this module does the same work from a file: it
 * sets the two globals the main script reads, then appends main.js from
 * Plerdy's host (allowed in vercel.json's CSP).
 *
 * Like Google Analytics (analytics.js), it waits for the visitor's first sign
 * of activity, so it never lands in PageSpeed's blocking time. Every real
 * visitor moves, scrolls or taps within moments; a visit with no activity at
 * all has no behaviour to record anyway.
 */
import { CFG } from './config.js';

const hash = CFG.plerdyHash;
const suid = Number(CFG.plerdySuid);

if (hash && /^[\w-]{8,80}$/.test(hash) && Number.isInteger(suid) && suid > 0) {
  const EVENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart', 'focusin'];
  const opts = { passive: true };
  let loaded = false;
  // Mirrors Plerdy's snippet (dashboard, December 2026) line for line, minus the inline <script>.
  const load = () => {
    if (loaded || window.__plerdyCode) return;
    loaded = true;
    EVENTS.forEach((e) => removeEventListener(e, load, opts));
    window.__plerdyCode = 1;
    window._protocol = location.protocol === 'https:' ? 'https://' : 'http://';
    window._site_hash_code = hash;
    window._suid = suid;
    const s = document.createElement('script');
    s.async = true;
    s.referrerPolicy = 'strict-origin-when-cross-origin';
    s.src = `https://a.plerdy.com/public/js/click/main.js?v=${Math.random()}`;
    document.head.appendChild(s);
  };
  EVENTS.forEach((e) => addEventListener(e, load, opts));
}
