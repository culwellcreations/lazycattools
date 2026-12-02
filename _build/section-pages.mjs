// Shared builder for a section of generated tool pages (Word Games, File & Image Tools).
// Each section has a list module (slug, name, card, llms, icon, priority), a page
// module per tool in _build/<dir>/<slug>.mjs, and a tool.js in /<dir>/<slug>/.
// It writes the pages, the "More …" block on each, the homepage cards and the
// llms.txt block (both between <marker>:start/end comments).
// Script and style links carry a content hash, so there are no versions to bump.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://lazycattools.com';
const CSS_SITE = '/assets/css/site.css?v=7';
const CSS_TOOL = '/assets/css/tool.css?v=1';
export const JS_RAND = '/assets/js/rand.js?v=1';
// The "save to your home screen" tip, on tools people come back to (homeTip: true).
export const JS_HOME_TIP = '/assets/js/home-tip.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (html) => String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
export const hash = (file) => createHash('sha1').update(readFileSync(join(ROOT, file))).digest('hex').slice(0, 8);
export const hashed = (path) => `${path}?v=${hash(path.replace(/^\//, ''))}`;

// Breadcrumbs for a tool page: Home › Section › Tool. The section links to its
// part of the homepage. Returns the visible trail and its BreadcrumbList data.
export function breadcrumbs(sectionName, sectionAnchor, toolName, toolPath) {
  const html = `    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/#${sectionAnchor}">${esc(sectionName)}</a></li><li aria-current="page">${esc(toolName)}</li></ol></nav>`;
  const ld = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: sectionName, item: `${SITE}/#${sectionAnchor}` },
      { '@type': 'ListItem', position: 3, name: toolName, item: `${SITE}${toolPath}` },
    ],
  };
  return { html, ld };
}

export function replaceBlock(text, name, body, file) {
  const re = new RegExp(`(<!-- ${name}:start[^>]*-->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(text)) throw new Error(`${file}: missing ${name}:start/end markers`);
  return text.replace(re, `$1\n${body}\n$2`);
}

const HEADER = `  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="site-header-inner">
      <a href="/" class="site-logo" aria-label="Lazy Cat Tools home">
        <img class="site-logo-icon" src="/assets/images/lazy-cat.png" width="32" height="40" alt="" aria-hidden="true">
        <span class="site-logo-text">Lazy Cat Tools</span>
      </a>
      <nav class="site-nav" aria-label="Main">
        <a href="/#tools">Tools</a>
        <a href="/kitchen/">Kitchen</a>
        <a href="/pages/about/">About</a>
        <a href="/pages/contact/">Contact</a>
      </nav>
    </div>
  </header>`;

const FOOTER = `  <!-- Ad Slot: Bottom Banner -->
  <div class="ad-slot ad-bottom" aria-hidden="true">
    <!-- AdSense code goes here -->
  </div>

  <footer class="site-footer">
    <div class="footer-cat-wrap" aria-hidden="true">
      <img class="footer-cat-peek" src="/assets/images/lazy-cat.png" width="64" height="32" alt="" aria-hidden="true">
    </div>
    <div class="site-footer-inner">
      <p>© 2026 Lazy Cat Tools</p>
      <nav class="footer-nav" aria-label="Footer navigation">
        <a href="/pages/about/">About</a>
        <a href="/pages/contact/">Contact</a>
        <a href="/pages/privacy/">Privacy</a>
        <a href="/pages/terms/">Terms</a>
        <a href="https://buymeacoffee.com/culwellcreations" target="_blank" rel="noopener noreferrer">Buy me a Diet Coke</a>
      </nav>
    </div>
  </footer>`;

const ARROW = `<svg class="tool-card-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>`;

/**
 * @param {object} s
 * @param {string} s.marker      marker name, also the folder: 'word-games'
 * @param {Array}  s.list        tools in homepage order
 * @param {string} s.moreHeading "More word games"
 * @param {string} s.llmsHeading "Word Games"
 * @param {string} s.builder     the calling script, named in the generated-file comment
 * @param {string[]} s.css       extra stylesheet paths (hashed)
 * @param {(t) => string[]} s.scripts  script paths for a tool, before its tool.js (hashed)
 * @param {(s: string) => string} [s.fill]  placeholder filler for page text
 */
export async function buildSection(s) {
  const fill = s.fill || ((x) => String(x));
  const url = (t) => `/${s.marker}/${t.slug}/`;

  function moreBlock(currentSlug) {
    const items = s.list.filter((t) => t.slug !== currentSlug)
      .map((t) => `        <li><a href="${url(t)}">${esc(t.name)}</a></li>`).join('\n');
    return `  <nav class="more-tools" aria-labelledby="more-tools-heading">
    <div class="more-tools-inner">
      <h2 id="more-tools-heading">${esc(s.moreHeading)}</h2>
      <ul>
${items}
        <li><a href="/#${s.marker}">All free tools</a></li>
      </ul>
    </div>
  </nav>`;
  }

  function page(t, c) {
    const full = SITE + url(t);
    const trail = breadcrumbs(s.llmsHeading, s.marker, t.name, url(t));
    const faq = c.faq.map(([q, a]) => [q, fill(a)]);
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          name: t.name,
          url: full,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: c.description,
          provider: { '@type': 'Organization', name: 'Lazy Cat Tools', url: SITE },
        },
        {
          '@type': 'FAQPage',
          mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })),
        },
        trail.ld,
      ],
    };
    const faqHtml = faq.map(([q, a], i) => `      <details${i === 0 ? ' open' : ''}>
        <summary>${esc(q)}</summary>
        <p>${a}</p>
      </details>`).join('\n\n');
    const scripts = [JS_RAND, ...s.scripts(t).map(hashed), `tool.js?v=${hash(`${s.marker}/${t.slug}/tool.js`)}`];
    if (c.homeTip) scripts.push(hashed(JS_HOME_TIP));

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Generated by _build/${s.builder} from _build/${s.marker}/${t.slug}.mjs. Edit those, not this file. -->
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-NBCK7DP1KN"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-NBCK7DP1KN');
  </script>
  <!-- Google AdSense -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2241687723515076" crossorigin="anonymous"></script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(c.title)}</title>
  <meta name="description" content="${esc(c.description)}">
  <meta property="og:title" content="${esc(t.name)} | Lazy Cat Tools">
  <meta property="og:description" content="${esc(c.ogDescription || c.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${full}">
  <meta property="og:image" content="${SITE}/assets/images/og-default.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(t.name)} | Lazy Cat Tools">
  <meta name="twitter:description" content="${esc(c.ogDescription || c.description)}">
  <meta name="twitter:image" content="${SITE}/assets/images/og-default.png">
  <link rel="canonical" href="${full}">
  <link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${CSS_SITE}">
  <link rel="stylesheet" href="${CSS_TOOL}">
