import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { copyFileSync } from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import { canShowUnpublished } from './src/config/unpublished';
import { resolveAboutPage } from './src/content/about-page-source';
import { resolveHomeSections } from './src/content/home-gated-sections';
import { resolveCasePages } from './src/content/case-page-sources';
import { resolvePodPages } from './src/content/pod-page-sources';
import { resolveTeamPages } from './src/content/team-page-sources';
import { resolveTrustPage } from './src/content/trust-page-source';

const copyDotfiles = {
  name: 'copy-dotfiles',
  closeBundle() {
    copyFileSync(
      path.resolve(__dirname, 'public/.htaccess'),
      path.resolve(__dirname, 'dist/.htaccess')
    );
  },
};

// The blog admin is its own page (admin.html), so Supabase and the editor
// never load on the public site. In dev, serve it for /admin and every
// sub-path, as .htaccess does in production.
const adminDevFallback: Plugin = {
  name: 'admin-dev-fallback',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url && /^\/admin(\/[^.]*)?(\?.*)?$/.test(req.url)) req.url = '/admin.html';
      next();
    });
  },
};

// The website forms post to /api/send-form and /api/check-email, Vercel
// functions in production (api/*.ts). In dev, run the same handlers here.
const formApiDev: Plugin = {
  name: 'form-api-dev',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const route = req.url?.match(/^\/api\/(send-form|check-email)(?:\?|$)/)?.[1];
      if (!route) return next();
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
        const request = new Request(`http://localhost${req.url ?? ''}`, {
          method: req.method,
          headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        });
        const mod = await server.ssrLoadModule(`/api/${route}.ts`);
        const handler = req.method === 'POST' ? mod.POST : undefined;
        const response: Response = handler ? await handler(request) : new Response('Method not allowed', { status: 405 });
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch (err) {
        console.error('form-api-dev:', err);
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: 'Dev form API failed' }));
      }
    });
  },
};

export default defineConfig(({ command, isSsrBuild, mode }) => {
  // Server-only secrets for the dev form API (never exposed: no VITE_ prefix)
  const env = loadEnv(mode, process.cwd(), '');
  const serverEnv = [
    'RESEND_API_KEY', 'RESEND_API_URL', 'FORM_TO_EMAIL', 'ABSTRACT_API_KEY', 'ABSTRACT_API_URL',
    // api/_store.ts saves submissions from the server
    'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY',
  ];
  for (const key of serverEnv) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
  }

  // Local review switch; dev server only, ignored by every build
  const showUnpublished = canShowUnpublished(command, process.env);
  if (showUnpublished) console.warn('SHOW_UNPUBLISHED=1: unpublished content is shown. Local review only.');
  else if (process.env.SHOW_UNPUBLISHED) console.warn('SHOW_UNPUBLISHED is ignored: it must be 1, and it only works in the local dev server (npm run dev).');

  return {
    base: '/',
    // /staging/* pages: built locally and on preview deploys, never in production
    define: {
      __STAGING_PAGES__: JSON.stringify(process.env.VERCEL_ENV !== 'production'),
      __SHOW_UNPUBLISHED__: JSON.stringify(showUnpublished),
      // Only what may be shown, so hidden copy never reaches the public JavaScript
      __HOME_GATED__: JSON.stringify(resolveHomeSections(showUnpublished)),
      __POD_PAGES__: JSON.stringify(resolvePodPages(showUnpublished)),
      __CASE_PAGES__: JSON.stringify(resolveCasePages(showUnpublished)),
      __ABOUT_PAGE__: JSON.stringify(resolveAboutPage(showUnpublished)),
      __TEAM_PAGES__: JSON.stringify(resolveTeamPages(showUnpublished)),
      __TRUST_PAGE__: JSON.stringify(resolveTrustPage(showUnpublished)),
    },
    plugins: [react(), tailwindcss(), copyDotfiles, adminDevFallback, formApiDev],
    resolve: {
      alias: {
        '@admin': path.resolve(__dirname, 'src/admin'),
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: isSsrBuild
      ? undefined
      : {
          rollupOptions: {
            input: {
              main: path.resolve(__dirname, 'index.html'),
              admin: path.resolve(__dirname, 'admin.html'),
            },
          },
        },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Serve index.html for all non-asset paths so React Router handles routing
      historyApiFallback: true,
    },
  };
});
