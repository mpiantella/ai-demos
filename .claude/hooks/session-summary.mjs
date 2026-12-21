#!/usr/bin/env node
// SessionStart hook: put a short portfolio status into Claude's context (counts, work in progress,
// catalog health, available workflows). It never blocks the session.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

if (!existsSync(path.join(root, 'node_modules', 'yaml'))) {
  console.log('ai-demos: dependencies are not installed. Run `npm ci` to enable the catalog tooling and hooks.');
  process.exit(0);
}

try {
  const out = execFileSync(process.execPath, [path.join(root, 'scripts', 'catalog.mjs'), 'summary'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 10_000,
  });
  process.stdout.write(out);
} catch {
  console.log('ai-demos: catalog summary unavailable. Run `npm run catalog:validate` to see why.');
}
process.exit(0);
