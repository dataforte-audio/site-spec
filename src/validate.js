import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pluginSchema, presetsSchema } from './schema.js';

const IMAGE_BUDGET = 1_500_000;
const AUDIO_BUDGET = 3_000_000;
const TOTAL_BUDGET = 25_000_000;

const kb = (n) => `${Math.round(n / 1024)} kB`;

/**
 * Validate one plugin's `site/` directory.
 *
 * Returns { ok, errors, warnings, data } and never throws: the aggregator and
 * the plugin CI both want to degrade to a fallback page rather than fail.
 */
export function validateFragment(siteDir) {
  const root = resolve(siteDir);
  const errors = [];
  const warnings = [];

  const manifest = join(root, 'plugin.json');
  if (!existsSync(manifest)) {
    return { ok: false, errors: [`${manifest} does not exist`], warnings, data: null };
  }

  let raw;
  try {
    raw = JSON.parse(readFileSync(manifest, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`${manifest}: invalid JSON (${err.message})`], warnings, data: null };
  }

  const parsed = pluginSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const where = issue.path.length ? issue.path.join('.') : '(root)';
      errors.push(`${where}: ${issue.message}`);
    }
    return { ok: false, errors, warnings, data: null };
  }

  const data = parsed.data;
  if (data.$schema === undefined) {
    warnings.push('no "$schema" key: editors and agents cannot validate this file as you type');
  }

  let total = 0;
  const checkFile = (rel, budget, kind) => {
    const file = join(root, rel);
    if (!existsSync(file)) {
      errors.push(`${kind} "${rel}" does not exist`);
      return false;
    }
    const size = statSync(file).size;
    total += size;
    if (size > budget) {
      warnings.push(`${kind} "${rel}" is ${kb(size)}; soft budget is ${kb(budget)}`);
    }
    return true;
  };

  checkFile(data.hero, IMAGE_BUDGET, 'hero');
  for (const g of data.gallery) checkFile(g.image, IMAGE_BUDGET, 'gallery image');
  for (const d of data.demos) checkFile(d.file, AUDIO_BUDGET, 'demo');

  let presets = null;
  if (data.presets_file) {
    const file = join(root, data.presets_file);
    if (!existsSync(file)) {
      errors.push(`presets_file "${data.presets_file}" does not exist`);
    } else {
      try {
        const parsedPresets = presetsSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
        if (!parsedPresets.success) {
          for (const issue of parsedPresets.error.issues) {
            errors.push(`${data.presets_file}[${issue.path.join('.')}]: ${issue.message}`);
          }
        } else {
          presets = parsedPresets.data;
          for (const p of presets) if (p.image) checkFile(p.image, IMAGE_BUDGET, 'preset image');
        }
      } catch (err) {
        errors.push(`${data.presets_file}: invalid JSON (${err.message})`);
      }
    }
  }

  if (existsSync(join(root, 'body.md'))) {
    const body = readFileSync(join(root, 'body.md'), 'utf8');
    if (/<[a-z][\s\S]*>/i.test(body)) {
      warnings.push('body.md contains raw HTML; it is rendered as Markdown only');
    }
  } else {
    warnings.push('no body.md: the page will only show the tagline and features');
  }

  if (total > TOTAL_BUDGET) {
    warnings.push(`site/ assets total ${kb(total)}; soft budget is ${kb(TOTAL_BUDGET)}`);
  }
  if (data.tagline.length > 100) {
    warnings.push('tagline is over 100 characters; cards may truncate it');
  }

  return { ok: errors.length === 0, errors, warnings, data, presets };
}
