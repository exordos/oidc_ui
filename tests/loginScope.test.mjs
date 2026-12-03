import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';

const bundled = await build({
  entryPoints: ['src/services/queryParams.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
});
const { getLoginScopeFromUrl } = await import(
  `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`
);

test('login scope comes from the URL or falls back to the default', () => {
  globalThis.window = { location: { search: '' } };
  try {
    assert.equal(getLoginScopeFromUrl(), 'project:default');
    for (const search of ['?scope=', '?scope=%20%20']) {
      window.location.search = search;
      assert.equal(getLoginScopeFromUrl(), '');
    }
    window.location.search = '?auth_uuid=123&scope=project%3Aabc%20openid';
    assert.equal(getLoginScopeFromUrl(), 'project:abc openid');
  } finally {
    delete globalThis.window;
  }
});
