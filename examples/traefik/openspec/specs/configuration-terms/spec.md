# Configuration terms (sample)

Traefik's user docs call the startup configuration **install configuration** and the
provider-built configuration **routing configuration**. The documentation style guide says:
Don't write "static configuration" or "dynamic configuration" in new text. Older pages used those
terms; new pages use install configuration and routing configuration.

#### Scenario: Referring to the docs

- **WHEN** a page describes entrypoints set before startup
- **THEN** it says install configuration

#### Scenario: Referring to providers

- **WHEN** a page describes routers, services and middlewares produced at runtime
- **THEN** it says routing configuration
