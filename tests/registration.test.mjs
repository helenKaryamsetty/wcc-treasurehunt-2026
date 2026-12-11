import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import worker from '../worker.mjs';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

function request() {
  return new Request('https://example.test/api/registration', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
  });
}

test('worker does not submit to an old Apps Script deployment', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ protocol: 1 });
  };
  const result = await worker.fetch(request(), { SCRIPT_URL: 'https://example.test/script' });
  assert.equal(result.status, 503);
  assert.equal(calls, 1);
});

test('worker requires confirmation that the screenshot was saved', async () => {
  let calls = 0;
  globalThis.fetch = async () => Response.json(++calls === 1 ? { protocol: 2 } : { result: 'success' });
  const result = await worker.fetch(request(), { SCRIPT_URL: 'https://example.test/script' });
  assert.equal(result.status, 502);
});

test('worker accepts a confirmed screenshot submission', async () => {
  let calls = 0;
  globalThis.fetch = async () => Response.json(++calls === 1
    ? { protocol: 2 } : { result: 'success', paymentProofSaved: true });
  const result = await worker.fetch(request(), { SCRIPT_URL: 'https://example.test/script' });
  assert.equal(result.status, 200);
  assert.equal((await result.json()).result, 'success');
});

function scriptContext() {
  const rows = [];
  const images = [];
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: row => rows.push(row),
    getRange: () => ({ getValue: () => rows[0][4], setValue: value => { rows[0][4] = value; } }),
    insertImage: (blob, column, row) => {
      images.push({ blob, column, row });
      const image = { getWidth: () => 100, getHeight: () => 200, setWidth: () => image, setHeight: () => image };
      return image;
    },
    setRowHeight() {},
    deleteRow: row => rows.splice(row - 1, 1)
  };
  const context = {
    console,
    LockService: { getScriptLock: () => ({ waitLock() {}, hasLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }) },
    Utilities: {
      base64Decode: value => [...Buffer.from(value, 'base64')],
      newBlob: (bytes, type, name) => ({ bytes, type, name }),
      getUuid: () => 'test'
    },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: text => ({ text, setMimeType() { return this; } })
    }
  };
  runInNewContext(readFileSync(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8'), context);
  return { context, rows, images };
}

test('Apps Script rejects registrations without valid screenshot data', () => {
  const { context, rows, images } = scriptContext();
  const data = { name: 'Jane', phone: '1234567890', location: 'Town' };
  assert.equal(JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).text).result, 'error');
  data.screenshot = { type: 'image/png', data: Buffer.from('not an image').toString('base64') };
  assert.equal(JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).text).result, 'error');
  assert.equal(rows.length, 0);
  assert.equal(images.length, 0);
});

test('Apps Script stores the registration row with the screenshot image in column E', () => {
  const { context, rows, images } = scriptContext();
  const data = {
    name: 'Jane', phone: '1234567890', location: 'Town',
    screenshot: { type: 'image/png', data: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).toString('base64') }
  };
  const result = JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).text);
  assert.equal(result.paymentProofSaved, true);
  assert.equal(images.length, 1);
  assert.equal(images[0].column, 5);
  assert.equal(images[0].row, 2);
  assert.equal(rows[1][1], 'Jane');
});
