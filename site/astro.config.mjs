// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import remarkProjectReadme from './src/lib/remark-project-readme.mjs';

// Served from GitHub Pages at https://mpiantella.github.io/ai-demos/
export default defineConfig({
  site: 'https://mpiantella.github.io',
  base: '/ai-demos',
  trailingSlash: 'always',
  markdown: {
    // Mermaid blocks are rendered on the client (see src/components/Mermaid.astro).
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
    // remark/rehype pipeline (rather than the default Sätteri processor) so standard remark plugins work.
    processor: unified({ remarkPlugins: [remarkProjectReadme] }),
  },
  vite: {
    plugins: [tailwindcss()],
    // Project READMEs and their images live outside site/ (in ../projects).
    server: { fs: { allow: ['..'] } },
  },
});
