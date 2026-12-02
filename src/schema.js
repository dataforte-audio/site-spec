import { z } from 'zod';
import { categoryKeys, statuses } from './taxonomy.js';

/**
 * Relative asset path. Fragments are rendered from the plugin's own `site/`
 * directory, so every path is relative, forward-slashed and confined to it.
 * Absolute URLs are rejected on purpose: the site must not depend on an
 * external host staying up.
 */
const assetPath = (dir, extensions) =>
  z
    .string()
    .min(1)
    .max(200)
    .regex(/^[A-Za-z0-9._\-/]+$/, 'use plain relative paths: a-z 0-9 . _ - /')
    .refine((p) => !p.startsWith('/') && !p.split('/').includes('..'), 'path must stay inside site/')
    .refine((p) => p.startsWith(`${dir}/`), `path must live under ${dir}/`)
    .refine((p) => extensions.some((e) => p.toLowerCase().endsWith(e)), `expected one of ${extensions.join(', ')}`);

const imagePath = assetPath('images', ['.png', '.webp', '.jpg', '.jpeg', '.avif']);
const audioPath = assetPath('audio', ['.ogg', '.opus', '.mp3', '.flac', '.wav']);

const slug = z
  .string()
  .regex(/^[a-z][a-z0-9_]{2,31}$/, 'lowercase a-z 0-9 _, starting with a letter (3-32 chars)');

export const pluginSchema = z
  .object({
    $schema: z.string().optional(),
    schema_version: z.literal(1),

    /** Must equal the LV2 bundle id / URI last segment. Also the URL slug. */
    id: slug,
    name: z.string().min(1).max(48),
    tagline: z.string().min(1).max(160),

    status: z.enum(statuses).default('stable'),
    categories: z.array(z.enum(categoryKeys)).min(1).max(3),
    tags: z.array(z.string().min(1).max(24)).max(12).default([]),

    /** Short bullets for cards and the top of the page. */
    features: z.array(z.string().min(1).max(120)).max(8).default([]),

    /**
     * What the plugin emulates or derives from. Free text, deliberately not
     * used as the page title: product names are trademarks of their owners.
     */
    based_on: z
      .object({
        circuit: z.string().max(80).optional(),
        year: z.number().int().min(1950).max(2100).optional(),
        maker: z.string().max(80).optional(),
        note: z.string().max(240).optional()
      })
      .optional(),

    hero: imagePath,
    hero_alt: z.string().max(200).optional(),
    gallery: z
      .array(
        z.object({
          image: imagePath,
          caption: z.string().max(160).optional()
        })
      )
      .max(8)
      .default([]),

    demos: z
      .array(
        z.object({
          file: audioPath,
          title: z.string().max(80),
          preset: z.string().max(80).optional()
        })
      )
      .max(6)
      .default([]),

    /** Generated preset table (see presetsSchema); omitted when there is none. */
    presets_file: z
      .string()
      .regex(/^[A-Za-z0-9._-]+\.json$/, 'a file name inside site/')
      .optional(),

    /** Third-party components and their licences, shown on the page. */
    attribution: z
      .array(
        z.object({
          name: z.string().min(1).max(80),
          license: z.string().min(1).max(60),
          url: z.string().url().optional()
        })
      )
      .max(12)
      .default([]),

    links: z
      .object({
        /** Repo-relative markdown, linked through the GitHub blob URL. */
        docs: z.string().max(200).optional(),
        issues: z.string().url().optional(),
        homepage: z.string().url().optional()
      })
      .default({})
  })
  .strict();

export const presetsSchema = z
  .array(
    z
      .object({
        name: z.string().min(1).max(90),
        /** Normalised parameter values, keyed by parameter symbol. */
        values: z.record(z.string(), z.number()).default({}),
        /** Where the setting comes from: manual, article, artist, house. */
        source: z.string().max(200).optional(),
        artist: z.string().max(60).optional(),
        song: z.string().max(80).optional(),
        image: imagePath.optional()
      })
      .strict()
  )
  .max(32);

export const pluginKeys = Object.keys(pluginSchema.shape);
