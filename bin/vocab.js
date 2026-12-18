#!/usr/bin/env bun
// npm strips `.ts` files from `bin`; this launcher keeps `vocab` on PATH.
import { run } from "../src/cli.ts";

run().then((code) => process.exit(code));
