import path from 'node:path';
import { createServer } from 'vite';

/** Renders pages through Vite's dev server, as `npm run dev` would, with SHOW_UNPUBLISHED set to `flag`. */
export async function withDevRender(flag: string | undefined, run: (render: (url: string) => string) => void): Promise<void> {
  const saved = { ...process.env };
  for (const key of ['VERCEL', 'VERCEL_ENV', 'CI', 'SHOW_UNPUBLISHED']) delete process.env[key];
  if (flag) process.env.SHOW_UNPUBLISHED = flag;
  const server = await createServer({
    root: path.resolve(import.meta.dirname, '..'),
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  });
  try {
    const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
    run(url => {
      const result = render(url);
      if (result.notFound) throw new Error(`${url} is not found`);
      return result.appHtml.replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
    });
  } finally {
    await server.close();
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
}
