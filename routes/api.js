'use strict';

const { calculateInvoice } = require('../lib/invoice-engine');
const { auditExamples } = require('../lib/demo-orders');

async function handleApi(req, res) {
  if (req.method === 'GET' && req.url === '/api/audit') {
    return sendJson(res, 200, { examples: auditExamples, source: 'Workshop presentation examples; not a database export.' });
  }
  if (req.method === 'POST' && req.url === '/api/invoice') {
    try {
      const body = await readJson(req);
      return sendJson(res, 200, calculateInvoice(body));
    } catch (error) {
      return sendJson(res, error instanceof SyntaxError ? 400 : 422, { error: error.message });
    }
  }
  return sendJson(res, 404, { error: 'API route not found.' });
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32_768) {
        reject(new Error('Request body is too large.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch (error) { reject(error); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

module.exports = { handleApi };
