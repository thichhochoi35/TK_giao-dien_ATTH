# CHANGELOG

## ui-v1.0.1 — 04/12/2026 (rà soát theo Hồ sơ 00–01)
- Sửa `npm install` (esbuild); chuẩn hóa npm; gỡ thư viện dư; đổi tên gói.
- Dữ liệu mẫu không còn hiển thị hệ thống "Đang giám sát" như thật (HS00 §9.5).
- `feature-status.json` không còn bị precache; thêm bước làm sạch trạng thái lạ.
- Bỏ Google Fonts; thêm CSP; thêm proxy dev `/api`.
- `HttpClient`: sửa mất `Content-Type`, tự thêm `Idempotency-Key`; chọn client theo mã chức năng và môi trường (`VITE_APP_ENV`, `VITE_BACKEND_ENABLED`).
- Web Push: xử lý từ chối quyền, service worker `push`/`notificationclick`, đăng ký VAPID thật.
- Thêm `npm run audit` / `npm run verify` và `docs/KIEM_TRA_HS01.md`.
- Đồng bộ Sổ đăng ký chuẩn: 182 mã (thêm VID/AUD/R), tên/giai đoạn/ánh xạ màn hình theo `Registry_Chuc_nang.xlsx`; danh mục sinh tự động.
- Điểm mở còn lại: xem `docs/KIEM_TRA_HS01.md` mục C (chưa có OpenAPI, Figma, đo WCAG).

# Lịch sử phiên bản Giao diện (CHANGELOG)

## ui-v1.0.0 — 02/12/2026
- Hoàn thiện Hệ thống thiết kế (DES-03), 4 Persona & hành trình Mức 1 (DES-01), Kiến trúc thông tin R1–R7 (DES-02).
- Hoàn thiện toàn bộ 37 màn hình (`SCR-01` đến `SCR-37`) cho Điện thoại, Máy tính bảng, Máy tính và Phòng trực 3m (`SCR-02`, `SCR-03`, `SCR-05`).
- Tích hợp đủ 10 trạng thái DES-05, 8 luồng Prototype `F1` đến `F8`, dữ liệu mẫu OpenAPI (`is_mock: true`).
- Tích hợp `feature-status.json` mặc định `DEVELOPING` cho toàn bộ mã chức năng; đổi trạng thái chỉ bằng JSON không cần sửa mã.
- Đóng gói đầy đủ bộ tài sản PWA (DES-11): `manifest`, service worker (`vite-plugin-pwa`), biểu tượng PNG/SVG, hướng dẫn iOS 16.4+, tệp âm báo WAV 4 mức.
