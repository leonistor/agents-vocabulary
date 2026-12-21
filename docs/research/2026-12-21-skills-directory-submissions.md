# Skills directory submissions

Fourth roadmap item. Snapshot taken 2026-12-21; registry rules change faster than this file, so
re-open the linked pages before submitting. Both skills already ship in the npm package under
`skills/`, but npm installs files without placing them in an agent skill root — discovery needs a
separate venue. This note ranked venues for Leo's pick; the resulting submissions are recorded
under Outcome.

## Recommendation

**Seed skills.sh first, then open the `Sagargupta16/awesome-skills` PR.** skills.sh is the only
venue that combines a large cross-agent audience, zero review gate and compatibility with the repo
as it stands: it discovers `skills/<name>/SKILL.md` automatically and lists a skill after users run
`npx skills add <owner>/<repo>`. There is no form, no approval and no metadata to maintain — the
listing follows from install telemetry ([FAQ](https://www.skills.sh/docs/faq),
[maintainer, issue #880](https://github.com/vercel-labs/skills/issues/880)). The awesome-skills PR
is the first venue with an actual submission step that accepts a new project without a star floor.
Both are reversible: a listing can be ignored and a PR withdrawn.

Official directories are deliberately ranked lower. They offer endorsement, but skills are **not**
a standalone submission type — each needs a plugin bundle, a paid Claude plan or a verified OpenAI
developer identity, and a review of undetermined length
([Claude publish docs](https://claude.com/docs/directory/publish),
[OpenAI submission docs](https://developers.openai.com/plugins/deploy/submission)).

## Candidates

Format, gate, effort and live status are the four axes the roadmap asks for; "fit" judges whether
the venue suits a CLI-backed vocabulary skill that ships two `SKILL.md` folders in a monorepo.

| Venue | Type | Format | Gate | Effort | Live / fit |
| --- | --- | --- | --- | --- | --- |
| [skills.sh](https://www.skills.sh/docs) / [vercel-labs/skills](https://github.com/vercel-labs/skills) | Install-count directory + CLI; 2M installs, 69k skills reported Feb 2026 ([Vercel](https://vercel.com/blog/skills-night-69000-ways-agents-are-getting-smarter)) | `SKILL.md` with `name` + `description` in a public repo; `skills/` discovered to 3 levels | None. Listing from anonymous install telemetry; opt-out (`DISABLE_TELEMETRY=1`, `DO_NOT_TRACK=1`) also prevents listing | Minutes | **Active** (v1.12.1, same-week commits 2026-12-21). **Best fit** — repo layout already matches |
| [Sagargupta16/awesome-skills](https://github.com/Sagargupta16/awesome-skills) | CI-checked curated list, 54★, pushed 2026-12-19 | One table row: `\| [Name](URL) \| Description (≤80 chars) \| Works with \|` | Real `SKILL.md`, open-source licence, install README, push within 180 days, not a fork; CI checks links; auto-merges when checks pass and author starred | 15–30 min | **Active. Best first PR** — explicitly no star/age floor |
| [agentskill.sh](https://agentskill.sh/submit) | Directory with submit form, analytics, 100k+ skills | Standard `SKILL.md`; folder name = `name`, body <500 lines, resources linked | Automated: 12-category static security scan, 0–100 score; low scores warn or require confirmation. No published human criteria | Minutes (form + repo URL) | **Active** (daily hash sync, GitHub webhook). Cross-agent; good if a scored badge and analytics matter |
| Submit-form aggregators: [skillsmp](https://skillsmp.com/), [claudeskills.info](https://claudeskills.info/submit/), [skillsdirectory.com](https://www.skillsdirectory.com/about), [mcp.directory](https://mcp.directory/submit-skill) | Crawler-fed skill indexes; some add a public grade | Submit a repo / `SKILL.md` URL; `SKILL.md` must have valid frontmatter and a licence | Light manual or automated review, hours to days; skillsdirectory grades network calls and script writes rather than rejecting them | Minutes each | **Mostly active**; authority varies. Good in a batch; disclose the two network commands |
| [Claude directory](https://claude.ai/directory/manage) | Anthropic official catalog, one listing across apps | Plugin bundle: `.claude-plugin/plugin.json`, `skills/<name>/SKILL.md`, README ≥40 words, licence | Paid plan (Pro/Max/Ultra/Team/Enterprise), public GitHub repo; automated validation + security scan each version; some findings held for a reviewer. "Skills aren't a submission type on their own" | Medium — portal, metadata hygiene, review wait | **Active.** High endorsement, high cost; only if official listing is wanted |
| [OpenAI plugin directory](https://platform.openai.com/plugins) | Official catalog for ChatGPT + Codex | ZIP with root `plugin.json` (`name`, `version`, `description`), `skills/`; skills-only packages skip MCP review cases but still need a primary icon | Verified developer identity, org/project rights, ZIP upload, automated checks, human review, then explicit publish | Medium–high | **Active.** Same trade-off as Claude; no paid plan but identity verification |
| [heilcheng/awesome-agent-skills](https://github.com/heilcheng/awesome-agent-skills) | Curated index, 6.5k★, pushed 2026-12-21 | One README line, ≤100 chars, under `## Community Skills` | Hard gate: ≥20★ and older than 14 days; automated check; weekly batch triage | Minutes + wait | **Active.** Apply after traction |
| [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) | Cross-agent curated list, 38k★, pushed 2026-12-15 | One line, ≤10 words, PR title `Add skill: author/skill-name` | "Real community usage" — brand-new skills explicitly rejected; maintainer may decline | Minutes + wait | **Active.** Apply after traction |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | Large Claude-centric list, 82k★ | Copy a `skill-name/SKILL.md` folder into their repo; alphabetical link, real use case and attribution | Real problem, documented, tested, safe; human review with a large queue | 20–45 min + wait | **Active but slow.** Optional, after traction |

## Ranked shortlist

1. **skills.sh** — recommended. No gate, largest reach, zero new metadata; the npm tarball's
   `skills/` layout is already what it scans. Listings are telemetry-driven, so timing after the
   first install is undocumented (hours to days, per [issue #880](https://github.com/vercel-labs/skills/issues/880)).
2. **Sagargupta16/awesome-skills** — first concrete PR; no star floor and CI auto-merge.
3. **Submit-form aggregators** — skillsmp, claudeskills.info, skillsdirectory.com, mcp.directory;
   minutes each. Lower rank because authority and persistence are weaker than a maintained list.
4. **agentskill.sh** — explicit form + security score + analytics; worth it only if a badge and
   usage numbers justify a fourteenth directory.
5. **Official directories** (Claude, OpenAI) — highest endorsement, highest effort. Defer unless
   Leo wants a plugin bundle listing; then budget for a paid plan or verified identity and a review
   of unknown length.
6. **Traction-gated lists** (heilcheng, VoltAgent, ComposioHQ) — revisit after ~20★ / two weeks.

## Submission checklist

1. **Verify the source.** Both folders have `SKILL.md` with `name` matching the folder and a
   `description`; bodies stay under 500 lines; `references/gate-rules.md` is linked from the
   maintenance skill. Optionally run `skills-ref validate ./skills/<name>` ([spec](https://agentskills.io/specification)).
2. **Disclose the network boundary.** `vocab synonyms` and `vocab neighbours` call keyless
   Datamuse; the deterministic commands stay offline. Say this plainly in listing copy — hidden
   remote fetching is on Sagargupta16's "not accepted" list, and graded directories scan for it.
3. **Add the GitHub topic** `agent-skill` to `leonistor/agents-vocabulary` so crawler-fed lists and
   auto-generated indexes can find it.
4. **Seed skills.sh.** From a normal shell with telemetry on, run
   `npx skills add leonistor/agents-vocabulary`, then
   `npx skills add leonistor/agents-vocabulary --list` to confirm both skills are discovered. Do not
   set `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` for that install; re-check the page later.
5. **Open the awesome-skills PR.** One row per skill, ≤80-char description, `Works with: Any`, link
   the `skills/<name>` path; run `python scripts/validate.py`, star the repo (CI auto-merge needs
   it), and answer the affiliation question in the PR template.
6. **Batch the submit forms** (rank 3) with the same short description and repo links. Record each
   resulting listing URL and date.
7. **Only on request:** wrap both skills in a plugin bundle for the Claude and/or OpenAI portal,
   with licence, README, icons and the metadata each portal requires.
8. **Record the outcome** in a follow-up change: venues listed, URLs, dates and any rejections, so
   the next review starts from evidence rather than from this snapshot.

## Not candidates

- **agentskills.io** is the format spec, not a directory: "Skill submissions — We don't maintain a
  directory of community skills" ([CONTRIBUTING.md](https://github.com/agentskills/agentskills/blob/main/CONTRIBUTING.md)).
  It lists *products* that execute skills, not individual skills.
- **MCP registries** — [Glama](https://glama.ai/mcp/servers), [PulseMCP](https://www.pulsemcp.com/servers),
  and Smithery's MCP path — do not fit: this project deliberately has no MCP server, and PulseMCP
  has [paused submissions](https://www.pulsemcp.com/submit) since 2026-09-03.
- **travisvn/awesome-claude-skills** auto-closes PRs under 10★ and explicitly closes PRs submitted
  with AI assistance ([CONTRIBUTING.md](https://github.com/travisvn/awesome-claude-skills/blob/main/CONTRIBUTING.md)).
- **PatrickJS/awesome-cursorrules** is a `.mdc` rules list, not a skills list, and has had no push
  since 2026-05-30.
- **Product Hunt / Show HN** are one-off launch spikes, not directories; useful only around a
  release, not as discovery infrastructure.

## Outcome (2026-12-21)

Leo agreed with the recommendation. Actions taken:

- **skills.sh** — seeded with `npx skills add leonistor/agents-vocabulary` from a disposable temp
  directory (telemetry on; no repo or home skill-root changes). The directory now lists the repo's
  three skills at <https://www.skills.sh/leonistor/agents-vocabulary>. The page showed 0 installs at
  check time; reindex timing is undocumented.
- **awesome-skills** — [PR #94](https://github.com/Sagargupta16/awesome-skills/pull/94)
  added `vocab-maintenance` and `vocab-view` to Development as two rows in one PR (the template
  permits several), with affiliation and the Datamuse network boundary disclosed. The repository
  was starred as the auto-merge condition. Merged 2026-12-21; both rows are live in the
  [list README](https://github.com/Sagargupta16/awesome-skills#development) and on the
  [website](https://sagargupta.online/awesome-skills/), and the maintainer's listing badge is in
  this repo's README header.
- **Not done:** the submit-form aggregators, agentskill.sh, official directories and traction-gated
  lists remain ranked options, not commitments.

## Unverified

- Listing delay on skills.sh and whether a minimum install count applies are not documented
  ([issue #880](https://github.com/vercel-labs/skills/issues/880)).
- [Smithery's skill publishing](https://smithery.ai/skills/new): sources conflict — a `skill publish`
  CLI command was added in 4.7.0 and removed in 1.1.1, and one survey says self-publish ended
  2026-10-31. Check the live form before investing.
- Submission rules for `junminhong`, `kodustech`, `libukai` and `appssemble` awesome lists were not
  verified; they are small or slowing and are not on the shortlist.
- Audience figures from third-party aggregators are secondary; only GitHub API stars/push dates and
  primary docs were treated as evidence.
