# Báo cáo rà soát theo Hồ sơ 00 và Hồ sơ 01 (bản ui-v1.0.1)

Ngày rà soát: 04/12/2026. Chạy lại bằng `npm run verify` (kiểm tra kiểu + `scripts/audit.mjs` + build).

## A. Tiêu chí nghiệm thu Hồ sơ 01 §9

| # | Tiêu chí | Kết quả | Ghi chú |
|---|---|---|---|
| 1 | 37/37 màn hình hi-fi đủ thiết bị và trạng thái | **Một phần** | Đủ 37 màn hình chạy trong UI Shell. Bản thiết kế **Figma** chưa có trong repo (`/design` chỉ có README) — Đội Thiết kế phải bổ sung liên kết/bản xuất. |
| 2 | 182/182 mã chức năng ánh xạ tới màn hình | Đạt | Danh mục nay **sinh tự động từ `Registry_Chuc_nang.xlsx`** (182 mã), bảng truy vết màn hình khớp cột F của Sổ. Kiểm tra tự động bằng `npm run audit`. |
| 3 | Chạy trọn 8 luồng F1–F8 bằng dữ liệu mẫu | Đạt | Có đủ F1–F8 trong `src/data/screens.ts`. |
| 4 | Mặc định "Đang phát triển"; đổi trạng thái chỉ bằng JSON | Đạt | Đã thêm bước làm sạch: trạng thái lạ → `DEVELOPING`. |
| 5 | Không còn "An toàn"/"Bình thường" chung chung | Đạt | Quét tự động. |
| 6 | Dữ liệu mẫu hợp lệ OpenAPI 100% | **Chưa kiểm được** | Chưa có tệp OpenAPI v1.0 (Đội Lập trình sở hữu, chốt ở tuần 2). |
| 7 | WCAG 2.1 AA không lỗi nghiêm trọng | **Chưa kiểm** | Cần chạy axe/Lighthouse trên bản build và kiểm thủ công. |
| 8 | Kiểm thử khả dụng ≥ 90%, 5 người dùng | **Chưa có** | DES-10 cần người thật. |
| 9 | Hiệu năng (gói đầu ≤ 300 KB nén) | Đạt | JS ≈ 123 KB + CSS ≈ 9 KB (nén gzip). |
| 10 | Không dữ liệu thật/bí mật trong mã | Đạt | Quét tự động. |
| 11 | Tài liệu bàn giao DES-09 | **Một phần** | Có `DES_HANDOVER.md` và bảng truy vết trong ứng dụng; microcopy, đặc tả âm báo cần tài liệu riêng. |

## B. Lỗi tìm thấy và đã sửa

| Mức | Lỗi | Căn cứ | Cách sửa |
|---|---|---|---|
| Chặn | `npm install` thất bại (`esbuild ^0.25` xung đột peer của Vite 8) | — | Nâng `esbuild` lên `^0.27`; chuẩn hóa dùng npm (bỏ `bun.lock`, thêm `package-lock.json`). |
| S1 | Dữ liệu mẫu hiển thị camera/khu vực/dịch vụ "Đang giám sát" như đang chạy thật (SCR-12/13/15, SCR-02, SCR-28, kèm độ trễ giả) | HS00 §9.5 | Chế độ mẫu luôn hiển thị "Chưa kết nối (dữ liệu mẫu)"; kịch bản suy giảm vẫn minh họa nhưng gắn nhãn mẫu. |
| S1 | `feature-status.json` nằm trong precache của service worker → có thể phục vụ bản cũ, một chức năng vừa `LOCKED` vẫn hiện như đang chạy | HS00 §5.3 | Loại khỏi precache (`globIgnores` + lọc trong `sw.ts`). |
| S1 | Web Push: bị từ chối quyền vẫn báo "đã đăng ký" và đánh dấu `push_verified` ở màn nhận ca | HS01 §7 | Chỉ đăng ký khi được cấp quyền; có hướng dẫn khi bị từ chối; gửi thử chỉ sau khi đã đăng ký. |
| S2 | Tải phông từ Google Fonts | HS01 §7 "không tải tài nguyên ngoài" | Dùng phông hệ thống hỗ trợ đủ dấu tiếng Việt. |
| S2 | Chưa có CSP | HS01 §7 | Thêm CSP chặt vào bản build. |
| S2 | `HttpClient` mất `Content-Type` ở mọi POST có `Idempotency-Key` (`...init` ghi đè `headers`) | HS00 §9.1 | Gộp header đúng; tự thêm `Idempotency-Key` cho mọi POST. |
| S2 | Dữ liệu luôn đọc từ `MockClient` dù QLDA mở dịch vụ; chọn client theo màn hình, không theo mã chức năng; `qldaBackendOpen` không đọc từ cấu hình nào | HS01 §7 | `refreshData` chọn client theo từng mã chức năng đại diện; 404 `FEATURE_NOT_AVAILABLE` → dùng dữ liệu mẫu; cờ mở dịch vụ lấy từ `VITE_BACKEND_ENABLED`. |
| S2 | `READY_FOR_TEST` được dùng ở mọi môi trường | HS01 §6 | Thêm `VITE_APP_ENV` (TEST/STAGING/PRODUCTION, mặc định PRODUCTION): `READY_FOR_TEST` bị ẩn ở vận hành thật. |
| S2 | Web Push chỉ mô phỏng, service worker không có xử lý `push` | HS01 §7 | Thêm `src/sw.ts` (push, notificationclick) và `src/api/push.ts` (VAPID thật khi có dịch vụ + khóa). |
| S3 | `feature-status.json` lạ (trạng thái ngoài 5 giá trị) lọt qua | HS00 §5.3 quy tắc 6 | `sanitizeFeatureDoc`. |
| S3 | Thư viện dư (`@google/genai`, `express`, `dotenv`, `motion`, `tsx`), tên gói `react-example`, `.env.example` mẫu Gemini | — | Gỡ bỏ; đổi tên gói; `.env.example` mới không chứa bí mật. |
| S3 | `fixtures/feature-status.json` chỉ là ghi chú ("151 mã"), không phải bản sao | HS01 §11 | Thay bằng bản sao thật, kiểm tra bằng `audit`. |

