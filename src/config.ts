/**
 * Cấu hình chạy của UI Shell — do QLDA đặt khi build/triển khai (Hồ sơ 00 §6, Hồ sơ 01 §6–§7).
 * Giao diện KHÔNG tự cho người dùng bật dịch vụ thật.
 */
export type AppEnv = 'TEST' | 'STAGING' | 'PRODUCTION';

function readEnv(): AppEnv {
  const raw = String(import.meta.env.VITE_APP_ENV ?? '').toUpperCase();
  // Không rõ thì coi là PRODUCTION — chế độ chặt nhất (READY_FOR_TEST bị ẩn).
  return raw === 'TEST' || raw === 'STAGING' ? raw : 'PRODUCTION';
}

export const APP_ENV: AppEnv = readEnv();

/** QLDA mở kết nối tới dịch vụ thật (mặc định TẮT: chỉ dùng MockClient). */
export const BACKEND_ENABLED: boolean = String(import.meta.env.VITE_BACKEND_ENABLED ?? '') === 'true';

/** Khóa công khai VAPID cho Web Push; rỗng nghĩa là chưa cấu hình. */
export const VAPID_PUBLIC_KEY: string = String(import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '');
