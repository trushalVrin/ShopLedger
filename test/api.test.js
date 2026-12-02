'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const { handleApi } = require('../routes/api');

function responseRecorder() {
  return {
    status: null,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers; },
    end(body = '') { this.body = body; },
  };
}

test('GET /api/audit returns only the presentation example set', async () => {
  const res = responseRecorder();
  await handleApi({ method: 'GET', url: '/api/audit' }, res);
  const payload = JSON.parse(res.body);
  assert.equal(res.status, 200);
  assert.deepEqual(payload.examples.map(({ id }) => id), [1001, 1002, 1004, 1007, 1008]);
});

test('POST /api/invoice returns a calculated invoice', async () => {
  const req = Readable.from([JSON.stringify({ items: [{ quantity: 1, unitPrice: 100, gstRate: 5 }] })]);
  req.method = 'POST';
  req.url = '/api/invoice';
  const res = responseRecorder();
  await handleApi(req, res);
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(res.body).total, 105);
});

test('POST /api/invoice returns a clear client error for malformed JSON', async () => {
  const req = Readable.from(['{']);
  req.method = 'POST';
  req.url = '/api/invoice';
  const res = responseRecorder();
  await handleApi(req, res);
  assert.equal(res.status, 400);
  assert.match(JSON.parse(res.body).error, /JSON/);
});

test('unknown API routes return 404 JSON', async () => {
  const res = responseRecorder();
  await handleApi({ method: 'GET', url: '/api/missing' }, res);
  assert.equal(res.status, 404);
});
