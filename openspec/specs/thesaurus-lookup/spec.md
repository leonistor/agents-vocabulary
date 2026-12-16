# thesaurus-lookup Specification

## Purpose

Gives an author deciding a canonical word quick access to synonyms and semantic neighbours, so a
candidate can be checked for collisions with words the project already uses — an authoring aid, not a
gate input.

## Requirements

### Requirement: Synonyms and neighbours

`vocab synonyms <word>` SHALL query Datamuse's `rel_syn` relation and `vocab neighbours <phrase>`
SHALL query Datamuse's `ml` relation, each with a limit from 1 to 100 (default 20), keylessly over
HTTPS. Plain output SHALL print one word per line in returned order; `--json` SHALL print
`{ mode, query, results }` with the returned `word`, `score` and `tags` where present.

#### Scenario: Synonyms are listed

- **WHEN** `vocab synonyms template --limit 5` runs
- **THEN** it requests `rel_syn=template&max=5` and prints the returned words one per line

#### Scenario: A phrase is looked up by meaning

- **WHEN** `vocab neighbours "design artifact" --json` runs
- **THEN** it requests `ml=design+artifact` and prints the results as JSON under the query

### Requirement: Lookup failures are clear

A network error, timeout, non-2xx response, malformed JSON, non-array response or result item
without a string `word` SHALL exit 1 with an error naming the query; an invalid or out-of-range
`--limit` or a missing query SHALL fail before any request. Result items SHALL be validated objects
with a non-empty string `word` and optional `score` and `tags`. The lookup commands SHALL never be
called by `check`, `table` or `spread`.

#### Scenario: Bad limit is rejected up front

- **WHEN** `--limit 0` or a non-integer is passed
- **THEN** the command exits 1 before making a request

#### Scenario: Datamuse is unreachable

- **WHEN** the request throws or returns a non-2xx status
- **THEN** the command exits 1 with a message that names the failed query

#### Scenario: Malformed response bodies name the query

- **WHEN** the response body is not JSON, is not an array, or contains an item without a string `word`
- **THEN** the command exits 1 with an error naming the query
