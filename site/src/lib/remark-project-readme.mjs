/**
 * Adapts project READMEs (written for GitHub) for the showcase site:
 *  - drops the first H1, because the page renders its own header;
 *  - rewrites relative links to GitHub URLs, because the site doesn't host project source files
 *    (relative *images* are left alone, and Astro bundles them);
 *  - turns GitHub alert blockquotes (> [!NOTE]) into styled callouts.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_BLOB = 'https://github.com/mpiantella/ai-demos/blob/main';
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const ALERT_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/;

function visit(node, fn) {
  fn(node);
  if (Array.isArray(node.children)) for (const child of node.children) visit(child, fn);
}

export default function remarkProjectReadme() {
  return (tree, file) => {
    const filePath = file.path ?? file.history?.[0];
    if (!filePath || !filePath.split(path.sep).includes('projects')) return;
    const dir = path.dirname(filePath);

    const h1 = tree.children.findIndex((n) => n.type === 'heading' && n.depth === 1);
    if (h1 !== -1) tree.children.splice(h1, 1);

    visit(tree, (node) => {
      if ((node.type === 'link' || node.type === 'definition') && node.url) {
        if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(node.url)) return; // absolute, anchor or root-relative
        const [target, hash] = node.url.split('#');
        const repoPath = path.relative(REPO_ROOT, path.resolve(dir, target)).split(path.sep).join('/');
        node.url = `${REPO_BLOB}/${repoPath}${hash ? `#${hash}` : ''}`;
      }

      if (node.type === 'blockquote') {
        const first = node.children?.[0]?.children?.[0];
        const match = first?.type === 'text' && first.value.match(ALERT_RE);
        if (!match) return;
        const kind = match[1].toLowerCase();
        first.value = first.value.replace(ALERT_RE, '');
        node.data = { ...node.data, hProperties: { className: ['callout', `callout-${kind}`], 'data-callout': kind } };
      }
    });
  };
}
