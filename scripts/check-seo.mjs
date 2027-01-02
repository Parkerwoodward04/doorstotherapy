// Checks the built site (dist/) for SEO problems. Run `npm run build` first, then `npm run check:seo`.
//
//   node scripts/check-seo.mjs [dist] [--base <dist of the main branch>]
//
// With --base, only problems that the base build doesn't have stop the check. Older ones are just counted.
// Links to other sites are tested only with --base, and only the ones the base build doesn't have.
import { lookup } from 'node:dns/promises';
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://doorstotherapy.com';
const TITLE_SUFFIX = ' | Doors to Therapy';
// Our own targets, not Google rules. Google usually cuts titles at around 60 characters.
const TITLE_MAX = 60; // without the site name
const DESCRIPTION_MIN = 140;
const DESCRIPTION_MAX = 160;

const args = process.argv.slice(2);
const baseAt = args.indexOf('--base');
const baseDir = baseAt >= 0 ? args.splice(baseAt, 2)[1] : undefined;
if (baseAt >= 0 && !baseDir) throw new Error('--base needs a folder');
const distDir = args[0] ?? 'dist';

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex, dec, name) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (entities[name.toLowerCase()] ?? all));

/** The attributes of every <name ...> tag in the page. */
function tags(html, name) {
  const tagRe = new RegExp(`<${name}(?=[\\s/>])((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi');
  return [...html.matchAll(tagRe)].map(([, raw]) => {
    const attrs = {};
    for (const [, key, dq, sq, bare] of raw.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) {
      attrs[key.toLowerCase()] = decode(dq ?? sq ?? bare ?? '');
    }
    return attrs;
  });
}

function readPages(dir) {
  const pages = new Map();
  for (const file of readdirSync(dir, { recursive: true }).map((f) => f.replaceAll('\\', '/')).sort()) {
    if (!file.endsWith('.html')) continue;
    const html = readFileSync(join(dir, file), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1');
    const metas = tags(html, 'meta');
    const meta = (name) => metas.find((m) => m.name?.toLowerCase() === name)?.content?.trim() ?? '';
    pages.set('/' + file.replace(/(^|\/)index\.html$/, '$1'), {
      title: decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim(),
      description: meta('description'),
      noindex: /noindex/i.test(meta('robots')),
      links: [...tags(html, 'a').map((a) => a.href), ...tags(html, 'img').map((i) => i.src)].filter((l) => l !== undefined),
      ids: new Set([...html.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)].map((m) => decode(m[1] ?? m[2] ?? m[3]))),
    });
  }
  if (!pages.size) throw new Error(`No pages found in ${dir}. Run the build first.`);
  return pages;
}

/** Returns the problems in a build, plus every link to another site and the page it is on. */
function inspect(dir) {
  const pages = readPages(dir);
  const problems = [];
  const external = new Map();
  // `key` decides whether the base build has the same problem.
  const add = (page, rule, message, detail = '') => problems.push({ page, rule, message, key: [rule, page, detail].join('\n') });

  const seen = { title: new Map(), description: new Map() };
  for (const [path, page] of pages) {
    for (const href of new Set(page.links)) {
      let url;
      try {
        url = new URL(href, SITE + path);
      } catch {
        add(path, 'Broken link', `"${href}" isn't a valid address.`, href);
        continue;
      }
      if (!/^https?:$/.test(url.protocol)) continue;
      if (url.origin !== SITE) {
        url.hash = '';
        if (!external.has(url.href)) external.set(url.href, path);
        continue;
      }
      let target;
      let hash;
      try {
        target = decodeURIComponent(url.pathname);
        hash = decodeURIComponent(url.hash.slice(1));
      } catch {
        add(path, 'Broken link', `"${href}" isn't a valid address.`, href);
        continue;
      }
      const targetPage = pages.get(target) ?? pages.get(target + '/');
      if (!targetPage) {
        const file = join(dir, target);
        if (!existsSync(file) || !statSync(file).isFile()) add(path, 'Broken link', `It links to ${target}, which doesn't exist on the live site.`, target);
      } else if (hash && hash !== 'top' && !targetPage.ids.has(hash)) {
        add(path, 'Broken link', `It links to ${target}#${hash}, but that page has no "${hash}" section.`, target + '#' + hash);
      }
    }

    if (page.noindex) continue; // Google won't show this page, so its title and description don't matter.

    const title = page.title.endsWith(TITLE_SUFFIX) ? page.title.slice(0, -TITLE_SUFFIX.length) : page.title;
    if (!title) add(path, 'Title', 'The title is missing.');
    else if (title.length > TITLE_MAX) add(path, 'Title', `The title is ${title.length} characters. Keep it to ${TITLE_MAX} or fewer: "${title}"`, title);

    const { description } = page;
    if (!description) add(path, 'Description', 'The description is missing.');
    else if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
      add(path, 'Description', `The description is ${description.length} characters. Aim for ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX}.`, description);
    }

    for (const field of ['title', 'description']) {
      if (!page[field]) continue;
      const other = seen[field].get(page[field]);
      if (other) add(path, 'Duplicate', `It has the same ${field} as ${other}.`, field + other);
      else seen[field].set(page[field], path);
    }
  }

  const sitemapFile = join(dir, 'sitemap.xml');
  if (!existsSync(sitemapFile)) add('/sitemap.xml', 'Sitemap', 'The sitemap is missing.');
  else {
    const locs = new Set([...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) => decode(m[1].trim())));
    for (const [path, page] of pages) {
      if (!page.noindex && !locs.has(SITE + path)) add(path, 'Sitemap', "The page isn't in the sitemap. Fixed pages are listed in src/pages/sitemap.xml.ts.");
    }
    for (const loc of locs) {
      const page = loc.startsWith(SITE + '/') ? pages.get(loc.slice(SITE.length)) : undefined;
      if (!page) add(loc, 'Sitemap', "The sitemap lists this address, but the page doesn't exist.");
      else if (page.noindex) add(loc.slice(SITE.length), 'Sitemap', 'The sitemap lists this page, but the page tells Google not to index it.');
    }
  }
  return { pages, problems, external };
}

