# fastapi — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **path operation** | a FastAPI handler declared for a path plus an HTTP method (or a WebSocket), with a path operation decorator | *endpoint* | kept synonym mentions and external URLs are allow entries; the release notes and OTLP telemetry docs are out of corpus |

Kept on purpose: the deliberate synonym mentions in the tutorial and editor-support docs ("also known as: endpoints, routes", "routes, endpoints", commonly called an "endpoint" or a "route") and the external Starlette URL. Each is an allow entry with a reason, not an exemption. `endpoint` stays in the archive record, which the config excludes.
