# /ui-shell — Mã nguồn Giao diện & Cấu hình ApiClient (DES-07)

- **Công nghệ:** React 19, TypeScript, Vite PWA (`vite-plugin-pwa`), Tailwind CSS v4.
- **Kiến trúc hợp đồng trước (Contract-first):**
  - Giao diện `ApiClient` tại `/src/api/client.ts`.
  - `MockClient`: mặc định cho toàn bộ mã chức năng khi `feature-status.json` ở trạng thái `DEVELOPING`.
  - `HttpClient`: chỉ kích hoạt theo từng mã chức năng khi QLDA mở dịch vụ và cập nhật `feature-status.json`.
- **Nguồn trạng thái chức năng:** `/public/feature-status.json` (tải lúc khởi động, mỗi 60 giây và qua sự kiện `feature.status`).

## Cấu hình chạy (do QLDA đặt, xem `.env.example`)
| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `VITE_APP_ENV` | `TEST`, `STAGING` hoặc `PRODUCTION` — quyết định trạng thái nào được dùng dữ liệu thật (`READY_FOR_TEST` bị ẩn ở `PRODUCTION`) | `PRODUCTION` |
| `VITE_BACKEND_ENABLED` | `true` để cho phép `HttpClient` | tắt (chỉ MockClient) |
| `VITE_API_PROXY_TARGET` | Địa chỉ dịch vụ cho proxy `/api` khi chạy `npm run dev` | `http://localhost:8080` |
| `VITE_VAPID_PUBLIC_KEY` | Khóa công khai VAPID cho Web Push | rỗng |

Kiểm tra: `npm run verify` (kiểu + tuân thủ Hồ sơ 01 + build).