${s.css.map((p) => `  <link rel="stylesheet" href="${hashed(p)}">`).join('\n')}
  <script type="application/ld+json">
${JSON.stringify(ld, null, 2).replace(/^/gm, '  ')}
  </script>
</head>
<body>

${HEADER}


  <main id="main-content" class="tool-main">

${trail.html}

    <div class="tool-header">
      <h1>${esc(c.h1 || t.name)}</h1>
      <p class="tool-intro">${fill(c.intro)}</p>
    </div>

    <div class="tool-card">
${fill(c.tool).trim().replace(/^/gm, '      ')}
    </div>

  </main>

  <!-- Ad Slot: Below Tool -->
  <div class="ad-slot ad-mid" aria-hidden="true">
    <!-- AdSense code goes here -->
  </div>

  <section class="faq-section" aria-label="About the ${esc(t.name.toLowerCase())}">
    <div class="faq-inner">
${fill(c.content).trim().replace(/^/gm, '      ')}

      <h2>Frequently Asked Questions</h2>

${faqHtml}
    </div>
  </section>

  <!-- ${s.marker}:start (generated by _build/${s.builder}) -->
${moreBlock(t.slug)}
  <!-- ${s.marker}:end -->

${FOOTER}

${scripts.map((x) => `  <script src="${x}"></script>`).join('\n')}
</body>
</html>
`;
  }

  let built = 0;
  for (const t of s.list) {
    const file = join(ROOT, '_build', s.marker, `${t.slug}.mjs`);
    if (!existsSync(file)) { console.warn(`! ${t.slug}: no ${t.slug}.mjs yet, page not built`); continue; }
    const mod = await import(pathToFileURL(file).href);
    const dir = join(ROOT, s.marker, t.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), page(t, mod.default));
    built++;
  }

  const cards = s.list.map((t) => `        <a href="${url(t)}" class="tool-card-link">
          <div class="tool-card-icon" aria-hidden="true">
            ${t.icon}
          </div>
          <h3>${esc(t.name)}</h3>
          <p>${esc(t.card)}</p>
          <div class="tool-card-footer">
            <span class="tool-card-tag">Free</span>
            ${ARROW}
          </div>
        </a>`).join('\n\n');
  const home = join(ROOT, 'index.html');
  writeFileSync(home, replaceBlock(readFileSync(home, 'utf8'), s.marker, cards, home));

  const llmsFile = join(ROOT, 'llms.txt');
  const llmsList = `## ${s.llmsHeading}

${s.list.map((t) => `- [${t.name}](${SITE}${url(t)}): ${fill(t.llms)}`).join('\n\n')}`;
  writeFileSync(llmsFile, replaceBlock(readFileSync(llmsFile, 'utf8'), s.marker, llmsList, llmsFile));

  return built;
}
