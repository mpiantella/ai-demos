#!/usr/bin/env node
/**
 * catalog.mjs: the portfolio's build tool.
 *
 * Sources of truth (edit these; everything else is generated):
 *   catalog/courses.yaml            every course, certification and badge
 *   projects/<slug>/project.yaml    metadata for each hands-on project
 *   projects/<slug>/README.md       the project write-up
 *
 * Commands:
 *   validate [--quiet]                         schema, cross-reference and README checks
 *   build                                      site data, catalog.json feed, demo and asset copies
 *   readme [--check]                           regenerate the root README's generated sections
 *   summary                                    short status (used by the SessionStart hook)
 *   new <slug> [--title ""] [--course <id>] [--kind <kind>]   scaffold from projects/_template
 */
import { readFile, writeFile, readdir, mkdir, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import YAML from 'yaml';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

// ── Configuration ───────────────────────────────────────────────────────────
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_URL = 'https://github.com/mpiantella/ai-demos';
const BRANCH = 'main';
const SITE_URL = 'https://mpiantella.github.io/ai-demos';

const P = {
  courses: path.join(ROOT, 'catalog/courses.yaml'),
  catalogDir: path.join(ROOT, 'catalog'),
  schemas: path.join(ROOT, 'catalog/schema'),
  projects: path.join(ROOT, 'projects'),
  template: path.join(ROOT, 'projects/_template'),
  readme: path.join(ROOT, 'README.md'),
  siteData: path.join(ROOT, 'site/src/data/catalog.json'),
  sitePublic: path.join(ROOT, 'site/public'),
};

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KINDS = ['app', 'agent', 'notebook', 'pipeline', 'notes'];

/** README sections every project must have. `notes` projects have no code, so fewer. */
const REQUIRED_HEADINGS = {
  default: [
    'What this demonstrates',
    'Course & credential',
    'Highlights',
    'Architecture',
    'Demo',
    'Quick start',
    'How it works',
    'What I learned',
    'Built with Claude Code',
  ],
  notes: ['What this demonstrates', 'Course & credential', 'Highlights', 'What I learned', 'Built with Claude Code'],
};
const RECOMMENDED_HEADINGS = ['Results', 'Next steps'];

const CREDENTIAL_LABELS = {
  certification: 'Certification',
  'professional-certificate': 'Professional certificate',
  certificate: 'Certificate',
  badge: 'Badge',
  'course-completion': 'Course',
  none: 'Self-study',
};
const STATUS_LABELS = {
  complete: '✅ Complete',
  completed: '✅ Earned',
  'in-progress': '🚧 In progress',
  planned: '🗓️ Planned',
  expired: '⌛ Expired',
};
const DEMO_LABELS = { embed: '▶ Live demo', external: '▶ Live demo', video: '🎬 Video', notebook: '📓 Notebook' };

// ── Small helpers ───────────────────────────────────────────────────────────
const isUrl = (s) => /^https?:\/\//.test(s ?? '');
const rel = (abs) => path.relative(ROOT, abs) || '.';
const cell = (s) => String(s ?? '').replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
const titleCase = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

function die(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function parseFlags(list) {
  const out = { _: [] };
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.startsWith('--')) {
      out._.push(a);
      continue;
    }
    const [key, inline] = a.slice(2).split(/=(.*)/s);
    if (inline !== undefined) out[key] = inline;
    else if (list[i + 1] !== undefined && !list[i + 1].startsWith('--')) out[key] = list[++i];
    else out[key] = true;
  }
  return out;
}

async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

