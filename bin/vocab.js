#!/usr/bin/env node
// npm strips `.ts` files from `bin`; this launcher points at the compiled JS entry.
import { run } from "../dist/src/cli.js";

run().then((code) => process.exit(code));
