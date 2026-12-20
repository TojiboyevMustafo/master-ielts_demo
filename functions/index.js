const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const { NAME_RE, normalizeName, verifyInitData, makeAppId, escapeHtml, dedupeKey } = require('./lib');

admin.initializeApp();
const db = admin.firestore();
setGlobalOptions({ region: process.env.APP_REGION || 'us-central1', maxInstances: 10 });

const DAY = 24 * 3600 * 1000;
const token = () => process.env.TELEGRAM_BOT_TOKEN || '';
const staffIds = () => (process.env.TELEGRAM_STAFF_CHAT_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);

async function tg(method, body) {
  if (!token()) return { ok: false, skipped: true };
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return res.json();
}

async function notifyStaff(app) {
  const ids = staffIds();
  if (!token() || !ids.length) return false; // bot not configured yet: submission still succeeds
  const text = [
    '<b>New application</b>', `ID: <code>${escapeHtml(app.appId)}</code>`, `Name: ${escapeHtml(app.fullName)}`, `Phone: ${escapeHtml(app.phone)}`,
    `Course: ${escapeHtml(app.courseName)}`, `Branch: ${escapeHtml(app.branchName)}`,
  ].join('\n');
  const reply_markup = process.env.ADMIN_URL ? { inline_keyboard: [[{ text: 'Open admin panel', url: process.env.ADMIN_URL }]] } : undefined;
  const results = await Promise.allSettled(ids.map((chat_id) => tg('sendMessage', { chat_id, text, parse_mode: 'HTML', reply_markup })));
  return results.some((r) => r.status === 'fulfilled' && r.value?.ok);
}

/** Public callable. All validation happens here; clients cannot write to `applications` directly (see firestore.rules). */
exports.submitApplication = onCall(async (req) => {
  const d = req.data || {};
  const fullName = normalizeName(d.fullName);
  const phone = String(d.phone || '');
  if (!NAME_RE.test(fullName)) throw new HttpsError('invalid-argument', 'Enter your full name (letters only, at least 2 characters).');
  if (!/^\+998\d{9}$/.test(phone)) throw new HttpsError('invalid-argument', 'Enter exactly 9 digits after +998.');
  const courseId = String(d.courseId || ''); const branchId = String(d.branchId || '');
  if (!/^[\w-]{1,100}$/.test(courseId) || !/^[\w-]{1,100}$/.test(branchId)) throw new HttpsError('invalid-argument', 'Choose a course and a branch.');

  // Telegram identity: never trusted from the client, only from a verified signature.
  const requireTg = process.env.REQUIRE_TELEGRAM_INIT_DATA !== 'false';
  const tgUser = verifyInitData(String(d.initData || ''), token());
  if (requireTg && !tgUser) throw new HttpsError('permission-denied', 'Please open the application from the Telegram bot.');

  const [course, branch] = await Promise.all([db.doc(`courses/${courseId}`).get(), db.doc(`branches/${branchId}`).get()]);
  if (!course.exists || course.data().published !== true) throw new HttpsError('failed-precondition', 'This course is no longer available.');
  if (!branch.exists || branch.data().active !== true) throw new HttpsError('failed-precondition', 'This branch is no longer available.');

  const dedupeRef = db.doc(`dedupe/${dedupeKey(phone, courseId, branchId)}`);
  const appRef = db.collection('applications').doc();
  const appId = makeAppId();
  const app = {
    appId, fullName, phone, courseId, courseName: course.data().name, branchId, branchName: branch.data().name,
    status: 'New', source: 'telegram-mini-app', telegramUserId: tgUser?.id ? String(tgUser.id) : null, telegramUsername: tgUser?.username || null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  };
  const out = await db.runTransaction(async (t) => {
    const snap = await t.get(dedupeRef);
    if (snap.exists && Date.now() - snap.data().at.toMillis() < DAY) return { duplicate: true, id: snap.data().applicationId, appId: snap.data().appId };
    t.set(appRef, app);
    t.set(dedupeRef, { at: admin.firestore.Timestamp.now(), applicationId: appRef.id, appId });
    return { duplicate: false, id: appRef.id, appId };
  });
  if (!out.duplicate) { try { await notifyStaff(app); } catch (e) { console.error('notifyStaff failed', e.message); } }
  return out;
});

/** Telegram webhook for @MasterIELTSInfoBot. Register it with setWebhook (see README). */
exports.telegramWebhook = onRequest(async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token() || !secret) return res.status(503).send('Bot is not configured yet');
  if (req.get('x-telegram-bot-api-secret-token') !== secret) return res.status(401).send('Unauthorized');
  const msg = req.body?.message;
  const text = (msg?.text || '').trim();
  const chat_id = msg?.chat?.id;
  try {
    if (chat_id && /^\/start(@\w+)?(\s|$)/.test(text)) {
      const url = process.env.WEBAPP_URL;
      await tg('sendMessage', {
        chat_id, parse_mode: 'HTML',
        text: '<b>Welcome to MASTER IELTS</b>\n\nAn English and IELTS preparation center in Tashkent with branches in Yunusobod, Novza and Beruniy.\n\nOpen the app to see courses, mentors and branches, or to apply for a course.',
        reply_markup: url ? { inline_keyboard: [[{ text: 'Open MASTER IELTS', web_app: { url } }]] } : undefined,
      });
    } else if (chat_id && /^\/myid(@\w+)?$/.test(text)) {
      // Lets staff discover the chat ID to put in TELEGRAM_STAFF_CHAT_IDS.
      await tg('sendMessage', { chat_id, text: `Your chat ID: ${chat_id}` });
    }
  } catch (e) { console.error('webhook error', e.message); }
  return res.status(200).send('ok');
});
