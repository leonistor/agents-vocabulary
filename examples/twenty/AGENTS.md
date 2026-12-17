# twenty — sample agent contract

This table is generated from `vocabulary.json` by `vocab table --write AGENTS.md`.

## Vocabulary

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **company** | a CRM record of a business or organization; the Companies object holds them | *account* | a connected mailbox or service account keeps its name through the allow entry |
| **opportunity** | a CRM record of a potential sale; the Opportunities object holds them | *deal* | use opportunity in docs and examples |

Kept on purpose: the linked mailbox or service sense in "connected account" and "connected accounts". Each is an allow entry with a reason, not an exemption. `account` and `deal` stay in the archive record, which the config excludes.
