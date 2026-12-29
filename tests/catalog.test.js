const test = require('node:test');
const assert = require('node:assert/strict');
const { entries, sections } = require('../lib/catalog');
const { featured } = require('../lib/steam');
const { prepareQuery, localMatches } = require('../lib/search');

test('each section has unique IDs across all pages', async () => {
  for (const category of Object.keys(sections)) {
    const first = await featured(category, 1);
    const items = [];
    for (let page = 1; page <= first.totalPages; page++) items.push(...(await featured(category, page)).items);
    assert.equal(new Set(items.map(g => g.appId)).size, items.length, category);
    assert.equal(items.length, entries(category).length, category);
  }
});
test('horror excludes unrelated games and missing covers', () => {
  const ids = entries('Korku').map(g => g.appId);
  assert.ok(ids.includes(418370));
  assert.ok(!ids.includes(1174180));
  assert.ok(!entries().some(g => require('../lib/missing-covers.json').includes(g.appId)));
});
test('typos and abbreviations find the series and related titles', () => {
  assert.equal(prepareQuery('grand theft oauto v').corrected, 'grand theft auto v');
  const ids = localMatches('gta 4').map(g => g.appId);
  assert.ok(ids.includes(12210) && ids.includes(271590) && ids.includes(307690));
});
