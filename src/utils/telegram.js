import WebApp from '@twa-dev/sdk';

export const isTelegram = Boolean(WebApp?.initData);

export function initTelegram() {
  if (!isTelegram) return;
  try {
    WebApp.ready();
    WebApp.expand();
    WebApp.setHeaderColor?.('#0A1A3F');
    WebApp.setBackgroundColor?.('#F4F7FD');
  } catch { /* older clients */ }
}
/** Raw signed initData string. Only the server may trust it (after HMAC verification). */
export const getInitData = () => WebApp?.initData || '';
/** Display-only. Never use for authorization. */
export const tgUser = () => WebApp?.initDataUnsafe?.user || null;

const h = (fn) => () => { try { WebApp.HapticFeedback?.[fn.type](fn.arg); } catch { /* unsupported */ } };
export const haptic = {
  tap: h({ type: 'impactOccurred', arg: 'light' }),
  success: h({ type: 'notificationOccurred', arg: 'success' }),
  error: h({ type: 'notificationOccurred', arg: 'error' }),
};

export function openExternal(url) {
  if (!url) return;
  try {
    if (isTelegram && /^https:\/\/t\.me\//.test(url)) return WebApp.openTelegramLink(url);
    if (isTelegram) return WebApp.openLink(url);
  } catch { /* fall through */ }
  window.open(url, '_blank', 'noopener');
}
