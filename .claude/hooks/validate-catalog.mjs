#!/usr/bin/env node
// PostToolUse hook (Edit|Write): re-validate the catalog whenever metadata or a project README changes.
// Exit code 2 sends the errors back to Claude, so they get fixed before work moves on.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw || '{}');

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const file = input.tool_input?.file_path;
if (!file) process.exit(0);

const rel = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
const watched = rel === 'catalog/courses.yaml' || /^projects\/[^_./][^/]*\/(project\.yaml|README\.md)$/.test(rel);
if (!watched) process.exit(0);

// Tooling not installed yet (fresh clone): stay quiet rather than block.
if (!existsSync(path.join(root, 'node_modules', 'yaml'))) process.exit(0);

try {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'catalog.mjs'), 'validate', '--quiet'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 20_000,
  });
} catch (error) {
  const details = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim() || String(error.message);
  process.stderr.write(
    `Catalog validation failed after editing ${rel}:\n${details}\n\n` +
      'Fix these at the source (see catalog/schema/ and docs/project-standards.md). ' +
      'If a fix needs a credential fact you do not know (ID, date, URL), ask the user rather than guessing.\n',
  );
  process.exit(2);
}
