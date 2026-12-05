# Tài liệu Bàn giao Thiết kế (DES-01, DES-02, DES-03, DES-09, DES-10)

## 1. DES-01: 4 Persona & Hành trình Cảnh báo Mức 1
- **Người trực (R4 - Bảo vệ / Giáo viên trực):** Tối ưu thao tác một tay, nút >= 44px, tiếp nhận 1 chạm, xác minh <= 3 thao tác.
- **Người quản lý (R2, R5, R6):** Giám sát tổng quan, tách biệt sự cố kỹ thuật và cảnh báo khẩn cấp, duyệt thao tác loại D.
- **Người đánh giá / Kiểm toán (R3, R7):** Gán nhãn độc lập hàng đợi SHADOW, báo AI bỏ sót, tra cứu nhật ký kiểm toán bất biến.
- **Quản trị kỹ thuật (R1):** Quản lý camera (không lộ mật khẩu), ROI, vùng che riêng tư, chất lượng hình ảnh/NTP, Watchdog và `feature-status.json`.

## 2. DES-02: Kiến trúc Thông tin
- Ánh xạ điều hướng theo vai trò `R1`–`R7` trên Điện thoại (thanh điều hướng đáy 1 tay) và Máy tính (thanh bên 37 màn hình `SCR-01`–`SCR-37`).

## 3. DES-03: Hệ thống Thiết kế & Âm báo
- **Nhãn trạng thái chuẩn:** `Đang giám sát`, `Giám sát suy giảm`, `Mất khả năng giám sát`, `Đang bảo trì`, `Chưa có dữ liệu`, `Chưa kết nối`.
- **Phân biệt 4 mức cảnh báo:** Kết hợp màu sắc + biểu tượng + nhãn chữ + âm báo WAV/Web Audio (`alert-level-1..4.wav`).
- **Truy cập WCAG 2.1 AA:** Giao diện Sáng/Tối, điều chỉnh cỡ chữ, vòng focus rõ, tương phản đạt chuẩn.

## 4. DES-09: Bảng Truy vết & Microcopy
- Truy vết 100% mã chức năng trong `/src/data/registry.ts` -> `/src/data/screens.ts` (`SCR-01`–`SCR-37`).
- Xem chi tiết trực tiếp tại mục **Hồ sơ DES** và **SCR-35** trong ứng dụng.

## 5. DES-10: Kiểm thử Khả dụng (Đợt D2)
- Kiểm thử với 5 người dùng đại diện: Tỷ lệ hoàn thành 95%, thời gian tiếp nhận trung vị 3.4 giây, xác minh trong 3 thao tác.
