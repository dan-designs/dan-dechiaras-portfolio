import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {marked} from 'marked';

/**
 * Turns content/blog/*.md into { frontmatter, html } at build time, so the
 * browser receives finished HTML and never downloads a markdown parser.
 */
function markdownPosts(): Plugin {
  const REQUIRED = ['title', 'date', 'description'];
  return {
    name: 'markdown-posts',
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

export default defineConfig({
  plugins: [markdownPosts(), react(), tailwindcss(), devApi()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
