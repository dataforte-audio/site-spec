import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { validateFragment } from '../src/validate.js';

// 1x1 transparent PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'site-spec-'));
  mkdirSync(join(dir, 'site', 'images'), { recursive: true });
  mkdirSync(join(dir, 'site', 'audio'), { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(dir, 'site', name), typeof content === 'string' ? content : content);
  }
  return dir;
}

const minimal = (overrides = {}) =>
  JSON.stringify({
    schema_version: 1,
    id: 'testplugin',
    name: 'Test Plugin',
    tagline: 'A plugin for testing',
    categories: ['overdrive'],
    hero: 'images/hero.png',
    ...overrides
  });

test('accepts a minimal fragment', () => {
  const dir = fixture({ 'plugin.json': minimal(), 'images/hero.png': PNG, 'body.md': '# Hi\n' });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.equal(r.data.id, 'testplugin');
  assert.equal(r.data.status, 'stable', 'defaults are applied');
  rmSync(dir, { recursive: true, force: true });
});

test('rejects a missing hero file', () => {
  const dir = fixture({ 'plugin.json': minimal() });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /hero/);
  rmSync(dir, { recursive: true, force: true });
});

test('rejects an unknown category', () => {
  const dir = fixture({ 'plugin.json': minimal({ categories: ['phaser'] }), 'images/hero.png': PNG });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /categories/);
  rmSync(dir, { recursive: true, force: true });
});

test('rejects an absolute asset path', () => {
  const dir = fixture({ 'plugin.json': minimal({ hero: '/images/hero.png' }), 'images/hero.png': PNG });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  rmSync(dir, { recursive: true, force: true });
});

test('rejects an id that is not a bundle id', () => {
  const dir = fixture({ 'plugin.json': minimal({ id: 'Eclectic Mistress' }), 'images/hero.png': PNG });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /id/);
  rmSync(dir, { recursive: true, force: true });
});

test('rejects unknown keys so agent typos fail loudly', () => {
  const dir = fixture({ 'plugin.json': minimal({ taglines: 'typo' }), 'images/hero.png': PNG });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  rmSync(dir, { recursive: true, force: true });
});

test('warns, but does not fail, without body.md', () => {
  const dir = fixture({ 'plugin.json': minimal(), 'images/hero.png': PNG });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, true);
  assert.match(r.warnings.join(), /body\.md/);
  rmSync(dir, { recursive: true, force: true });
});

test('validates the preset table and its images', () => {
  const dir = fixture({
    'plugin.json': minimal({ presets_file: 'presets.json' }),
    'images/hero.png': PNG,
    'body.md': 'x',
    'presets.json': JSON.stringify([
      { name: 'Gilmour', values: { rate: 3.2 }, artist: 'David Gilmour', image: 'images/p1.png' }
    ])
  });
  const r = validateFragment(join(dir, 'site'));
  assert.equal(r.ok, false);
  assert.match(r.errors.join(), /p1\.png/);
  rmSync(dir, { recursive: true, force: true });
});
