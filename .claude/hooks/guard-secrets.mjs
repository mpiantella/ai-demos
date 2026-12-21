#!/usr/bin/env node
// PreToolUse hook (Edit|Write): refuse to write real .env files or content that looks like a live
// credential. A safety net, not a scanner: secrets belong in .env (gitignored), documented in .env.example.
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw || '{}');
const toolInput = input.tool_input ?? {};

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
    }),
  );
  process.exit(0);
}

const name = path.basename(toolInput.file_path ?? '');
if (/^\.env(\..+)?$/.test(name) && !/^\.env\.(example|sample|template)$/.test(name)) {
  deny(
    `Writing ${name} is blocked: real environment files hold secrets. Document the variable in .env.example ` +
      'and ask the user to put the real value in .env themselves.',
  );
}

const text = [toolInput.content, toolInput.new_string, ...(toolInput.edits ?? []).map((e) => e?.new_string)]
  .filter((s) => typeof s === 'string')
  .join('\n');

const PATTERNS = [
  ['an Anthropic API key', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['an OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ['an AWS access key ID', /\bAKIA[0-9A-Z]{16}\b/],
  ['a GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{50,}/],
  ['a Hugging Face token', /\bhf_[A-Za-z0-9]{30,}\b/],
  ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['a private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
];

for (const [label, pattern] of PATTERNS) {
  if (pattern.test(text)) {
    deny(
      `This edit appears to contain ${label}. Never write credentials into tracked files. ` +
        'Read it from an environment variable and list the variable in .env.example instead.',
    );
  }
}
process.exit(0);
