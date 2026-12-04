import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine({
    allowedHosts: [
        'localhost',
        'sombradastocas.pt',
        'www.sombradastocas.pt',
        '*.vercel.app',
    ],
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.get('/sitemap.xml', async (_req, res) => {
    const baseUrl = 'https://www.sombradastocas.pt';

    // 1. Páginas estáticas principais
    const staticUrls = [
        { loc: '/blog', priority: '1.0', changefreq: 'weekly' },
        { loc: '/sobre', priority: '0.7', changefreq: 'monthly' },
        { loc: '/loja', priority: '0.9', changefreq: 'weekly' },
        { loc: '/loja/contactos', priority: '0.5', changefreq: 'monthly' },
        { loc: '/loja/envios-devolucoes', priority: '0.4', changefreq: 'monthly' },
        { loc: '/loja/termos-condicoes', priority: '0.3', changefreq: 'yearly' },
    ];

    // 2. Artigos do blog (opcional: podes ir buscar os slugs à tua API ou ficheiro JSON)
    // Exemplo se vierem de uma API:
    let blogUrls: { loc: string; priority: string; changefreq: string }[] = [];
    /*
    try {
      const response = await fetch('https://tua-api.pt/api/blog');
      const posts = await response.json();
      blogUrls = posts.map((post: any) => ({
        loc: `/blog/${post.slug}`,
        priority: '0.8',
        changefreq: 'monthly',
      }));
    } catch (e) {
      console.error('Erro ao carregar posts para o sitemap:', e);
    }
    */

    const allUrls = [...staticUrls, ...blogUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
        .map(
            (u) => `  <url>
    <loc>${baseUrl}${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
        )
        .join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
});
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
