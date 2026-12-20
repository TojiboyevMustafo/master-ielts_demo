// Pure helpers (no Firebase imports) so they can be unit-tested.
const crypto = require('crypto');

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’‘`.\- ]{1,79}$/u;
const normalizeName = (s) => String(s || '').trim().replace(/\s+/g, ' ');

/**
 * Verifies Telegram Mini App initData (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).
 * Returns the parsed Telegram user object on success, or null if the signature/age is invalid.
 */
function verifyInitData(initData, botToken, maxAgeSec = 86400, nowSec = Math.floor(Date.now() / 1000)) {
  if (!initData || !botToken || typeof initData !== 'string') return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) return null;
  params.delete('hash');
  const dataCheckString = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calc = crypto.createHmac('sha256', secret).update(dataCheckString).digest();
  const given = Buffer.from(hash, 'hex');
  if (!crypto.timingSafeEqual(calc, given)) return null;
  const authDate = Number(params.get('auth_date'));
  if (!authDate || nowSec - authDate > maxAgeSec || authDate - nowSec > 300) return null;
  try { return JSON.parse(params.get('user') || '{}') || {}; } catch { return {}; }
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeAppId(date = new Date()) {
  const yymmdd = date.toISOString().slice(2, 10).replace(/-/g, '');
  return `MI-${yymmdd}-${Array.from(crypto.randomBytes(5), (b) => ALPHA[b % ALPHA.length]).join('')}`;
}
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dedupeKey = (phone, courseId, branchId) => crypto.createHash('sha256').update([phone, courseId, branchId].join('|')).digest('hex');

module.exports = { NAME_RE, normalizeName, verifyInitData, makeAppId, escapeHtml, dedupeKey };
