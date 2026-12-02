# site-spec

The content contract for the Dataforte plugin website. It exists so that a
plugin's page can live in the plugin's own repository — next to the code,
the artwork and the presets it describes — without carrying any of the
site's styling.

- **`src/schema.js`** — the Zod schema; the single source of truth.
- **`plugin.schema.json`** / **`presets.schema.json`** — generated JSON
  Schemas for editors and agents (`npm run schema`).
- **`site-check`** — CLI validator used by the plugin repos' CI and by the
  aggregator before it renders a page.
- **`src/taxonomy.js`** — the closed category list, so thirteen repos cannot
  invent thirteen spellings of "overdrive".

## The contract

A plugin repository publishes one directory, `site/`, and nothing else is
read by the website:

```
site/
  plugin.json      required — the data below
  body.md          optional — long-form Markdown (no raw HTML)
  images/hero.png  required — the image referenced by "hero"
  images/*.png     optional — gallery and per-preset renders
  presets.json     optional — generated preset table
  audio/*.ogg      optional — short demos
  pages/…          optional — extra Markdown pages, listed in nav by the site
```

Every asset path is relative and confined to `site/`. Absolute URLs are
rejected: the page may not depend on an external host staying up.

```json
{
  "$schema": "https://raw.githubusercontent.com/dataforte-audio/site-spec/v1/plugin.schema.json",
  "schema_version": 1,
  "id": "eclecticmistress",
  "name": "Eclectic Mistress",
  "tagline": "1976 BBD flanger, traced circuit, four documented presets",
  "status": "stable",
  "categories": ["modulation"],
  "tags": ["flanger", "bbd", "gilmour"],
  "features": [
    "Resonant comb with the COLOR pot's feedback path",
    "Triangle LFO 0.067–8 Hz, exponential RATE",
    "MATRIX switch: flanger or fixed filter matrix"
  ],
  "based_on": { "circuit": "Electric Mistress V2", "year": 1976 },
  "hero": "images/hero.png",
  "hero_alt": "Eclectic Mistress at its default settings",
  "gallery": [{ "image": "images/pedal.png", "caption": "Front panel" }],
  "demos": [{ "file": "audio/01-demo.ogg", "title": "Animals, 1977", "preset": "Gilmour Animals '77" }],
  "presets_file": "presets.json",
  "attribution": [{ "name": "DPF", "license": "GPL-2.0-or-later", "url": "https://github.com/DISTRHO/DPF" }],
  "links": { "docs": "docs/INTERNALS.md" }
}
```

`id` **must equal the LV2 bundle id** (the last segment of the plugin URI).
It is the page's URL slug and must never change.

### presets.json

Generated from the repo's own preset source (the same file `make presets`
already reads), so the site's preset table cannot drift from the plugin. The
site prints them as a table — one row per preset — rather than rendering an
image each:

```json
[
  {
    "name": "Gilmour Animals '77",
    "values": { "rate": 3.2, "range": 6.0, "color": 4.1 },
    "source": "Animals, Pink Floyd, 1977",
    "artist": "David Gilmour",
    "song": "Dogs"
  }
]
```

## What the fragment must not contain

- **HTML or CSS.** Style lives only in the aggregator.
- **Download links or versions.** These are read from GitHub Releases at
  build time; hand-written ones rot.
- **Screenshots made by hand.** `make site` renders them from the plugin's
  own artwork, so they cannot go stale.

## Use it

```bash
# in a plugin repo
npx --yes -p "github:dataforte-audio/site-spec#v1" site-check site

# in the aggregator
npm i github:dataforte-audio/site-spec#v1
```

## CI

`.github/workflows/validate-site.yml` is a reusable workflow:

```yaml
# .github/workflows/site.yml in a plugin repo
name: site
on:
  push:
    paths: ['site/**', 'presets/**', 'Makefile', 'tools/**']
  pull_request:
jobs:
  validate:
    uses: dataforte-audio/site-spec/.github/workflows/validate-site.yml@v1
```

## Versioning

Bump `schema_version` and tag `v2` only for a breaking change. Within v1 the
schema may gain optional fields; the aggregator tolerates a fragment that
lacks them and degrades to the README fallback when a required field is
missing or invalid — a plugin repo can never break the site build.
