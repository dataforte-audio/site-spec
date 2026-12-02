#!/usr/bin/env node
/**
 * site-check — validate a plugin's site/ fragment.
 *
 *   site-check [dir]        default: ./site
 *   site-check --json       machine-readable output (used by CI)
 *
 * Exit codes: 0 valid (warnings allowed), 1 invalid, 2 usage error.
 */
import { validateFragment } from '../src/validate.js';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const dir = args.find((a) => !a.startsWith('-')) ?? 'site';

const result = validateFragment(dir);

if (asJson) {
  console.log(JSON.stringify({ dir, ...result }, null, 2));
} else {
  for (const w of result.warnings) console.warn(`warning: ${w}`);
  for (const e of result.errors) console.error(`error: ${e}`);
  if (result.ok) {
    const { data, presets } = result;
    console.log(
      `ok: ${dir} — ${data.id} (${data.name}), ${presets ? `${presets.length} presets, ` : ''}` +
        `${data.gallery.length} gallery images, ${data.demos.length} demos` +
        `${result.warnings.length ? `, ${result.warnings.length} warnings` : ''}`
    );
  } else {
    console.error(`failed: ${dir} — ${result.errors.length} error(s)`);
  }
}

process.exit(result.ok ? 0 : 1);