// ── Loading ─────────────────────────────────────────────────────────────────
async function loadCatalog() {
  let coursesDoc = { courses: [] };
  let coursesError = null;
  if (!existsSync(P.courses)) coursesError = 'file not found';
  else {
    try {
      coursesDoc = YAML.parse(await readFile(P.courses, 'utf8')) ?? { courses: [] };
    } catch (e) {
      coursesError = `YAML parse error: ${e.message}`;
    }
  }

  const projects = [];
  const entries = existsSync(P.projects) ? await readdir(P.projects, { withFileTypes: true }) : [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    // `_template` and other `_`/`.` folders are infrastructure, not portfolio entries.
    if (!entry.isDirectory() || entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
    const dir = path.join(P.projects, entry.name);
    const metaPath = path.join(dir, 'project.yaml');
    const readmePath = path.join(dir, 'README.md');
    const project = { folder: entry.name, dir, meta: null, metaText: '', metaError: null, readme: null };
    if (existsSync(metaPath)) {
      project.metaText = await readFile(metaPath, 'utf8');
      try {
        project.meta = YAML.parse(project.metaText);
      } catch (e) {
        project.metaError = `YAML parse error: ${e.message}`;
      }
    }
    if (existsSync(readmePath)) project.readme = await readFile(readmePath, 'utf8');
    projects.push(project);
  }

  return { coursesDoc, coursesError, courses: Array.isArray(coursesDoc?.courses) ? coursesDoc.courses : [], projects };
}

async function makeValidators() {
  // strictTypes/strictRequired are off so conditional if/then blocks can stay minimal.
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false, strictRequired: false });
  addFormats(ajv);
  const load = async (name) => JSON.parse(await readFile(path.join(P.schemas, name), 'utf8'));
  return {
    project: ajv.compile(await load('project.schema.json')),
    courses: ajv.compile(await load('courses.schema.json')),
  };
}

function formatAjvErrors(errors = []) {
  return errors
    .filter((e) => e.keyword !== 'if')
    .map((e) => {
      const where = e.instancePath ? e.instancePath.slice(1).replaceAll('/', '.') : '(root)';
      if (e.keyword === 'additionalProperties') return `${where}: unknown field "${e.params.additionalProperty}"`;
      if (e.keyword === 'enum') return `${where}: must be one of ${e.params.allowedValues.join(', ')}`;
      if (e.keyword === 'required') return `${where}: missing required field "${e.params.missingProperty}"`;
      if (e.keyword === 'pattern' && /date|started|completed|issue|expiry/.test(where))
        return `${where}: must be a date (YYYY-MM-DD or YYYY-MM)`;
      return `${where}: ${e.message}`;
    });
}

