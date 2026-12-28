import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {marked} from 'marked';

/**
 * Turns content/blog/*.md into { frontmatter, html } at build time, so the
 * browser receives finished HTML and never downloads a markdown parser.
 */
function markdownPosts(): Plugin {
  const REQUIRED = ['title', 'date', 'description'];
  let building = false;
  return {
    name: 'markdown-posts',
    configResolved(config) { building = config.command === 'build'; },
    transform(source, id) {
      if (!id.endsWith('.md')) return null;
      const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      if (!match) throw new Error(`${id}: missing --- frontmatter --- block`);
      const frontmatter: Record<string, string> = {};
      for (const line of match[1].split(/\r?\n/)) {
        const field = line.match(/^(\w+):\s*(.*)$/);
        if (field) frontmatter[field[1]] = field[2].trim().replace(/^"(.*)"$/, '$1');
      }
      const missing = REQUIRED.filter(key => !frontmatter[key]);
      if (missing.length) throw new Error(`${id}: frontmatter is missing ${missing.join(', ')}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(frontmatter.date)) throw new Error(`${id}: date must be YYYY-MM-DD`);
      // content/blog/drafts is readable on the dev server only: a build gets nothing, so no text can leak
      if (building && id.includes('/drafts/')) return {code: 'export default null;', map: null};
      if (building && match[2].includes('TODO(')) throw new Error(`${id}: published with a TODO still in it`);
      const html = marked.parse(match[2], {async: false});
      return {code: `export default ${JSON.stringify({frontmatter, html})};`, map: null};
    },
  };
}

/**
 * Serves /api/chat during `npm run dev`, so the assistant works locally
 * without the Vercel CLI. Reads ANTHROPIC_API_KEY from .env.local.
 * Needs bot/generated/assistant.json, which `npm run build` writes.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv('development', server.config.root, 'ANTHROPIC_');
      if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;
      server.middlewares.use('/api/chat', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const mod = await server.ssrLoadModule('/api/chat.ts');
        const response: Response = await mod.POST(new Request('http://localhost/api/chat', {
          method: req.method,
          headers: {'Content-Type': 'application/json'},
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        }));
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        if (!response.body) return res.end();
        const reader = response.body.getReader();
        for (let r = await reader.read(); !r.done; r = await reader.read()) res.write(r.value);
        res.end();
      });
    },
  };
}

/**
 * Aidan's switch (src/aidan/config.ts). Without VITE_AIDAN he is off in production, meaning
 * Vercel's production build and any local `npm run build`, and on for previews and the dev server.
 */
const aidan = (command: string) => process.env.VITE_AIDAN ?? (command === 'serve' || process.env.VERCEL_ENV === 'preview' ? 'on' : 'off');

export default defineConfig(({command}) => ({
  plugins: [markdownPosts(), react(), tailwindcss(), devApi()],
  define: {'import.meta.env.VITE_AIDAN': JSON.stringify(aidan(command))},
}));