## C. Điểm mở — cần quyết định của QLDA / đội khác

1. ~~31 mã chức năng còn thiếu~~ → **đã xử lý** (xem mục D).
2. **Tệp OpenAPI v1.0** chưa có. Cần để sinh kiểu dữ liệu và kiểm tra dữ liệu mẫu 100%.
3. **`ApiClient` chỉ phủ ~22 trong ~70 điểm cuối** của HS00 §9.3 (thiếu `/auth/*`, `/me`, `/dashboard/summary`, `/system/components`, `/events/{id}`, `/alerts/{id}/notifications`, `/evidence/{id}/stream`, `/escalation-policy`, `/rules`, `/keywords`, `/retention-policy`, `/reports/{name}`, …). Nên sinh từ OpenAPI khi có.
4. **Điểm cuối giao diện đang gọi nhưng hợp đồng chưa có** (cần CR, theo HS00 §9.6): `POST /system/incidents/{id}/resolve`, `GET /drills`, `GET /evidence/download-requests`. Hợp đồng chỉ có `GET /system/incidents`, `POST /drills`, `GET /drills/{id}/report`, `POST /evidence/{id}/download-requests`.
5. **CSRF**: hợp đồng yêu cầu "chống CSRF" nhưng chưa nêu cơ chế (header/token). Chưa cài đặt; cần Đội Lập trình chốt.
6. **Vai trò và công cụ demo**: bộ chọn vai trò R1–R7 và các nút "Bật demo LIVE" là công cụ của UI Shell. Khi tích hợp, vai trò phải lấy từ `GET /me`, và các nút demo phải bị ẩn ở bản PRODUCTION.
7. **Đo lường**: WCAG 2.1 AA, kiểm thử khả dụng DES-10, hiệu năng "mở xác minh ≤ 3 giây" trên thiết bị tầm trung — cần đo thực tế.

## D. Đồng bộ theo Sổ đăng ký chuẩn (cập nhật sau khi nhận `Registry_Chuc_nang.xlsx`)

Phát hiện khi đối chiếu với Sổ chuẩn (182 mã):
- **Thiếu 31 mã**: `VID-01..09` (9), `AUD-01..07` (7), `R-01..15` (15) — nhóm "11. Tín hiệu AI" và "12. Quy tắc Risk Engine".
- **Tên của cả 151 mã cũ đều khác Sổ chuẩn** (tên do giao diện tự đặt) và **31 mã sai giai đoạn** so với Sổ.
- **11 chỗ ánh xạ màn hình lệch** so với cột "Màn hình thiết kế (SCR)": `DASH-10/11` (chỉ SCR-31), `ZONE-05`, `EVD-05`, `AI-07`, `AI-09`, `RULE-04` (không thuộc SCR-26), `REP-08` (chỉ SCR-21), `EVD-02` (SCR-04, không phải SCR-18), `CASE-11` (SCR-31, không phải SCR-08), `USER-05` (thêm SCR-32).

Đã sửa:
- `src/data/registry.catalog.ts` sinh từ Sổ bằng `python scripts/gen_registry.py` (không sửa tay). Bản sao Sổ và `export_feature_status.py` của QLDA đặt tại `docs/registry/`.
- `public/feature-status.json` và `fixtures/feature-status.json` thay bằng bản QLDA xuất (182 mục, đều `DEVELOPING`).
- `src/data/screens.ts` lấy mã chức năng từ Sổ. SCR-26 dùng `relatedCodes` (5 mã loại D) chỉ để hiện nhãn trạng thái, không nằm trong bảng truy vết.
- Kiểu dữ liệu: `since` có thể `null`, `version` có thể là số (đúng định dạng QLDA xuất).
- `npm run audit` nay **bắt buộc** 182 mã, tên/nhóm/giai đoạn khớp Sổ, mọi màn hình có mã (trừ SCR-26, 35, 36).

**Quy trình khi QLDA đổi Sổ**: QLDA chạy `export_feature_status.py` → giao `feature-status.json` (chép vào `public/` và `fixtures/`). Chỉ khi cột A–I của Sổ đổi (qua CR) mới cần chạy lại `python scripts/gen_registry.py`.
