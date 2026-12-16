# Fleet vocabulary (sample)

A target is one declared host in the fleet; a stack is a self-hosted compose app; an app is a
project's deployed surface on a target; an instrument is a workstation utility; subject is the
umbrella over all four.

Operations prose may keep English senses: the report is machine-readable, a backup is off-box,
the operator's machine is not a fleet target, and a path on a machine is a filesystem path. The
git server and an SSH-only server are software roles; server.vitrina.promo is a hostname literal;
/srv/tools keeps its former path.

#### Scenario: A box stops talking

- **WHEN** a target goes silent
- **THEN** the observer marks it unreachable

#### Scenario: The server is observed

- **WHEN** the git server is checked
- **THEN** its state is rendered

A guard listing `tool(s)`, `server(s)`, `machine(s)`, `box(es)` records its own decision.
