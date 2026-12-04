/**
 * Google Analytics 4. Loaded only when the site config carries a measurement
 * id, and kept as an external module so the Content-Security-Policy can stay
 * free of inline scripts. The gtag library is injected from Google's host,
 * which the CSP allows explicitly.
 *
 * The library (about 150 KB, two long tasks while it starts) is not needed to
 * render the page, so it loads at the visitor's first sign of activity: a
 * scroll, tap, click, key, mouse movement or wheel. The config and page view
 * are queued in dataLayer straight away and sent when it arrives, with the
 * visit's real start time.
 *
 * Trade-off, chosen on purpose (2026-12-04): a visit with no activity at all
 * is not counted. A timer fallback was tried, but the homepage's continuous
 * animations keep Lighthouse recording, so even an 8-second delay put gtag's
 * long tasks into PageSpeed's Total Blocking Time.
 */
import { CFG } from './config.js';

const id = CFG.gaId;

if (id && /^G-[A-Z0-9]+$/.test(id)) {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });

  const EVENTS = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart', 'focusin'];
  const listenerOptions = { passive: true };
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    EVENTS.forEach((e) => removeEventListener(e, load, listenerOptions));
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  };
  EVENTS.forEach((e) => addEventListener(e, load, listenerOptions));
}
