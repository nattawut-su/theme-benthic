// Run with Node 24+ using node --test csp.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { createCsp, getCspMode, requireNonce } from './csp.ts';

test('off emits no policy and invalid configuration fails closed', () => {
  assert.equal(createCsp(getCspMode('off'), false), null);
  assert.throws(() => getCspMode('invalid'));
  for (const invalid of [null, '', 'wrong', "'".repeat(22)]) assert.throws(() => requireNonce(invalid));
});

for (const mode of ['report-only', 'enforce']) {
  test(`${mode} gives every response its own production policy`, () => {
    const { nonce, header, policy } = createCsp(mode, false);
    assert.equal(header, mode === 'report-only' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy');
    assert.equal(requireNonce(nonce), nonce);
    assert.notEqual(createCsp(mode, false).nonce, nonce);
    const directives = policy.split('; ');
    assert.ok(directives.includes(`script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`));
    for (const name of ['style-src', 'style-src-elem']) {
      assert.ok(directives.includes(`${name} 'self' 'nonce-${nonce}'`));
    }
    assert.deepEqual(directives.filter((line) => line.includes('unsafe')), ["style-src-attr 'unsafe-inline'"]);
    assert.ok(directives.includes("connect-src 'self'"));
    assert.ok(directives.includes("script-src-attr 'none'"));
    assert.match(createCsp(mode, true).policy, /'unsafe-eval'/);
  });
}
