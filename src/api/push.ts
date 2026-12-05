/**
 * Đăng ký Web Push thật (NOT-01, NOT-05) — chỉ dùng khi QLDA đã mở dịch vụ (client HTTP) và có khóa VAPID công khai.
 * Ở chế độ MockClient, giao diện chỉ mô phỏng và ghi rõ là mô phỏng.
 */
import {VAPID_PUBLIC_KEY} from '../config';

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export const isPushSupported = (): boolean =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const hasVapidKey = (): boolean => VAPID_PUBLIC_KEY.length > 0;

async function post(path: string, body?: unknown): Promise<void> {
  const res = await fetch(`/api/v1${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

/** Đăng ký thuê bao Push với trình duyệt rồi gửi lên dịch vụ: POST /push/subscriptions. */
export async function subscribeWebPush(): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as unknown as BufferSource,
    }));
  await post('/push/subscriptions', sub.toJSON());
}

/** Gửi thử: POST /push/test. */
export async function sendTestWebPush(): Promise<void> {
  await post('/push/test');
}
