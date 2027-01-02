import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSiteUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    }
  } catch {
    // Ignore malformed override URL
  }
  return '';
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = normalizeSiteUrl(env.VITE_SITE_URL || process.env.VITE_SITE_URL || '');
  const gscVerification = (env.VITE_GSC_VERIFICATION || process.env.VITE_GSC_VERIFICATION || '').trim();

  const productionCsp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://api.github.com",
    "frame-src https://periyannan35.github.io https://gitupx.vercel.app https://pycmind.vercel.app https://blog-mart.vercel.app https://ecommerce-web-theta-three.vercel.app",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "require-trusted-types-for 'script'",
  ].join('; ');

  return {
    // Relative base lets the same dist/ build deploy cleanly to both
    // https://periyannan35.github.io/Periyannan35/ and custom root domains.
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'sync-seo-and-search-console',
        transformIndexHtml(html, ctx) {
          let next = html;
          if (gscVerification) {
            const safeToken = escapeAttr(gscVerification);
            next = next.replace(
              /<meta\s+name="google-site-verification"[^>]*>/i,
              `<meta name="google-site-verification" content="${safeToken}" />`,
            );
          }
          if (siteUrl) {
            const canonicalUrl = `${siteUrl}/`;
            const ogImageUrl = `${siteUrl}/og-preview.jpg`;
            next = next
              .replace(
                /<link\s+rel="canonical"[^>]*>/i,
                `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
              )
              .replace(
                /<meta\s+property="og:url"[^>]*>/i,
                `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
              )
              .replace(
                /<meta\s+property="og:image"[^>]*>/i,
                `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"[^>]*>/i,
                `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`,
              );
          }
          // Inject strict CSP meta tag in production builds only so Vite dev server inline HMR preamble stays unaffected
          if (!ctx.server && !/http-equiv="Content-Security-Policy"/i.test(next)) {
            next = next.replace(
              /<meta\s+name="referrer"[^>]*>/i,
              (match) =>
                `${match}\n    <meta http-equiv="Content-Security-Policy" content="${productionCsp}" />`,
            );
          }
          return next;
        },
        closeBundle(error?: Error): void {
          if (error || !siteUrl) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          const today = new Date().toISOString().slice(0, 10);
          const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeXml(`${siteUrl}/`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

          const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
