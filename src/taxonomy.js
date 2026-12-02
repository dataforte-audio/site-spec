/**
 * Closed taxonomy for plugin categories.
 *
 * Keys are stable identifiers used in `site/plugin.json` and in URLs;
 * labels are what the website prints. Adding a category is a schema change
 * (bump the spec version) so the site never has to guess at a stray spelling.
 */
export const categories = [
  { key: 'overdrive', label: 'Overdrive' },
  { key: 'distortion', label: 'Distortion' },
  { key: 'fuzz', label: 'Fuzz' },
  { key: 'boost', label: 'Boost' },
  { key: 'compressor', label: 'Compressor' },
  { key: 'modulation', label: 'Modulation' },
  { key: 'delay', label: 'Delay' },
  { key: 'reverb', label: 'Reverb' },
  { key: 'eq-filter', label: 'EQ & Filters' },
  { key: 'pitch-octave', label: 'Pitch & Octaves' },
  { key: 'amp-cab', label: 'Amps & Cabs' },
  { key: 'midi', label: 'MIDI' },
  { key: 'instrument', label: 'Instruments' },
  { key: 'utility', label: 'Utility' }
];

export const categoryKeys = categories.map((c) => c.key);

/** Display order for the site's filter bar and index sections. */
export const categoryOrder = Object.fromEntries(categoryKeys.map((k, i) => [k, i]));

export const categoryLabel = (key) =>
  categories.find((c) => c.key === key)?.label ?? key;

export const statuses = ['stable', 'beta', 'experimental', 'archived'];

export const statusLabel = (key) =>
  ({ stable: 'Stable', beta: 'Beta', experimental: 'Experimental', archived: 'Archived' })[key] ?? key;
