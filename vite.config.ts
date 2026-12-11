import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { TEMPLATES, TEMPLATE_ORDER } from './src/lib/presets';
import type { TemplateId } from './src/types';

const root = process.cwd();
const page = (...parts: string[]) => resolve(root, ...parts);

/**
 * Canonical origin for canonical tags, Open Graph URLs and the sitemap.
 * Override at deploy time with SITE_URL=https://your-domain.com npm run build.
 */
const SITE_URL = (process.env.SITE_URL ?? 'https://snapmotion-studio.pages.dev').replace(/\/+$/, '');

const SITEMAP_PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about/', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact/', changefreq: 'yearly', priority: '0.5' },
  { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms/', changefreq: 'yearly', priority: '0.3' },
  { path: '/cookies/', changefreq: 'yearly', priority: '0.3' },
  { path: '/disclaimer/', changefreq: 'yearly', priority: '0.3' }
];

function robotsTxt() {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n');
}

function sitemapXml() {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = SITEMAP_PAGES.map(
    (entry) => `  <url>
    <loc>${SITE_URL}${entry.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

/** Escapes text that is injected into the static HTML shell. */
function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Builds the homepage template library from the same metadata the studio uses,
 * grouped by TEMPLATES[id].group. Keeps the crawlable HTML in sync with the app.
 */
function templateLibraryHtml() {
  const groups = new Map<string, TemplateId[]>();
  for (const id of TEMPLATE_ORDER) {
    const group = TEMPLATES[id].group;
    const ids = groups.get(group) ?? [];
    ids.push(id);
    groups.set(group, ids);
  }

  return `<div class="mt-12 space-y-10">
${[...groups]
    .map(
      ([group, ids], index) => `          <div class="${index === 0 ? '' : 'border-t border-hairline pt-8'}">
            <div class="flex items-baseline justify-between gap-3">
              <h3 class="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-mute">${escapeHtml(group)}</h3>
              <span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">${ids.length} graphics</span>
            </div>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
${ids
  .map((id) => {
    const meta = TEMPLATES[id];
    return `              <a href="/?template=${id}" class="group flex flex-col rounded-card border border-hairline bg-elevated p-5 transition-colors hover:border-faint">
                <h4 class="text-[13.5px] font-semibold text-ink">${escapeHtml(meta.label)}</h4>
                <p class="mt-2.5 text-[12.5px] leading-6 text-body">${escapeHtml(meta.description)}</p>
              </a>`;
  })
  .join('\n')}
            </div>
          </div>`
    )
    .join('\n')}
        </div>`;
}

/** Injects the shared site header/footer into every static HTML page. */
function sitePartials(): Plugin {
  const read = (file: string) => readFileSync(resolve(root, 'src', 'partials', file), 'utf8');

  return {
    name: 'snapmotion-site-partials',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', SITE_URL)
        .replace('</head>', `    ${read('theme-init.html')}  </head>`)
        .replace('<!--SITE_HEADER-->', read('site-header.html'))
        .replace('<!--SITE_FOOTER-->', read('site-footer.html'))
        .replace('<!--TEMPLATE_LIBRARY-->', templateLibraryHtml());
    },
    configureServer(server) {
      // Serve /about/ from /about/index.html during development (MPA mode).
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url !== '/' && /\/$/.test(req.url)) {
          const [pathname, query = ''] = req.url.split('?');
          const candidate = resolve(root, `.${pathname}index.html`);
          if (existsSync(candidate)) {
            req.url = `${pathname}index.html${query ? `?${query}` : ''}`;
          }
        }
        next();
      });

      // Generated rather than kept in public/, so the domain lives in one place.
      server.middlewares.use((req, res, next) => {
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(robotsTxt());
          return;
        }
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(sitemapXml());
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() });
    }
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), sitePartials()],
  server: {
    port: 5173
  },
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        about: page('about', 'index.html'),
        contact: page('contact', 'index.html'),
        privacy: page('privacy', 'index.html'),
        terms: page('terms', 'index.html'),
        cookies: page('cookies', 'index.html'),
        disclaimer: page('disclaimer', 'index.html'),
        notFound: page('404.html')
      }
    }
  }
});
