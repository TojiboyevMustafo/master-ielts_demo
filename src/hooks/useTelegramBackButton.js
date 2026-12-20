import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import WebApp from '@twa-dev/sdk';
import { isTelegram } from '../utils/telegram';

export default function useTelegramBackButton() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!isTelegram || !WebApp.isVersionAtLeast?.('6.1')) return undefined;
    const bb = WebApp.BackButton;
    const onBack = () => nav(-1);
    if (pathname === '/') { bb.hide(); return undefined; }
    bb.show();
    bb.onClick(onBack);
    return () => bb.offClick(onBack);
  }, [pathname, nav]);
}
