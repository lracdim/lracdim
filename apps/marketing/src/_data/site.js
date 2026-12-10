export default {
  name: 'LRACDIMENSION',
  shortName: 'LRACDIM',
  owner: 'John Carl Dimatulac',
  initials: 'J.C.D',
  role: 'Full-Stack Web Developer · WordPress & Automation Engineer',
  /* Homepage <title>. Kept under 60 characters so search results do not truncate it. */
  homeTitle: 'LRACDIMENSION — Web Developer & Automation Engineer',
  location: 'Sta. Rosa, Laguna, Philippines',
  /* The address visitors land on. lracdimension.vercel.app and the bare
     domain redirect here, so canonical tags, the sitemap and structured data
     must name this one. */
  url: 'https://www.lracdimension.online',
  description:
    'LRACDIMENSION is the engineering environment of John Carl Dimatulac: web systems, automation, and the tools behind them. Work, Vector, Signal, Forge, and Labs are working dimensions, not pages.',
  /* Public addresses, both Titan mailboxes on the domain. `email` is John's own (footer, résumé,
     privacy notice, the Vector report); `inquiryEmail` is the one the "Start a project" form offers.
     Never put a personal Gmail address here: everything below is published. */
  email: 'john@lracdimension.online',
  inquiryEmail: 'hello@lracdimension.online',

  /* Public résumé (PDF). Leave empty until a version without personal data
     and references is exported; the link is hidden while empty. */
  resumeUrl: '/assets/resume/John-Carl-Dimatulac-Resume.pdf',
  portrait: '/assets/img/brand/portrait-1200.jpg',

  /* ------------------------------------------------------------------
     Runtime integrations. Both are optional; the site degrades honestly
     when they are empty.

     scanEndpoint — URL of the deployed Cloudflare Worker in workers/scan/.
       When set, "Analyze my website" fetches the prospect's real HTML
       through it and reports a LIVE scan. When empty, it falls back to the
       modelled profile and says so in the report.

     leadWebhook — an n8n Webhook node URL (or any endpoint accepting JSON
       POST). Every diagnostic request and every project-intake submission is sent
       here as { source, ...fields, submittedAt, page }. When empty,
       submissions are kept in localStorage and the UI says a human will
       not see them yet.
     ------------------------------------------------------------------ */
  // Backend API origin (FastAPI). Set LRACDIM_API_BASE at build time on Vercel.
  // Locally it defaults to the dev API so the dimensions work end to end.
  apiBase: process.env.LRACDIM_API_BASE || (process.env.VERCEL ? '' : 'http://localhost:8000'),
  scanEndpoint: '',
  /* Google Analytics 4 measurement id (G-XXXXXXXXXX). Set LRACDIM_GA_ID on Vercel; empty means no tag is loaded. */
  gaId: process.env.LRACDIM_GA_ID || '',
  /* Plerdy (heatmaps and session replay). Both values come from the snippet in Plerdy's dashboard:
     _site_hash_code and _suid. They are public (they appear in every page), so they live here, not in a
     secret. Empty means Plerdy is not loaded and the privacy notice does not mention it. */
  plerdyHash: '9def9de8f710d30b363965a7580f8878',
  plerdySuid: '84601',
  leadWebhook: '',
  /* Cloudflare Turnstile site key (public) for the Vector report form. Set LRACDIM_TURNSTILE_SITE_KEY on
     Vercel once the widget exists; empty means no widget is shown. The Worker's TURNSTILE_SECRET is the
     other half, and only the Worker can verify a token. */
  turnstileSiteKey: process.env.LRACDIM_TURNSTILE_SITE_KEY || '',

  /* Public profiles. Only entries with a real URL are rendered. */
  social: [
    { label: 'GitHub', href: '' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/carl-dimatulac/' },
    { label: 'Email', href: 'mailto:john@lracdimension.online' }
  ],

  // Primary navigation is the five Dimensions (see _data/dimensions.js).
  // `nav` is kept for any template that still reads it.
  nav: [
    { label: 'Work', href: '/work/' },
    { label: 'Vector', href: '/vector/' },
    { label: 'Signal', href: '/signal/' },
    { label: 'Forge', href: '/forge/' },
    { label: 'Labs', href: '/labs/' }
  ],

  /* Opens the project-intake modal (assets/js/start-modal.js). The href is the fallback for a new tab
     or a shared link: landing on /#start opens the same modal. It is a fragment, not a query, so search
     engines never see a second URL for the home page (/?start=1 was reported as a duplicate). */
  cta: { label: 'Hire me', href: '/#start' },

  /* Secondary and experimental destinations live in the footer only. */
  footerLinks: [
    { label: 'Services', href: '/services/' },
    { label: 'Process', href: '/process/' },
    { label: 'Resume', href: '/resume/' },
    { label: 'Clinic demo template', href: '/demos/clinic/' },
    { label: 'Industry blueprints', href: '/services/#sectors' },
    { label: 'Privacy', href: '/privacy/' }
  ]
};
