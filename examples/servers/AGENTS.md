# servers — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **target** | one machine in the fleet; its risk class decides what an agent may do | *server*, *machine*, *box* | server, machine and box survive as English, not as the fleet's noun |
| **stack** | a self-hosted compose app on a stacks host | *tool* | tool survives for an agent's tool call and tooling |
| **app** | a project's deployed surface on a target | — | not one-to-one with a deployment entry |
| **instrument** | a workstation utility beside the fleet | — | declared for visibility only |
| **subject** | the umbrella over target, stack, app and instrument | — | used by the console inventory |

Kept on purpose: English senses ("a path on a machine", "machine-readable", "off-box"), software
roles ("git server", "SSH-only server"), the hostname `server.vitrina.promo`, the path `/srv/tools`,
and frozen scenario names. Each is an allow entry with a reason, not an exemption.
