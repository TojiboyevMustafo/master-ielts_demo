const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const { verifyInitData, NAME_RE, makeAppId, escapeHtml } = require('./lib');

const TOKEN = '123456:TEST-TOKEN-not-real';
function sign(fields, token = TOKEN) {
  const p = new URLSearchParams(fields);
  const dcs = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  p.set('hash', crypto.createHmac('sha256', secret).update(dcs).digest('hex'));
  return p.toString();
}
const now = Math.floor(Date.now() / 1000);
const user = JSON.stringify({ id: 42, first_name: 'Test' });

test('accepts correctly signed initData', () => {
  assert.deepStrictEqual(verifyInitData(sign({ auth_date: String(now), user, query_id: 'AAA' }), TOKEN), { id: 42, first_name: 'Test' });
});
test('rejects tampered data', () => {
  const s = sign({ auth_date: String(now), user }).replace('Test', 'Evil');
  assert.strictEqual(verifyInitData(s, TOKEN), null);
});
test('rejects wrong bot token, missing hash and empty input', () => {
  assert.strictEqual(verifyInitData(sign({ auth_date: String(now), user }), 'other:token'), null);
  assert.strictEqual(verifyInitData(`auth_date=${now}&user=${encodeURIComponent(user)}`, TOKEN), null);
  assert.strictEqual(verifyInitData('', TOKEN), null);
  assert.strictEqual(verifyInitData(sign({ auth_date: String(now), user }), ''), null);
});
test('rejects expired initData', () => {
  assert.strictEqual(verifyInitData(sign({ auth_date: String(now - 90000), user }), TOKEN), null);
});
test('name validation and helpers', () => {
  assert.ok(NAME_RE.test('Aziza Karimova')); assert.ok(NAME_RE.test('Abdulloh Yusufxo‘jayev'));
  assert.ok(!NAME_RE.test('A')); assert.ok(!NAME_RE.test('<script>')); assert.ok(!NAME_RE.test('12345'));
  assert.match(makeAppId(), /^MI-\d{6}-[A-Z2-9]{5}$/);
  assert.strictEqual(escapeHtml('<b>"x"&'), '&lt;b&gt;&quot;x&quot;&amp;');
});
