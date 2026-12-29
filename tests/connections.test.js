const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const steam = require('../lib/steam');

test('featured pagination returns distinct pages and handles invalid page', async () => {
  const first = await steam.featured(null, 1);
  const second = await steam.featured(null, 2);
  assert.ok(first.items.length > 0 && second.items.length > 0);
  assert.notEqual(first.items[0].appId, second.items[0].appId);
  assert.deepEqual(await steam.featured(null, -1), first);
});

test('preload exposes window, repair and pagination IPC methods', () => {
  let api;
  const calls = [];
  const electron = {
    contextBridge: { exposeInMainWorld: (_, value) => { api = value; } },
    ipcRenderer: { invoke: (...args) => { calls.push(args); } }
  };
  const source = fs.readFileSync(path.join(__dirname, '../preload.js'), 'utf8');
  vm.runInNewContext(source, { require: () => electron });
  api.minimize(); api.maximize(); api.closeWindow(); api.repairInfra(); api.featured('RPG', 2);
  assert.deepEqual(calls, [['win:minimize'], ['win:maximize'], ['win:close'], ['steam:repair'], ['steam:featured', 'RPG', 2]]);
});
