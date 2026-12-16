# Demo specification

## Requirements

### Requirement: Clean corpus

A spec in the demo corpus uses the canonical words only; the JavaScript phrase, not from a template
literal, is the one permitted exception in `vocabulary.json`.

#### Scenario: The allowed phrase is permitted

- **WHEN** the demo corpus is checked
- **THEN** `vocab check --config examples/demo/vocabulary.json` exits 0
