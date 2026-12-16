# siterr — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **blueprint** | the concrete third-party design artifact a mold is morphed from: a vendored Astro design or one 8B HTML design, before it becomes a mold | *design source* | a blueprint is morphed into a mold; upstream names survive in paths, product names and records |
| **mold** | the design-authoring unit: molds/<name>/ — production design layer, specimen, preview, catalogue, mappings, provenance | *meta-template*, *theme*, *design package*, *template* | retired from live code, specs and docs by mold-catalogue-migration; records keep it |
| **morphing** | the process turning a blueprint into a mold: rights → captures → inventory → tokens → shell → slice → views → regression | *extraction* | records keep their words: docs/research/** and openspec/changes/archive/** still say extraction |
| **specimen** | a mold's synthetic, realm-agnostic content and assets, used only to preview and stress it | *demo content*, *sample content* | fixture survives for a test input; a demo site is a rendered site, not a specimen |
| **catalogue** | the component preview surface of a mold, including defining states | *storybook* | the tool keeps its own name (Astrobook, Storybook) |
| **mapping** | the reviewed pair (mold, realm): adapter, views, content map, compatibility record | *content mapping* | pair directories only; never the cartesian product |
| **content map** | the gap matrix inside a mapping: source slot → realm field or formatter → component | *mapping document* | missing / decorative / adapted / cut are its vocabulary |
| **skeleton** | a mold's page composition — Astro with named props, preserving source order | *page template* | does not replace view |
| **view** | a mapping's renderer for one realm page; owns the literal data-caret bindings | — | defined by view-contract |
| **slot** | a named prop or area on a mold component that accepts presentation values | — | a slot takes a formatted value, never a realm entity |
| **adapter** | a mapping's module building component props from realm data through the realm's formatters | — | reviewed code, not a field map |
| **preview** | the standalone app running a mold with its specimen | *demo site* | a demo site is a rendered site, not a specimen |
| **provenance** | source identity, licence decisions per kind, notices, captures, sign-offs | *attribution file* | notices travel into production when code is adapted |
| **realm** | a content domain and its schema (real-estate, restaurant, …) | — | unchanged |

Kept on purpose: `docs/research/**` records, the archive, upstream names in paths and product names,
the Astrobook/Storybook tool names, the JavaScript term "template literal", and `fixture` in tests.
