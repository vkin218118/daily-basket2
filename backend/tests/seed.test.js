const { it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { DATA_FILE } = require('../scripts/seed');

it('seed script points at the real frontend data file', () => {
  assert.ok(fs.existsSync(DATA_FILE), DATA_FILE);
});