/** 'broken' only when the other site clearly says so. Many sites turn away automated visitors, which proves nothing. */
async function testLink(url, online) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)' } });
    await res.body?.cancel();
    // FDA sites send automated visitors to an "abuse detection" page that answers 404.
    if (/abuse-detection/.test(res.url)) return { state: 'unknown', why: 'the site turned the checker away' };
    if (res.status === 404 || res.status === 410) return { state: 'broken', why: `the site answered ${res.status}` };
    return res.ok ? { state: 'ok' } : { state: 'unknown', why: `the site answered ${res.status}` };
  } catch (err) {
    if (online && err.cause?.code === 'ENOTFOUND') return { state: 'broken', why: "that web address doesn't exist" };
    return { state: 'unknown', why: 'the site did not answer' };
  }
}

const current = inspect(distDir);
const base = baseDir ? inspect(baseDir) : undefined;
const oldKeys = new Set(base?.problems.map((p) => p.key));
const fresh = current.problems.filter((p) => !oldKeys.has(p.key));
const olderCount = current.problems.length - fresh.length;

const unknown = [];
if (base) {
  const added = [...current.external].filter(([url]) => !base.external.has(url));
  const online = await lookup(new URL(SITE).hostname).then(() => true, () => false);
  const results = await Promise.all(added.map(([url]) => testLink(url, online)));
  results.forEach(({ state, why }, i) => {
    const [url, page] = added[i];
    if (state === 'broken') fresh.push({ page, rule: 'Broken link', message: `It links to ${url}, but ${why}.` });
    if (state === 'unknown') unknown.push({ url, page, why });
  });
}

// The report: in the log, and on GitHub also on the check's summary page and as notes on the pull request.
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const lines = [
  fresh.length
    ? `## SEO check: ${count(fresh.length, base ? 'new problem' : 'problem')} to fix`
    : `## SEO check: no ${base ? 'new ' : ''}problems on ${count(current.pages.size, 'page')}`,
  ...(fresh.length ? [''] : []),
  ...fresh.map((p) => `- **${p.rule}** on ${p.page}: ${p.message}`),
];
if (unknown.length) {
  lines.push('', "These new links couldn't be tested automatically, so open them yourself:", '');
  lines.push(...unknown.map((u) => `- ${u.url} on ${u.page} (${u.why})`));
}
if (olderCount) lines.push('', `${count(olderCount, 'older problem')} already on the live site ${olderCount === 1 ? "doesn't" : "don't"} count against this pull request.`);
console.log(lines.join('\n'));

if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
if (process.env.GITHUB_ACTIONS) {
  const esc = (s) => s.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  for (const p of fresh) {
    // Guides are the pages that change most, so point their notes at the right file.
    const file = `src/content/guides/${p.page.split('/').at(-2)}.md`;
    console.log(`::error ${existsSync(file) ? `file=${file},` : ''}title=SEO check%3A ${p.rule}::${esc(`${p.page} ${p.message}`)}`);
  }
}
process.exitCode = fresh.length ? 1 : 0;
