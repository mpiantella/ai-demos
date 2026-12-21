// Typed access to the generated catalog (scripts/catalog.mjs → src/data/catalog.json).
// Never edit catalog.json by hand: change project.yaml / courses.yaml and rebuild.
import data from '../data/catalog.json';

export type ProjectStatus = 'planned' | 'in-progress' | 'complete';
export type CourseStatus = 'planned' | 'in-progress' | 'completed' | 'expired';
export type DemoType = 'embed' | 'external' | 'video' | 'notebook' | 'none';

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  kind: 'app' | 'agent' | 'notebook' | 'pipeline' | 'notes';
  status: ProjectStatus;
  featured: boolean;
  example: boolean;
  courses: string[];
  skills: string[];
  stack: string[];
  models: string[];
  highlights: string[];
  started: string;
  completed: string | null;
  cover_src: string | null;
  cover_url: string | null;
  demo: { type: DemoType; src: string | null; url: string | null; note: string | null };
  ai_assistance: { tools: string[]; level: 'none' | 'minimal' | 'pair' | 'agent-led'; notes?: string };
  links: { label: string; url: string }[];
  path: string;
  repo_url: string;
  page_url: string;
}

export interface Course {
  id: string;
  name: string;
  issuer: string;
  platform?: string;
  url?: string;
  credential_type: 'certification' | 'professional-certificate' | 'certificate' | 'badge' | 'course-completion' | 'none';
  level?: string;
  status: CourseStatus;
  started?: string;
  issue_date?: string;
  expiry_date?: string;
  credential_id?: string;
  credential_url?: string;
  badge_src: string | null;
  badge_url: string | null;
  hours?: number;
  skills: string[];
  key_takeaways: string[];
  example: boolean;
  projects: string[];
}

export interface Catalog {
  version: number;
  generated_at: string;
  site_url: string;
  repo_url: string;
  stats: {
    projects: number;
    courses: number;
    credentials_earned: number;
    in_progress: number;
    skills: number;
    issuers: number;
    example_projects: number;
    example_courses: number;
  };
  projects: Project[];
  courses: Course[];
}

export const catalog = data as unknown as Catalog;
export const courseById = new Map(catalog.courses.map((c) => [c.id, c]));
export const projectBySlug = new Map(catalog.projects.map((p) => [p.slug, p]));

/** Joins a path onto the site's base (/ai-demos/). Absolute URLs pass through. */
export function url(p: string | null | undefined = ''): string {
  if (p && /^https?:\/\//.test(p)) return p;
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${(p ?? '').replace(/^\//, '')}`;
}

export const KIND_LABELS: Record<Project['kind'], string> = {
  app: 'App',
  agent: 'Agent',
  notebook: 'Notebook',
  pipeline: 'Pipeline',
  notes: 'Write-up',
};

export const STATUS_LABELS: Record<ProjectStatus | CourseStatus, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  complete: 'Complete',
  completed: 'Earned',
  expired: 'Expired',
};

export const STATUS_STYLES: Record<ProjectStatus | CourseStatus, string> = {
  planned: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  'in-progress': 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900',
  complete: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900',
  completed: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900',
  expired: 'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900',
};

export const CREDENTIAL_LABELS: Record<Course['credential_type'], string> = {
  certification: 'Certification',
  'professional-certificate': 'Professional certificate',
  certificate: 'Certificate',
  badge: 'Badge',
  'course-completion': 'Course',
  none: 'Self-study',
};

export const AI_LEVEL_LABELS: Record<Project['ai_assistance']['level'], string> = {
  none: 'Hand-written',
  minimal: 'Minimal AI assistance',
  pair: 'AI pair programming',
  'agent-led': 'Agent-led, human-directed',
};

/** "2026-12-20" → "Dec 2026"; "2026-12" → "Dec 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const [y, m] = value.split('-').map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
