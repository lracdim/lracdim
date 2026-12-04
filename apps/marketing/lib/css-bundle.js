/**
 * Stylesheet bundling for the build: concatenates the site's stylesheets in
 * order and minifies them conservatively, so every page loads one
 * render-blocking file (site.css) instead of four, and fewer bytes.
 *
 * The minifier only removes comments and whitespace that cannot matter:
 * - strings ('…', "…") and url(…) are copied untouched;
 * - runs of whitespace become one space;
 * - that space is dropped next to { } ; , and after ':' — never before ':'
 *   (".a :hover" and ".a:hover" differ) and never around + - * / (calc());
 * - the last ';' before '}' goes.
 * It does not rename, merge or reorder anything.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DROP_AROUND = new Set(['{', '}', ';', ',']);

export function minifyCss(css) {
  let out = '';
  let pendingSpace = false;
  const flushSpace = (next) => {
    if (!pendingSpace) return;
    pendingSpace = false;
    const prev = out[out.length - 1];
    if (!prev || DROP_AROUND.has(prev) || prev === ':' || prev === '(' || DROP_AROUND.has(next) || next === ')') return;
    out += ' ';
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    // Comments.
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 1;
      pendingSpace = true;
      continue;
    }
    // Strings, copied verbatim with their escapes.
    if (c === '"' || c === "'") {
      flushSpace(c);
      let j = i + 1;
      while (j < css.length && css[j] !== c) j += css[j] === '\\' ? 2 : 1;
      out += css.slice(i, j + 1);
      i = j;
      continue;
    }
    // url(...) without quotes, copied verbatim.
    if ((c === 'u' || c === 'U') && /^url\(/i.test(css.slice(i, i + 4)) && !/["']/.test(css.slice(i + 4).trimStart()[0] || '')) {
      flushSpace(c);
      const end = css.indexOf(')', i);
      const stop = end === -1 ? css.length - 1 : end;
      out += css.slice(i, stop + 1);
      i = stop;
      continue;
    }
    if (/\s/.test(c)) {
      pendingSpace = true;
      continue;
    }
    if (c === '}' && out[out.length - 1] === ';') out = out.slice(0, -1);
    flushSpace(c);
    if (c === '}' && out[out.length - 1] === ';') out = out.slice(0, -1);
    out += c;
  }
  return out.trim();
}

/** The named files from `dir`, in order, each minified; one line per file. */
export function bundleCss(dir, files) {
  return files
    .map((f) => `/* ${f} */\n${minifyCss(readFileSync(join(dir, f), 'utf8'))}`)
    .join('\n');
}
