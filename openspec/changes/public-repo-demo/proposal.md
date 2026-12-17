# Proposal

## Why

The method has been proven on unit tests, two adapted example glossaries and a synthetic skill
eval, but never run end to end on a live public repository. The big demo exercises the whole
method on six popular public repos and three public repos from Leo's account on real branches, so
the friction surfaces with measured before/after evidence.

## What Changes

- Clone and branch nine repos under `/Users/leo/work/vocab-demo/<repo>/` on `vocab-demo`; push
  each branch to `leonistor/<repo>` (personal forks for the six external repos) so the write-up
  links real compare URLs.
- Wave 1 — Twenty CRM, Yazi, ripgrep. For each: pick a concept cluster, write `vocabulary.json`,
  seed the generated vocabulary table in the repo's agent contract, add the guard, sweep the
  chosen prose corpus, and measure `vocab spread` before and after.
- Wave 2 — FastAPI, Excalidraw, Traefik (remaining external picks) and servers-fleet, grimoire,
  remindit-app-pwa (Leo's public repos), same shape; `servers-fleet` also replaces its
  hand-written vocabulary guard with the CLI.
- Record the outcomes in `docs/research/2026-12-17-public-repo-demo.md`: repo list, one paragraph
  per repo, before/after spread, commit SHAs, compare URLs and docs gaps.
- Commit the best configs under `examples/<repo>/` in the existing example shape.
- Apply the doc fixes the runs prove to `README.md` / `docs/method.md`.
- No CLI or spec behaviour changes; the other candidates (Click, Payload, Immich, Zellij,
  Syncthing, Cobra, al-yo-bo, my-opencode-config) stay listed in the research note as candidates.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Practice, research and examples only; `skip_specs: true`.

## Impact

`docs/research/2026-12-17-public-repo-demo.md`, `examples/<repo>/**`, `README.md` /
`docs/method.md` if the runs demand, local clones under `/Users/leo/work/vocab-demo/`, and
`vocab-demo` branches on `leonistor/<repo>`. No runtime code or dependency changes.
