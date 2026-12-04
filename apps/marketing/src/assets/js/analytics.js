/**
 * Google Analytics 4. Loaded only when the site config carries a measurement
 * id, and kept as an external module so the Content-Security-Policy can stay
 * free of inline scripts. The gtag library is injected from Google's host,
 * which the CSP allows explicitly.
 *
 * The library (about 150 KB, two long tasks while it starts) is not needed to
 * render the page, so it loads after the page is usable: at the visitor's
 * first interaction, or a few seconds after `load`, whichever comes first.
 * The config and page view are queued in dataLayer straight away, so the
 * visit is still counted with its real start time.
 */
import { CFG } from './config.js';

const id = CFG.gaId;
const IDLE_AFTER_LOAD_MS = 3500;

if (id && /^G-[A-Z0-9]+$/.test(id)) {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });

  const EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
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
  const listenerOptions = { once: true, passive: true };
  EVENTS.forEach((e) => addEventListener(e, load, listenerOptions));

  const later = () => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 2000 }) : load()), IDLE_AFTER_LOAD_MS);
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
}