// ── validate ────────────────────────────────────────────────────────────────
async function validate({ quiet = false, print = true } = {}) {
  const cat = await loadCatalog();
  const validators = await makeValidators();
  const errors = [];
  const warnings = [];
  const err = (file, msg) => errors.push(`${file}: ${msg}`);
  const warn = (file, msg) => warnings.push(`${file}: ${msg}`);
  const COURSES = 'catalog/courses.yaml';

  // Courses registry
  if (cat.coursesError) err(COURSES, cat.coursesError);
  else if (!validators.courses(cat.coursesDoc)) formatAjvErrors(validators.courses.errors).forEach((m) => err(COURSES, m));

  const courseById = new Map();
  for (const c of cat.courses) {
    if (!c?.id) continue;
    if (courseById.has(c.id)) err(COURSES, `duplicate course id "${c.id}"`);
    courseById.set(c.id, c);
    if (c.badge_url && !isUrl(c.badge_url) && !existsSync(path.join(P.catalogDir, c.badge_url)))
      err(COURSES, `course "${c.id}": badge image not found at catalog/${c.badge_url}`);
    if (c.started && c.issue_date && c.issue_date < c.started) err(COURSES, `course "${c.id}": issue_date is before started`);
    const formal = ['certification', 'professional-certificate', 'certificate', 'badge'].includes(c.credential_type);
    if (c.status === 'completed' && formal && !c.credential_url && !c.example)
      warn(COURSES, `course "${c.id}" is completed but has no credential_url (verification link)`);
  }

  // Projects
  if (!cat.projects.length) warn('projects/', 'no projects yet. Start one with /new-project or `npm run new-project -- <slug>`');
  const slugs = new Set();
  for (const p of cat.projects) {
    const base = `projects/${p.folder}`;
    const yamlFile = `${base}/project.yaml`;
    if (p.metaError) {
      err(yamlFile, p.metaError);
      continue;
    }
    if (!p.meta) {
      err(base, 'missing project.yaml (copy projects/_template or run `npm run new-project -- <slug>`)');
      continue;
    }
    const m = p.meta;
    if (!validators.project(m)) formatAjvErrors(validators.project.errors).forEach((msg) => err(yamlFile, msg));
    if (m.slug && m.slug !== p.folder) err(yamlFile, `slug "${m.slug}" must match the folder name "${p.folder}"`);
    if (m.slug && slugs.has(m.slug)) err(yamlFile, `duplicate slug "${m.slug}"`);
    slugs.add(m.slug);

    for (const id of Array.isArray(m.courses) ? m.courses : []) {
      const course = courseById.get(id);
      if (!course) err(yamlFile, `unknown course "${id}". Register it in catalog/courses.yaml first (/add-course)`);
      else if (course.example && !m.example) warn(yamlFile, `references example course "${id}"; replace it with the real course`);
    }

    if (m.demo?.type === 'embed' && typeof m.demo.path === 'string' && !m.demo.build) {
      if (!existsSync(path.join(p.dir, m.demo.path, 'index.html')))
        err(yamlFile, `demo.path "${m.demo.path}" does not contain an index.html`);
    }
    if (m.cover && !isUrl(m.cover) && !existsSync(path.join(p.dir, m.cover))) err(yamlFile, `cover image not found: ${m.cover}`);
    if (m.started && m.completed && m.completed < m.started) err(yamlFile, 'completed is before started');
    if (/\{\{\w+\}\}/.test(p.metaText)) err(yamlFile, 'unfilled template placeholder ({{...}})');

    if (!p.readme) err(base, 'missing README.md');
    else {
      const headings = [...p.readme.matchAll(/^##\s+(.+?)\s*$/gm)].map((x) => x[1].toLowerCase());
      const has = (h) => headings.some((x) => x.startsWith(h.toLowerCase()));
      for (const h of REQUIRED_HEADINGS[m.kind === 'notes' ? 'notes' : 'default'])
        if (!has(h)) err(`${base}/README.md`, `missing required section "## ${h}" (see docs/project-standards.md)`);
      for (const h of RECOMMENDED_HEADINGS) if (!has(h)) warn(`${base}/README.md`, `consider adding "## ${h}"`);
      if (/\{\{\w+\}\}/.test(p.readme)) err(`${base}/README.md`, 'unfilled template placeholder ({{...}})');
    }

    const todos = (p.readme?.match(/<!--\s*TODO/g) ?? []).length + (p.metaText.match(/#\s*TODO/g) ?? []).length;
    if (todos && !m.example) warn(base, `${todos} TODO marker(s) still to fill in`);
    if (!existsSync(path.join(p.dir, 'CLAUDE.md'))) warn(base, 'no CLAUDE.md (agent notes: stack, commands, gotchas)');
    if (m.kind !== 'notes' && !existsSync(path.join(p.dir, '.env.example')) && /api|claude|openai|llm/i.test((m.stack ?? []).join(' ')))
      warn(base, 'uses an AI API but has no .env.example documenting required variables');
  }

  if (print) {
    for (const e of errors) console.error(`✖ ${e}`);
    if (!quiet) for (const w of warnings) console.warn(`⚠ ${w}`);
    if (!quiet) {
      const count = (items, isExample, noun) => {
        const examples = items.filter(isExample).length;
        return `${items.length - examples} ${noun}(s)${examples ? ` (+${examples} example)` : ''}`;
      };
      const status = errors.length ? `✖ ${errors.length} error(s)` : '✔ catalog is valid';
      console.log(
        `${status} · ${warnings.length} warning(s) · ${count(cat.projects, (p) => p.meta?.example, 'project')}, ` +
          `${count(cat.courses, (c) => c?.example, 'course')}`,
      );
    }
  }
  return { ok: errors.length === 0, errors, warnings, cat };
}

// ── Normalized model (shared by README, site and feed) ──────────────────────
function assetRef(projectSlug, ref) {
  if (!ref) return { src: null, url: null };
  if (isUrl(ref)) return { src: ref, url: ref };
  const file = `media/${projectSlug}/${path.basename(ref)}`;
  return { src: file, url: `${SITE_URL}/${file}` };
}

function normalize(cat) {
  const projects = cat.projects
    .filter((p) => p.meta)
    .map((p) => {
      // Defaults keep `summary` working even when a project.yaml is still invalid.
      const m = { courses: [], skills: [], stack: [], highlights: [], demo: { type: 'none' }, ...p.meta };
      const slug = m.slug ?? p.folder;
      const cover = assetRef(slug, m.cover);
      const embed = m.demo.type === 'embed';
      return {
        slug,
        title: m.title ?? slug,
        tagline: m.tagline ?? '',
        summary: m.summary ?? '',
        kind: m.kind,
        status: m.status,
        featured: Boolean(m.featured),
        example: Boolean(m.example),
        courses: m.courses,
        skills: m.skills,
        stack: m.stack,
        models: m.models ?? [],
        highlights: m.highlights,
        started: m.started,
        completed: m.completed ?? null,
        cover: m.cover ?? null,
        cover_src: cover.src,
        cover_url: cover.url,
        demo: {
          type: m.demo.type,
          src: embed ? `demos/${slug}/` : null,
          url: embed ? `${SITE_URL}/demos/${slug}/` : (m.demo.url ?? null),
          note: m.demo.note ?? null,
        },
        ai_assistance: m.ai_assistance,
        links: m.links ?? [],
        path: `projects/${p.folder}`,
        repo_url: `${REPO_URL}/tree/${BRANCH}/projects/${p.folder}`,
        page_url: `${SITE_URL}/projects/${m.slug}/`,
      };
    })
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        Number(a.example) - Number(b.example) ||
        String(b.completed ?? b.started).localeCompare(String(a.completed ?? a.started)) ||
        a.title.localeCompare(b.title),
    );

  const statusOrder = { completed: 0, 'in-progress': 1, planned: 2, expired: 3 };
  const courses = cat.courses
    .map((c) => {
      const badge = c.badge_url
        ? isUrl(c.badge_url)
          ? { src: c.badge_url, url: c.badge_url }
          : { src: c.badge_url, url: `${SITE_URL}/${c.badge_url}` }
        : { src: null, url: null };
      return {
        ...c,
        example: Boolean(c.example),
        badge_path: c.badge_url && !isUrl(c.badge_url) ? `catalog/${c.badge_url}` : (c.badge_url ?? null),
        badge_src: badge.src,
        badge_url: badge.url,
        skills: c.skills ?? [],
        key_takeaways: c.key_takeaways ?? [],
        projects: projects.filter((p) => p.courses.includes(c.id)).map((p) => p.slug),
      };
    })
    .sort(
      (a, b) =>
        Number(a.example) - Number(b.example) ||
        statusOrder[a.status] - statusOrder[b.status] ||
        String(b.issue_date ?? b.started ?? '').localeCompare(String(a.issue_date ?? a.started ?? '')) ||
        a.name.localeCompare(b.name),
    );

  const realProjects = projects.filter((p) => !p.example);
  const realCourses = courses.filter((c) => !c.example);
  const skills = new Set([...realProjects.flatMap((p) => p.skills), ...realCourses.flatMap((c) => c.skills)].map((s) => s.toLowerCase()));
  const stats = {
    projects: realProjects.length,
    courses: realCourses.length,
    credentials_earned: realCourses.filter((c) => c.status === 'completed' && c.credential_type !== 'none').length,
    in_progress: realCourses.filter((c) => c.status === 'in-progress').length,
    skills: skills.size,
    issuers: new Set(realCourses.map((c) => c.issuer)).size,
    example_projects: projects.length - realProjects.length,
    example_courses: courses.length - realCourses.length,
  };
  return { projects, courses, stats };
}

// ── build ───────────────────────────────────────────────────────────────────
async function build() {
  const { ok, cat } = await validate({ quiet: true });
  if (!ok) die('fix the catalog errors above before building');
  const model = normalize(cat);

  for (const dir of ['demos', 'badges', 'media']) await rm(path.join(P.sitePublic, dir), { recursive: true, force: true });

  for (const p of cat.projects) {
    const m = p.meta;
    // Live demos: optional build step, then copy the static output into the site.
    if (m.demo.type === 'embed') {
      if (m.demo.build) {
        console.log(`▸ ${m.slug}: ${m.demo.build}`);
        execSync(m.demo.build, { cwd: p.dir, stdio: 'inherit' });
      }
      const src = path.join(p.dir, m.demo.path);
      if (!existsSync(path.join(src, 'index.html'))) die(`${rel(src)} has no index.html after build`);
      await cp(src, path.join(P.sitePublic, 'demos', m.slug), { recursive: true });
    }
    if (m.cover && !isUrl(m.cover)) {
      await mkdir(path.join(P.sitePublic, 'media', m.slug), { recursive: true });
      await cp(path.join(p.dir, m.cover), path.join(P.sitePublic, 'media', m.slug, path.basename(m.cover)));
    }
  }
  const badges = path.join(P.catalogDir, 'badges');
  if (existsSync(badges)) await cp(badges, path.join(P.sitePublic, 'badges'), { recursive: true });

  const meta = { version: 1, generated_at: new Date().toISOString(), site_url: SITE_URL, repo_url: REPO_URL };
  await mkdir(path.dirname(P.siteData), { recursive: true });
  await writeFile(P.siteData, `${JSON.stringify({ ...meta, ...model }, null, 2)}\n`);

  // Public feed for the main portfolio site: real entries only, absolute URLs only.
  const strip = ({ cover_src, badge_src, badge_path, demo, ...rest }) =>
    demo ? { ...rest, demo: { type: demo.type, url: demo.url, note: demo.note } } : rest;
  const feed = {
    ...meta,
    stats: model.stats,
    courses: model.courses.filter((c) => !c.example).map(strip),
    projects: model.projects.filter((p) => !p.example).map(strip),
  };
  await writeFile(path.join(P.sitePublic, 'catalog.json'), `${JSON.stringify(feed, null, 2)}\n`);

  console.log(
    `✔ built site data (${model.projects.length} projects, ${model.courses.length} courses) and catalog.json feed ` +
      `(${feed.projects.length} projects, ${feed.courses.length} courses; examples excluded)`,
  );
}

// ── readme ──────────────────────────────────────────────────────────────────
function shield(label, message, color) {
  const enc = (s) => encodeURIComponent(String(s).replaceAll('-', '--').replaceAll('_', '__').replaceAll(' ', '_'));
  // An HTML <img>, not markdown: GitHub doesn't parse markdown inside the centered <p> block.
  return `<img alt="${label}: ${message}" src="https://img.shields.io/badge/${enc(label)}-${enc(message)}-${color}?style=for-the-badge">`;
}

function renderReadmeSections(model) {
  const { projects, courses, stats } = model;
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const exampleTag = (x) => (x.example ? ' <sub>`example`</sub>' : '');
  const projectLink = (p) => `[${cell(p.title)}](${p.path})`;
  const courseRef = (id) => {
    const c = courseById.get(id);
    if (!c) return cell(id);
    return c.url ? `[${cell(c.name)}](${c.url})<br><sub>${cell(c.issuer)}</sub>` : `${cell(c.name)}<br><sub>${cell(c.issuer)}</sub>`;
  };
  const demoCell = (p) => {
    if (p.demo.type === 'none' || !p.demo.url) return '—';
    const target = p.demo.type === 'embed' ? p.page_url : p.demo.url;
    return `[${DEMO_LABELS[p.demo.type]}](${target})`;
  };

  const examplesNote =
    stats.example_projects || stats.example_courses
      ? `\n\n<sub>Entries tagged \`example\` show the format and are not counted. Replace them with real ones (see [CONTRIBUTING.md](CONTRIBUTING.md)).</sub>`
      : '';

  const sections = {};

  sections.stats =
    `<p align="center">\n  ${[
      shield('hands-on projects', stats.projects, '4f46e5'),
      shield('courses', stats.courses, '0891b2'),
      shield('credentials earned', stats.credentials_earned, '16a34a'),
      shield('skills', stats.skills, '9333ea'),
    ].join('\n  ')}\n</p>` + examplesNote;

  const featured = projects.filter((p) => p.featured);
  sections.featured = featured.length
    ? [
        '| | Project | What it demonstrates | Course | Demo |',
        '|:-:|---|---|---|:-:|',
        ...featured.map((p) => {
          const thumb = p.cover ? `<img src="${isUrl(p.cover) ? p.cover : `${p.path}/${p.cover}`}" alt="" width="120">` : '';
          const skills = p.skills.slice(0, 4).map((s) => `\`${cell(s)}\``).join(' ');
          return `| ${thumb} | **${projectLink(p)}**${exampleTag(p)} | ${cell(p.tagline)}<br>${skills} | ${p.courses.map(courseRef).join('<br>')} | ${demoCell(p)} |`;
        }),
      ].join('\n')
    : '_No featured projects yet. Set `featured: true` in a project.yaml to spotlight it here._';

  sections.projects = projects.length
    ? [
        '| Project | Kind | Status | Course | Stack | Demo |',
        '|---|---|---|---|---|:-:|',
        ...projects.map(
          (p) =>
            `| **${projectLink(p)}**${exampleTag(p)}<br><sub>${cell(p.tagline)}</sub> | ${p.kind} | ${STATUS_LABELS[p.status]} | ` +
            `${p.courses.map(courseRef).join('<br>')} | ${p.stack.slice(0, 4).map(cell).join(', ')} | ${demoCell(p)} |`,
        ),
      ].join('\n')
    : '_No projects yet. Run `/new-project` in Claude Code or `npm run new-project -- <slug>`._';

  sections.certifications = courses.length
    ? [
        '| | Credential | Issuer | Type | Status | Date | Verify | Projects |',
        '|:-:|---|---|---|---|---|:-:|---|',
        ...courses.map((c) => {
          const badge = c.badge_path ? `<img src="${c.badge_path}" alt="${cell(c.name)} badge" width="48">` : '';
          const name = c.url ? `[${cell(c.name)}](${c.url})` : cell(c.name);
          const date = c.issue_date ?? (c.started ? `since ${c.started}` : '—');
          const verify = c.credential_url ? `[Verify ↗](${c.credential_url})` : '—';
          const linked = c.projects.length
            ? c.projects.map((slug) => projectLink(projects.find((p) => p.slug === slug))).join(', ')
            : '<sub>learning only</sub>';
          return `| ${badge} | **${name}**${exampleTag(c)} | ${cell(c.issuer)} | ${CREDENTIAL_LABELS[c.credential_type]} | ${STATUS_LABELS[c.status]} | ${date} | ${verify} | ${linked} |`;
        }),
      ].join('\n')
    : '_No courses registered yet. Add one with `/add-course`._';

  // Skills matrix: where each skill was demonstrated (projects) and learned (courses).
  const skillMap = new Map();
  const touch = (skill) => {
    const key = skill.toLowerCase();
    if (!skillMap.has(key)) skillMap.set(key, { name: skill, projects: [], courses: [] });
    return skillMap.get(key);
  };
  for (const p of projects) for (const s of p.skills) touch(s).projects.push(p);
  for (const c of courses) for (const s of c.skills) touch(s).courses.push(c);
  const skills = [...skillMap.values()].sort((a, b) => a.name.localeCompare(b.name));
  sections.skills = skills.length
    ? [
        '| Skill | Demonstrated in | Learned in |',
        '|---|---|---|',
        ...skills.map(
          (s) =>
            `| ${cell(s.name)} | ${s.projects.map((p) => projectLink(p) + (p.example ? ' <sub>`example`</sub>' : '')).join(', ') || '—'} | ` +
            `${s.courses.map((c) => cell(c.name) + (c.example ? ' <sub>`example`</sub>' : '')).join(', ') || '—'} |`,
        ),
      ].join('\n')
    : '_Skills appear here as projects and courses are added._';

  return sections;
}

function applySections(markdown, sections) {
  let out = markdown;
  for (const [name, body] of Object.entries(sections)) {
    const re = new RegExp(`(<!-- catalog:${name}:start -->)[\\s\\S]*?(<!-- catalog:${name}:end -->)`);
    if (!re.test(out)) die(`README.md is missing the <!-- catalog:${name}:start --> … <!-- catalog:${name}:end --> markers`);
    out = out.replace(re, (_, start, end) => `${start}\n${body.trim()}\n${end}`);
  }
  return out;
}

async function readme({ check = false } = {}) {
  const { ok, cat } = await validate({ quiet: true });
  if (!ok) die('fix the catalog errors above before regenerating the README');
  const current = await readFile(P.readme, 'utf8');
  const next = applySections(current, renderReadmeSections(normalize(cat)));
  if (check) {
    if (next !== current) die('README.md generated sections are stale. Run `npm run catalog:readme` and commit the result');
    console.log('✔ README.md generated sections are up to date');
    return;
  }
  if (next === current) console.log('✔ README.md already up to date');
  else {
    await writeFile(P.readme, next);
    console.log('✔ README.md generated sections updated');
  }
}

// ── summary ─────────────────────────────────────────────────────────────────
async function summary() {
  const { errors, warnings, cat } = await validate({ print: false });
  const model = normalize({ ...cat, projects: cat.projects.filter((p) => p.meta && !p.metaError) });
  const s = model.stats;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const extra = (n) => (n ? ` (+${n} example)` : '');
  const active = model.projects.filter((p) => p.status === 'in-progress').map((p) => p.slug + (p.example ? ' [example]' : ''));
  const lines = [
    `AI training portfolio: ${plural(s.projects, 'project')}${extra(s.example_projects)}, ${plural(s.courses, 'course')}${extra(s.example_courses)}, ${plural(s.credentials_earned, 'credential')} earned.`,
    active.length ? `In progress: ${active.join(', ')}.` : null,
    errors.length
      ? `Catalog: ${plural(errors.length, 'error')}. Run \`npm run catalog:validate\` and fix before committing.`
      : `Catalog: valid${warnings.length ? ` (${plural(warnings.length, 'warning')}; /portfolio-review lists gaps)` : ''}.`,
    'Workflows: /new-project, /add-course, /document-project, /sync-catalog, /portfolio-review.',
  ];
  console.log(lines.filter(Boolean).join('\n'));
}

// ── new ─────────────────────────────────────────────────────────────────────
async function scaffold(slug, flags) {
  if (!slug) die('usage: npm run new-project -- <slug> [--title "Title"] [--course <course-id>] [--kind app|agent|notebook|pipeline|notes]');
  if (!SLUG_RE.test(slug)) die(`"${slug}" is not a valid slug (lowercase kebab-case, e.g. rag-support-bot)`);
  const kind = flags.kind ?? 'app';
  if (!KINDS.includes(kind)) die(`--kind must be one of ${KINDS.join(', ')}`);
  const dest = path.join(P.projects, slug);
  if (existsSync(dest)) die(`projects/${slug} already exists`);
  if (!existsSync(P.template)) die('projects/_template is missing');

  await cp(P.template, dest, { recursive: true });
  const vars = {
    slug,
    title: typeof flags.title === 'string' ? flags.title : titleCase(slug),
    course: typeof flags.course === 'string' ? flags.course : 'TODO-set-course-id',
    kind,
    today: today(),
  };
  for (const file of await walk(dest)) {
    if (!/\.(md|ya?ml|json|txt|example)$|\.env\.example$/.test(file)) continue;
    const text = await readFile(file, 'utf8');
    await writeFile(file, text.replace(/\{\{(\w+)\}\}/g, (match, key) => vars[key] ?? match));
  }

  const steps = [
    `Fill in projects/${slug}/project.yaml (tagline, summary, skills, stack, highlights, demo)`,
    !flags.course && 'Set `courses:` to a course id from catalog/courses.yaml (or register one with /add-course)',
    'Write the README sections, then run: npm run catalog:check && npm run catalog:readme',
  ].filter(Boolean);
  console.log(`✔ created projects/${slug} from the template\nNext:`);
  steps.forEach((step, i) => console.log(`  ${i + 1}. ${step}`));
}

// ── CLI ─────────────────────────────────────────────────────────────────────
const [command, ...rest] = process.argv.slice(2);
const flags = parseFlags(rest);

switch (command) {
  case 'validate': {
    const { ok } = await validate({ quiet: Boolean(flags.quiet) });
    process.exit(ok ? 0 : 1);
  }
  case 'build':
    await build();
    break;
  case 'readme':
    await readme({ check: Boolean(flags.check) });
    break;
  case 'summary':
    await summary();
    break;
  case 'new':
    await scaffold(flags._[0], flags);
    break;
  default:
    console.log('usage: node scripts/catalog.mjs <validate|build|readme|summary|new> [options]');
    process.exit(command ? 1 : 0);
}
