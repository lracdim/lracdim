import { syncContent } from './lib/content-sync.js';
import { bundleCss } from './lib/css-bundle.js';

export default function (eleventyConfig) {
  // The Git-backed CMS lives in /content at the repository root. Mirror it
  // into the input directory before every build and on every watch pass.
  syncContent({ quiet: true });
  eleventyConfig.on('eleventy.before', () => syncContent({ quiet: true }));
  eleventyConfig.addWatchTarget('../../content/');
  // Self-host runtime dependencies.
  eleventyConfig.addPassthroughCopy({ 'node_modules/three/build/three.module.js': 'assets/vendor/three/three.module.js' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/three/build/three.core.js': 'assets/vendor/three/three.core.js' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource/archivo/files/archivo-latin-400-normal.woff2': 'assets/fonts/archivo-400.woff2' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource/archivo/files/archivo-latin-600-normal.woff2': 'assets/fonts/archivo-600.woff2' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2': 'assets/fonts/mono-400.woff2' });
  // DM Sans (variable) — the redesign's typeface.
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2': 'assets/fonts/dm-sans-latin.woff2' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-ext-wght-normal.woff2': 'assets/fonts/dm-sans-latin-ext.woff2' });
  // Pass static assets straight through.
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });
  eleventyConfig.addWatchTarget('src/assets');

  // Demo template assets. Each demo owns assets/demos/<slug>/ and nothing
  // outside it — theme CSS and app JS are loaded only by layouts/demo.njk.
  eleventyConfig.addPassthroughCopy({ 'src/assets/demos': 'assets/demos' });

  // Root favicon: search engines request /favicon.ico directly.
  eleventyConfig.addPassthroughCopy({ 'src/assets/img/brand/favicon.ico': 'favicon.ico' });

  // Minified stylesheet bundles, rendered by src/assets-css-*.njk:
  // {% cssBundle "main.css", "ui.css" %} → the files from src/assets/css, in order.
  eleventyConfig.addShortcode('cssBundle', (...files) => bundleCss('src/assets/css', files));

  // Cloudflare Pages / Netlify platform files.
  eleventyConfig.addPassthroughCopy({ 'src/_headers': '_headers' });
  eleventyConfig.addPassthroughCopy({ 'src/_redirects': '_redirects' });
  eleventyConfig.addWatchTarget('src/assets/demos');

  // Zero-pad an index into a section marker: 0 -> "01"
  eleventyConfig.addFilter('pad', (n, width = 2) =>
    String(Number(n) + 1).padStart(width, '0')
  );

  // Slugify for anchors/ids.
  eleventyConfig.addFilter('slug', (str) =>
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );

  eleventyConfig.addFilter('year', () => new Date().getFullYear());

  eleventyConfig.addFilter('date_iso', (d) => new Date(d).toISOString());

  // Minutes to read at ~220 wpm, minimum 1. Strips tags and front matter.
  eleventyConfig.addFilter('reading_time', (html) => {
    const words = String(html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
  });
  eleventyConfig.addFilter('word_count', (html) =>
    String(html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
  );

  // "9 September 2026" for article dates.
  eleventyConfig.addFilter('date_long', (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  );

  // First N items of an array — used for card previews.
  eleventyConfig.addFilter('slice_first', (arr, n) =>
    Array.isArray(arr) ? arr.slice(0, n) : []
  );

  eleventyConfig.addFilter('urlencode', (str) => encodeURIComponent(String(str)));

  // Markdown tables in articles: wrap each one and label every cell with its column heading,
  // so on narrow screens a row can stack into a card (see ".prose table" in redesign.css).
  eleventyConfig.addTransform('prose-tables', function (content) {
    if (!String(this.page.inputPath).endsWith('.md') || !String(this.page.outputPath).endsWith('.html') || !content.includes('<table>')) return content;
    return content.replace(/<table>([\s\S]*?)<\/table>/g, (whole, inner) => {
      const heads = [...inner.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/"/g, '&quot;').trim());
      const labelled = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, cells) => {
        let i = 0;
        return `<tr>${cells.replace(/<td([^>]*)>/g, (m, attrs) => `<td${attrs} data-label="${heads[i++] || ''}">`)}</tr>`;
      });
      return `<div class="prose-table"><table>${labelled}</table></div>`;
    });
  });

  // Only the industry fields the Bottleneck Finder shows, to keep its page payload small.
  eleventyConfig.addFilter('dg_industries', (list) =>
    (list || []).map((i) => ({ slug: i.slug, name: i.name, tagline: i.tagline, leaks: i.leaks, firstBuild: i.firstBuild, metrics: i.metrics }))
  );

  // Serialize a data object into a <script type="application/json"> payload.
  // Used to hand a demo's clinic.json to its client-side app without a fetch.
  eleventyConfig.addFilter('faq_entities', (faq) => (faq || []).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })));
  eleventyConfig.addFilter('json', (value) =>
    JSON.stringify(value == null ? null : value).replace(/</g, '\\u003c')
  );

  /**
   * collections.demoTemplates
   *
   * Every page inside src/demos/<slug>/ is tagged "demo" by its directory data
   * file, so getFilteredByTag('demo') returns all of a demo's pages. The
   * catalogue wants one entry per TEMPLATE, so this keeps only each demo's
   * root page — the one whose URL is exactly /demos/<slug>/.
   *
   * Adding a new template therefore requires no catalogue edit: drop in a
   * folder with a demoMeta block and it appears here.
   */
  eleventyConfig.addCollection('demoTemplates', (collectionApi) =>
    collectionApi
      .getFilteredByTag('demo')
      .filter((item) => {
        const meta = item.data.demoMeta;
        return meta && meta.slug && item.url === `/demos/${meta.slug}/`;
      })
      .sort((a, b) =>
        String(a.data.demoMeta.name).localeCompare(String(b.data.demoMeta.name))
      )
  );

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data'
    },
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    templateFormats: ['njk', 'md', 'html']
  };
}
