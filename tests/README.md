# Tests

Tests are JavaScript files ending in `.test.js` anywhere under this directory.
They run with `dc-dev test` against the real Digital Carrot app, with the plugins
and function definitions in this repository loaded from the working tree.

Useful commands:

- `dc-dev test` runs everything.
- `dc-dev test --run plugins/todoist` runs only tests whose ID matches
  `plugins/todoist`.
- `dc-dev test --update-snapshots` rewrites snapshots.
- `dc-dev validate` checks manifests, function definitions and test files.

HTTP is replayed from cassettes by default. Record a cassette with
`dc-dev test --record --credentials <file>`, then commit the YAML next to the
test. Never commit credentials.

See `tests/dc-dev.d.ts` for the full test API.
