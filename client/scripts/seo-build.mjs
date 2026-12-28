import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Privacy, Terms } from '../src/paid-audit/PaidAudit.tsx';

const origin = 'https://cloudsightmail.com';
const pages = JSON.parse(await readFile(new URL('../src/seo/pages.json', import.meta.url), 'utf8'));
const dist = resolve('dist');
const template = await readFile(resolve(dist, 'index.html'), 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
for (const [path, page] of Object.entries(pages)) {
  const url = origin + path;
  const title = escape(page.title);
  const description = escape(page.description);
  const structured = path === '/' ? `<script type="application/ld+json" data-cloudsight-schema>${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${origin}/#organization`, name: 'CloudSight', url: `${origin}/`, logo: `${origin}/cloudsight-logo.png` }, { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: 'CloudSight', publisher: { '@id': `${origin}/#organization` } }] }).replaceAll('<', '\\u003c')}</script>` : '';
  const tags = `<title>${title}</title>\n    <meta name="description" content="${description}" />\n    ${page.noindex ? '<meta name="robots" content="noindex, nofollow" />\n    ' : ''}<link rel="canonical" href="${url}" />\n    <meta property="og:type" content="website" />\n    <meta property="og:site_name" content="CloudSight" />\n    <meta property="og:title" content="${title}" />\n    <meta property="og:description" content="${description}" />\n    <meta property="og:url" content="${url}" />\n    <meta name="twitter:card" content="summary" />\n    <meta name="twitter:title" content="${title}" />\n    <meta name="twitter:description" content="${description}" />\n    ${structured}`;
  const policy = path === '/privacy' ? Privacy : path === '/terms' ? Terms : null;
  const html = template.replace(/<title>.*?<\/title>/s, tags).replace('<div id="root"></div>', policy ? `<div id="root">${renderToStaticMarkup(React.createElement(policy))}</div>` : '<div id="root"></div>');
  const folder = resolve(dist, `.${path}`);
  await mkdir(folder, { recursive: true });
  await writeFile(resolve(folder, 'index.html'), html);
}
// Dedicated, script-free policy documents for external compliance reviewers.
const assets = await readdir(resolve(dist, 'assets'));
const cssFiles = assets.filter(name => /^(?:index|PaidAudit)-.*\.css$/.test(name));
const cssLinks = cssFiles.map(name => `<link rel="stylesheet" href="/assets/${name}" />`).join('\n    ');
for (const [filename, title, component] of [
  ['privacy-policy.html', 'Privacy Policy | CloudSight', Privacy],
  ['terms-of-service.html', 'Terms of Service | CloudSight', Terms]
]) {
  const content = renderToStaticMarkup(React.createElement(component));
  const html = `<!doctype html>\n<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title>\n    ${cssLinks}</head><body>${content}</body></html>\n`;
  await writeFile(resolve(dist, filename), html);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(pages).filter(([, page]) => !page.noindex).map(([path]) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}\n</urlset>\n`;
await writeFile(resolve(dist, 'sitemap.xml'), sitemap);
await writeFile(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
