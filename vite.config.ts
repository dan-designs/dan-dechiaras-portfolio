import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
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

export default defineConfig({
  plugins: [markdownPosts(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
