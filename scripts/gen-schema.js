#!/usr/bin/env node
/**
 * Regenerate the JSON Schemas from the Zod definitions.
 *
 * The Zod schema is the single source of truth: the aggregator imports it,
 * plugin repos point their editor at the generated JSON Schema.
 */
import { writeFileSync } from 'node:fs';
import { z } from 'zod';
import { pluginSchema, presetsSchema } from '../src/schema.js';

const BASE = 'https://raw.githubusercontent.com/dataforte-audio/site-spec/v1';

const emit = (schema, file, { $id, title, description }) => {
  const json = z.toJSONSchema(schema, {
    target: 'draft-2020-12',
    io: 'input',
    reused: 'inline'
  });
  const doc = { $schema: 'https://json-schema.org/draft/2020-12/schema', $id, title, description, ...json };
  delete doc.$schema;
  doc.$schema = 'https://json-schema.org/draft/2020-12/schema';
  writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`wrote ${file}`);
};

emit(pluginSchema, new URL('../plugin.schema.json', import.meta.url), {
  $id: `${BASE}/plugin.schema.json`,
  title: 'Dataforte plugin site fragment',
  description: 'site/plugin.json — the style-neutral page data a plugin repo publishes for the Dataforte site.'
});

emit(presetsSchema, new URL('../presets.schema.json', import.meta.url), {
  $id: `${BASE}/presets.schema.json`,
  title: 'Dataforte plugin preset table',
  description: 'site/presets.json — generated preset names, values and per-preset images.'
});
