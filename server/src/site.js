import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { config } from './config.js';
import { asyncHandler } from './utils/errors.js';
import { getPublicContent } from './services/contentService.js';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const jsonScript = (attributes, data) =>
  `<script ${attributes}>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** Search and share tags built from the saved content, so crawlers see them without running JS. */
function renderHead(content) {
  const brand = content.brand.content;
  const contact = content.contact.content;
  const title = escapeHtml(brand.seoTitle);
  const description = escapeHtml(brand.seoDescription);
  const image = brand.shareImageUrl || brand.logoUrl;

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${escapeHtml(config.siteUrl)}/" />`,
    `<link rel="icon" href="${escapeHtml(brand.faviconUrl || brand.logoUrl || '/favicon.svg')}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:url" content="${escapeHtml(config.siteUrl)}/" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    image && `<meta property="og:image" content="${escapeHtml(config.siteUrl + image)}" />`,
    `<meta name="twitter:card" content="${brand.shareImageUrl ? 'summary_large_image' : 'summary'}" />`,
    jsonScript('type="application/ld+json"', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: brand.siteName,
      url: `${config.siteUrl}/`,
      description: brand.seoDescription,
      ...(brand.logoUrl && { logo: config.siteUrl + brand.logoUrl }),
      ...(content.contact.visible && {
        email: contact.email,
        telephone: `+${contact.whatsapp.replace(/\D/g, '')}`,
        address: contact.location,
        sameAs: [contact.facebook, contact.tiktok].filter(Boolean),
      }),
    }),
    jsonScript('id="initial-content" type="application/json"', content),
  ]
    .filter(Boolean)
    .join('\n    ');
}

/** Serves the built client in production. */
export function sitePages() {
  const router = express.Router();
  const template = fs.readFile(path.join(config.clientDist, 'index.html'), 'utf8');
  template.catch(() => console.error('client/dist is missing. Run "npm run build" first.'));

  router.get('/robots.txt', (_req, res) => {
    res
      .type('text/plain')
      .send(`User-agent: *\nDisallow: /admin\nDisallow: /login\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
  });
  router.get('/sitemap.xml', (_req, res) => {
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(config.siteUrl)}/</loc></url></urlset>\n`
      );
  });

  router.use(
    '/assets',
    express.static(path.join(config.clientDist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false })
  );
  router.use(express.static(config.clientDist, { index: false }));

  router.get(
    '*',
    asyncHandler(async (req, res) => {
      let html = await template;
      if (req.path === '/') {
        try {
          const head = renderHead(await getPublicContent());
          html = html.replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head);
        } catch (err) {
          // Without the database, still send the page: it loads the content itself and offers a retry.
          console.error(err);
          res.status(503);
        }
      } else {
        html = html.replace('<!--head-->', '<meta name="robots" content="noindex" />');
      }
      res.set('Cache-Control', 'no-cache').type('html').send(html);
    })
  );
  return router;
}
