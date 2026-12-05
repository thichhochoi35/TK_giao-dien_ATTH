/**
 * Service worker của UI Shell (Hồ sơ 01 §7: PWA, Web Push, không lưu dữ liệu động ngoại tuyến).
 * - Chỉ precache tài sản tĩnh của bản build. KHÔNG cache API, video, ảnh bằng chứng, feature-status.json.
 * - Xử lý Web Push (NOT-01): hiển thị thông báo, Mức 1 yêu cầu tương tác để không tự biến mất.
 */
import {cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute} from 'workbox-precaching';
import {NavigationRoute, registerRoute} from 'workbox-routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const self: any;
const sw = self;

cleanupOutdatedCaches();
precacheAndRoute(
  (self.__WB_MANIFEST as Array<{url: string}>).filter((e) => !e.url.endsWith('feature-status.json'))
);

// Ngoại tuyến: trả về vỏ ứng dụng; vỏ tự hiển thị trang "mất kết nối", không hiển thị dữ liệu cũ.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/^\/api\//, /^\/feature-status\.json$/],
  })
);

sw.addEventListener('install', () => sw.skipWaiting());
sw.addEventListener('activate', (event: {waitUntil: (p: Promise<unknown>) => void}) =>
  event.waitUntil(sw.clients.claim())
);

interface PushPayload {
  title?: string;
  body?: string;
  alert_id?: string;
  alert_level?: 1 | 2 | 3 | 4;
  url?: string;
}

sw.addEventListener('push', (event: {data?: {json: () => PushPayload}; waitUntil: (p: Promise<unknown>) => void}) => {
  let payload: PushPayload = {};
  try {
    payload = event.data?.json() ?? {};
  } catch {
    payload = {};
  }
  const level = payload.alert_level ?? 2;
  event.waitUntil(
    sw.registration.showNotification(payload.title ?? 'Cảnh báo an toàn trường học', {
      body: payload.body ?? 'Mở ứng dụng để xem chi tiết và tiếp nhận.',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.alert_id ?? 'school-safety',
      renotify: true,
      requireInteraction: level <= 2,
      data: {url: payload.url ?? '/'},
    })
  );
});

sw.addEventListener(
  'notificationclick',
  (event: {notification: {close: () => void; data?: {url?: string}}; waitUntil: (p: Promise<unknown>) => void}) => {
    event.notification.close();
    const target = event.notification.data?.url ?? '/';
    event.waitUntil(
      sw.clients.matchAll({type: 'window', includeUncontrolled: true}).then((list: Array<{focus: () => Promise<unknown>; url: string}>) => {
        const existing = list.find((c) => c.url.includes(self.location.origin));
        return existing ? existing.focus() : sw.clients.openWindow(target);
      })
    );
  }
);
