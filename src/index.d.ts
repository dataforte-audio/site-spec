/**
 * Hand-written types for the contract package. The runtime shape is defined
 * by Zod in schema.js; this file exists so consuming TypeScript builds (the
 * site) get useful completion without a build step in this package.
 */
import type { ZodTypeAny } from 'zod';

export declare const pluginSchema: ZodTypeAny;
export declare const presetsSchema: ZodTypeAny;
export declare const pluginKeys: string[];

export interface ValidationIssue {
  errors: string[];
  warnings: string[];
}

export interface PluginFragment {
  schema_version: 1;
  id: string;
  name: string;
  tagline: string;
  status: 'stable' | 'beta' | 'experimental' | 'archived';
  categories: string[];
  tags: string[];
  features: string[];
  based_on?: { circuit?: string; year?: number; maker?: string; note?: string };
  hero: string;
  hero_alt?: string;
  gallery: Array<{ image: string; caption?: string }>;
  demos: Array<{ file: string; title: string; preset?: string }>;
  presets_file?: string;
  attribution: Array<{ name: string; license: string; url?: string }>;
  links: { docs?: string; issues?: string; homepage?: string };
}

export interface PresetFragment {
  name: string;
  values: Record<string, number>;
  source?: string;
  artist?: string;
  song?: string;
  image?: string;
}

export interface ValidationResult extends ValidationIssue {
  ok: boolean;
  data: PluginFragment | null;
  presets?: PresetFragment[] | null;
}

export declare function validateFragment(siteDir: string): ValidationResult;

export declare const categories: Array<{ key: string; label: string }>;
export declare const categoryKeys: string[];
export declare function categoryLabel(key: string): string;
export declare const categoryOrder: Record<string, number>;
export declare const statuses: string[];
export declare function statusLabel(key: string): string;
