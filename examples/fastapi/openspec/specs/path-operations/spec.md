# Path operations (sample)

FastAPI's tutorial defines a **path operation** as a handler declared for a path plus an HTTP
method (or a WebSocket). OpenAPI declares path operations (also known as: endpoints, routes), and
the editor-support docs describe routes, endpoints in the same way.

A path is also commonly called an "endpoint" or a "route". The definitions page links to
https://www.starlette.dev/endpoints for the underlying router.

#### Scenario: Declaring a handler

- **WHEN** an app decorates a function with `@app.get("/items/")`
- **THEN** the docs call it a path operation
