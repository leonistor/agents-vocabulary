# Spec Delta

## MODIFIED Requirements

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
