# Proposal: `examples/blood/` and a public home for `vocab-pilot`

Follow-up to [`2026-12-23-blood-lexicon-comparison.md`](2026-12-23-blood-lexicon-comparison.md) and [`2026-12-23-blood-vocab-pilot.md`](2026-12-23-blood-vocab-pilot.md). `examples/blood/` landed as proposed; the CI loop in §3 remains postponed in `ROADMAP.md` §Wishlist.

## 1. Add `examples/blood/`

Match the existing example pattern (`examples/servers/`, `examples/twenty/`, …): a self-contained, runnable fixture plus a README that inlines the table and config.

| File | Contents |
|---|---|
| `examples/blood/vocabulary.json` | Exact config from `01327ac`: 3 terms (`options`/`opts`, `config`/`cfg`, `context`/`ctx`), 6 phrase-level reason-bearing allows, `root: "."`, corpus pointing at the fixture's sample files, `exclude: ["AGENTS.md"]` |
| `examples/blood/AGENTS.md` | Generated table (`vocab table --write`) plus the target-state guard: "Until a rename lands, call today's API name; `docs/lexicon.md` pairs live APIs with planned ones" |
| `examples/blood/corpus/*.md` | 2–3 small verbatim excerpts from Blood's MIT-licensed `docs/lexicon.md`, `docs/guide/naming.md`, `docs/guide/language.md` and `skills/blood/SKILL.md` that show both the `Opts`/`Cfg`/`Ctx` ban and the English `"opts in"` / `"opts into"` senses — enough that `vocab check` has real hits and real allow coverage |
| `examples/blood/README.md` | Blood summary; why its Lexicon is a *complement*, not a competitor (closed API grammar + declaration lints vs. open prose contract); honest oracle verdict; the two gate-bites probes (retired hit, stale allow); `vocab spread` totals (`opts` 10,647, `cfg` 30,201, `ctx` 18,093); the `_`-compound boundary limitation; run commands; links to the fork branch and both research notes |

Update three existing places in the same change: add `### examples/blood/ — Blood` to `README.md` §Real glossaries (correcting the "five vocabularies" count), add the row to `docs/demo.md` §Examples and next steps, and link the example from `docs/research/2026-12-23-blood-vocab-pilot.md`. Include the exact base (`79e81d3`) and head (`01327ac`) SHAs in the README so the comparison is reproducible.

## 2. Public GitHub home for `vocab-pilot`

Blood (`anomalyco/blood`) states **"We're not taking outside pull requests"**, and the nine-repo demo already used personal public forks for compare links. Done (2026-12-23): public fork [`leonistor/blood`](https://github.com/leonistor/blood), branch `vocab-pilot` pushed at `01327ac`; `origin` still points at `anomalyco/blood`, no upstream PR, issue, or comment was touched.

```sh
cd ~/srcs/blood
gh repo fork anomalyco/blood --clone=false
git remote add fork git@github.com:leonistor/blood.git
git push -u fork vocab-pilot
```

Compare link (HTTP 200 verified) for `examples/blood/README.md`:

```
https://github.com/anomalyco/blood/compare/dev...leonistor:vocab-pilot
```

(base `79e81d3` on `dev`, head `01327ac`).

**Alternative:** a brand-new small public repo `leonistor/blood-vocab-pilot` containing only `vocabulary.json`, the `AGENTS.md` diff, the probes and a README. Easier to keep forever, but loses the real repo context and the GitHub compare diff; only pick it if you don't want a full Blood fork under your account.

## 3. Keeping the pilot available as `vocab` evolves

1. **Make the fixture self-contained.** The example's own `vocabulary.json`, corpus excerpts, and generated `AGENTS.md` are the durable artifact; the fork is evidence, not a runtime dependency. If the fork is deleted or Blood's docs change, `bun run src/cli.ts check --config examples/blood/vocabulary.json` and `table --check examples/blood/AGENTS.md` still pass.
2. **Pin SHAs, link the branch.** Branch refs on a fork move when you rebase or sync; committing base `79e81d3` and head `01327ac` in the README keeps the claim true even if `vocab-pilot` is later rewritten.
3. **Guard the examples in CI (clarification).** `.github/workflows/ci.yml` currently runs `bun test`, `typecheck`, `openspec validate`, `status --check`, `changelog --check`, but never invokes the CLI on `examples/`. `README.md` claims "each passes `vocab check` and `vocab table --check` from the repository root" — that claim can rot silently whenever config validation or table rendering changes. One step after `bun install --frozen-lockfile` would enforce it for all 6 current examples (7 once `examples/blood/` lands); verified passing today:

   ```yaml
      - name: Check examples
        run: |
          for cfg in examples/*/vocabulary.json; do
            dir="$(dirname "$cfg")"
            bun run src/cli.ts check --config "$cfg"
            bun run src/cli.ts table --check "$dir/AGENTS.md" --config "$cfg"
          done
   ```

   On a mismatch CI fails with the example's `path:line: word` or "table not in sync", naming the fixture that needs updating. That is what "protects all examples as the CLI evolves" means: a regression in `src/` cannot ship with stale example configs or generated tables.
4. **Sync rule for CLI changes.** If a future `vocab` change alters the table format or config schema (e.g. `status: live | target`, or rejecting `allow.phrase` equal to a retired phrase), update `examples/blood/` in the same change and re-run the example checks; note the `vocab` version that produced the snapshot (`0.3.1` today).
5. **Keep the reasoning next to the example.** The comparison and the oracle verdict already live in `docs/research/`; the example README should link them and carry the short answer ("narrow prose-contract complement; not a replacement for Blood's lints or ratchets"), so the caveat survives even if the fork goes away.

## 4. Decisions and settled refusals

- **Settled — public home:** fork `leonistor/blood` created, `vocab-pilot` pushed at `01327ac` (the standalone small mirror alternative was not needed).
- **Open — example loop in `vocab`'s CI:** step 3 above; add it when landing `examples/blood/`, or leave the example checks as a manual README claim.
- **Declined (Leo, 2026-12-23) — `vocab check` in Blood's CI:** "no, doesn't add value". No `agents-vocabulary` dependency in Blood's CI or `tools/kaizen-check`; the pilot stays a local prose contract, not a gate there.
