# traefik — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **install configuration** | the startup configuration set before Traefik runs (entrypoints, providers, global options); the code calls it static configuration | *static configuration* | user-facing docs use install configuration; code keeps static |
| **routing configuration** | the configuration produced at runtime by providers (routers, services, middlewares); the code calls it dynamic configuration | *dynamic configuration* | user-facing docs use routing configuration; code keeps dynamic |

Kept on purpose: the documentation style guide's rule quoting the retired pair. It is an allow entry with a reason, not an exemption. The retired pair stays in the archive record, which the config excludes.
