// Run with Node 24+ using node --test *.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from './app/api/upload/route.ts';
import { getCspMode } from './csp.ts';
import config from './next.config.ts';

test('security headers are independent of CSP and unique', async () => {
  assert.equal(config.poweredByHeader, false);
  const rules = await config.headers();
  assert.equal(rules.length, 1);
  const [{ source, headers }] = rules;
  assert.equal(source, '/:path*');
  assert.equal(headers.length, 4);
  assert.deepEqual(Object.fromEntries(headers.map(({ key, value }) => [key.toLowerCase(), value])), {
    'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=()',
  });
});

test('CSP defaults and explicit overrides', () => {
  delete process.env.CSP_MODE;
  for (const env of ['development', 'test', 'production']) {
    process.env.NODE_ENV = env;
    assert.equal(getCspMode(), env === 'production' ? 'report-only' : 'off');
    for (const mode of ['off', 'report-only', 'enforce']) assert.equal(getCspMode(mode), mode);
  }
});

test('production never reads headers or body', async () => {
  process.env.NODE_ENV = 'production';
  assert.equal((await POST(null)).status, 404);
});

test('development bounds both declared and streamed multipart bytes', async () => {
  process.env.NODE_ENV = 'development';
  const mib = 1024 * 1024;
  const multipart = { 'content-type': 'multipart/form-data; boundary=example' };
  const send = (body, headers) => POST(new Request('http://localhost/api/upload', { method: 'POST', headers, body }));
  const files = (count, size) => {
    const form = new FormData();
    const file = new File([new Uint8Array(size)], 'demo.txt', { type: 'text/plain' });
    for (let i = 0; i < count; i++) form.append('files', file);
    return send(form);
  };
  assert.equal((await send('hello')).status, 415);
  assert.equal((await send('bad', multipart)).status, 400);
  assert.equal((await send(new FormData())).status, 400);
  const headers = new Headers({ ...multipart, 'content-length': String(10 * mib + 1) });
  assert.equal(
    (
      await POST({
        headers,
        get body() {
          throw Error('read');
        },
      })
    ).status,
    413
  );
  assert.equal((await files(6, 1)).status, 413);
  assert.equal((await files(1, 5 * mib + 1)).status, 413);
  assert.equal((await files(2, 5 * mib)).status, 413);
  assert.equal((await files(1, 5 * mib)).status, 200);
  assert.deepEqual(await (await files(5, 3)).json(), {
    status: 'ok',
    uploadedCount: 5,
    files: Array(5).fill({ name: 'demo.txt', size: 3, type: 'text/plain' }),
  });
});
