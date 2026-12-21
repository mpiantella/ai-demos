import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Project READMEs are rendered as the body of each project page. Metadata comes from the
// generated src/data/catalog.json (built from project.yaml by scripts/catalog.mjs).
const readmes = defineCollection({
  loader: glob({
    pattern: ['*/README.md', '!_*/**'],
    base: '../projects',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
});

export const collections = { readmes };
