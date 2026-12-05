import {DeliveryBatch, Role} from '../types/contract';
import {REGISTRY_CATALOG} from './registry.catalog';

export interface ScreenDefinition {
  id: string; // SCR-01 .. SCR-37
  title: string;
  roles: Role[] | 'ALL';
  /** Mã chức năng ánh xạ tới màn hình — khớp cột "Màn hình thiết kế (SCR)" của Sổ đăng ký (tự sinh). */
  featureCodes: string[];
  /** Mã liên quan để hiển thị nhãn trạng thái, KHÔNG thuộc bảng truy vết (vd SCR-26: các thao tác loại D). */
  relatedCodes?: string[];
  priorityDevices: string;
  batch: DeliveryBatch;
  guardroomCapable?: boolean;
  safetyCritical?: boolean;
  hasShadowBanner?: boolean;
  group:
    | 'Xác thực & Thiết bị'
    | 'Giám sát & Cảnh báo'
    | 'Ca trực & Vụ việc'
    | 'Camera, Khu vực & Chất lượng'
    | 'Sự kiện & Gán nhãn AI'
    | 'Mô hình, Quy tắc & Duyệt'
    | 'Hệ thống, Báo cáo & Kiểm toán';
}

const SCREEN_DEFS: Array<Omit<ScreenDefinition, 'featureCodes' | 'relatedCodes'>> = [
  {
    id: 'SCR-01',
    title: 'Đăng nhập, đổi mật khẩu, hết phiên',
    roles: 'ALL',
    priorityDevices: 'Điện thoại, máy tính',
    batch: 'D1',
    group: 'Xác thực & Thiết bị',
  },
  {
    id: 'SCR-02',
    title: 'Dashboard tổng quan',
    roles: ['R1', 'R2', 'R4', 'R5', 'R6'],
    priorityDevices: 'Điện thoại, phòng trực',
    batch: 'D1',
    guardroomCapable: true,
    safetyCritical: true,
    hasShadowBanner: true,
    group: 'Giám sát & Cảnh báo',
  },
  {
    id: 'SCR-03',
    title: 'Trung tâm cảnh báo',
    roles: ['R4', 'R5'],
    priorityDevices: 'Điện thoại, phòng trực',
    batch: 'D2',
    guardroomCapable: true,
    safetyCritical: true,
    hasShadowBanner: true,
    group: 'Giám sát & Cảnh báo',
  },
  {
    id: 'SCR-04',
    title: 'Chi tiết cảnh báo và xác minh',
    roles: ['R4', 'R5'],
    priorityDevices: 'Điện thoại',
    batch: 'D2',
    safetyCritical: true,
    hasShadowBanner: true,
    group: 'Giám sát & Cảnh báo',
  },
  {
    id: 'SCR-05',
    title: 'Báo động toàn màn hình (Mức 1, ESCALATION_EXHAUSTED)',
    roles: ['R4', 'R5'],
    priorityDevices: 'Điện thoại, phòng trực',
    batch: 'D2',
    guardroomCapable: true,
    safetyCritical: true,
    hasShadowBanner: true,
    group: 'Giám sát & Cảnh báo',
  },
  {
    id: 'SCR-06',
    title: 'Nhận ca và kiểm tra sẵn sàng',
    roles: ['R4'],
    priorityDevices: 'Điện thoại',
    batch: 'D2',
    safetyCritical: true,
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-07',
    title: 'Danh sách vụ việc',
    roles: ['R4', 'R5', 'R7'],
    priorityDevices: 'Máy tính, điện thoại',
    batch: 'D2',
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-08',
    title: 'Chi tiết vụ việc',
    roles: ['R4', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D2',
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-09',
    title: 'Báo sự việc thủ công',
    roles: ['R1', 'R2', 'R3', 'R4', 'R5'],
    priorityDevices: 'Điện thoại',
    batch: 'D2',
    safetyCritical: true,
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-10',
    title: 'Bàn giao ca',
    roles: ['R4', 'R5'],
    priorityDevices: 'Điện thoại',
    batch: 'D2',
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-11',
    title: 'Lịch trực và thứ tự leo thang',
    roles: ['R5', 'R1'],
    priorityDevices: 'Máy tính',
    batch: 'D2',
    group: 'Ca trực & Vụ việc',
  },
  {
    id: 'SCR-12',
    title: 'Danh sách camera và trạng thái',
    roles: ['R1', 'R2'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Camera, Khu vực & Chất lượng',
  },
  {
    id: 'SCR-13',
    title: 'Chi tiết, thêm, sửa camera, kiểm định',
    roles: ['R1'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Camera, Khu vực & Chất lượng',
  },
  {
    id: 'SCR-14',
    title: 'Xem trực tiếp',
    roles: ['R2', 'R4', 'R5'],
    priorityDevices: 'Điện thoại, máy tính',
    batch: 'D1',
    safetyCritical: true,
    group: 'Camera, Khu vực & Chất lượng',
  },
  {
    id: 'SCR-15',
    title: 'Khu vực, vùng quan sát, vùng che riêng tư',
    roles: ['R1', 'R2'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Camera, Khu vực & Chất lượng',
  },
  {
    id: 'SCR-16',
    title: 'Chất lượng hình ảnh và đồng bộ giờ',
    roles: ['R1'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Camera, Khu vực & Chất lượng',
  },
  {
    id: 'SCR-17',
    title: 'Danh sách sự kiện',
    roles: ['R1', 'R2', 'R3', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    hasShadowBanner: true,
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-18',
    title: 'Chi tiết sự kiện, dòng thời gian leo thang',
    roles: ['R2', 'R3', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    hasShadowBanner: true,
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-19',
    title: 'Gán nhãn: hàng đợi và gán nhãn',
    roles: ['R3'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-20',
    title: 'Báo sự việc AI bỏ sót',
    roles: ['R3', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-21',
    title: 'Bộ dữ liệu và chỉ số chất lượng AI',
    roles: ['R1', 'R3', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-22',
    title: 'Replay',
    roles: ['R1', 'R3'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Sự kiện & Gán nhãn AI',
  },
  {
    id: 'SCR-23',
    title: 'Mô hình, phiên bản, chế độ tín hiệu',
    roles: ['R1', 'R2', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Mô hình, Quy tắc & Duyệt',
  },
  {
    id: 'SCR-24',
    title: 'Quy tắc và ngưỡng',
    roles: ['R1', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Mô hình, Quy tắc & Duyệt',
  },
  {
    id: 'SCR-25',
    title: 'Danh mục từ khóa',
    roles: ['R2', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Mô hình, Quy tắc & Duyệt',
  },
  {
    id: 'SCR-26',
    title: 'Hộp việc cần duyệt (hai người)',
    roles: ['R1', 'R2', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Mô hình, Quy tắc & Duyệt',
  },
  {
    id: 'SCR-27',
    title: 'Chính sách lưu và dung lượng',
    roles: ['R2', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Mô hình, Quy tắc & Duyệt',
  },
  {
    id: 'SCR-28',
    title: 'Sức khỏe hệ thống và Watchdog',
    roles: ['R1', 'R5'],
    priorityDevices: 'Máy tính, phòng trực',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-29',
    title: 'Sự cố kỹ thuật',
    roles: ['R1', 'R4', 'R5'],
    priorityDevices: 'Điện thoại, máy tính',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-30',
    title: 'Diễn tập',
    roles: ['R1', 'R4', 'R5'],
    priorityDevices: 'Điện thoại, máy tính',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-31',
    title: 'Báo cáo và thống kê',
    roles: ['R5', 'R6', 'R7'],
    priorityDevices: 'Máy tính',
    batch: 'D3',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-32',
    title: 'Người dùng, vai trò, phân quyền',
    roles: ['R1'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-33',
    title: 'Nhật ký kiểm toán và truy cập bằng chứng',
    roles: ['R2', 'R5', 'R7'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-34',
    title: 'Yêu cầu và duyệt tải bằng chứng',
    roles: ['R2', 'R4', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D2',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-35',
    title: 'Sổ trạng thái chức năng',
    roles: ['R1', 'R5'],
    priorityDevices: 'Máy tính',
    batch: 'D1',
    group: 'Hệ thống, Báo cáo & Kiểm toán',
  },
  {
    id: 'SCR-36',
    title: 'Trang lỗi: 403, 404, bảo trì, mất kết nối',
    roles: 'ALL',
    priorityDevices: 'Mọi thiết bị',
    batch: 'D1',
    group: 'Xác thực & Thiết bị',
  },
  {
    id: 'SCR-37',
    title: 'Cài đặt thiết bị và thông báo',
    roles: ['R4', 'R5'],
    priorityDevices: 'Điện thoại',
    batch: 'D2',
    group: 'Xác thực & Thiết bị',
  },
];

// Bảng truy vết mã chức năng → màn hình lấy từ Sổ đăng ký chuẩn, không khai báo tay (Hồ sơ 01 §9.2).
const CODES_BY_SCREEN = new Map<string, string[]>();
for (const item of REGISTRY_CATALOG) {
  for (const scr of item.screens) {
    CODES_BY_SCREEN.set(scr, [...(CODES_BY_SCREEN.get(scr) ?? []), item.code]);
  }
}

export const SCREENS: ScreenDefinition[] = SCREEN_DEFS.map((def) => ({
  ...def,
  featureCodes: def.id === 'SCR-35' ? ['feature-status'] : (CODES_BY_SCREEN.get(def.id) ?? []),
  // SCR-26 (Hộp việc cần duyệt) phục vụ "mọi thao tác loại D": hiển thị nhãn theo các mã loại D.
  relatedCodes: def.id === 'SCR-26' ? REGISTRY_CATALOG.filter((r) => r.typeD).map((r) => r.code) : undefined,
}));

export interface PrototypeFlowDef {
  id: 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8';
  title: string;
  batch: 'D1' | 'D2';
  description: string;
  steps: Array<{
    stepNumber: number;
    label: string;
    screenId: string;
    hint: string;
  }>;
}

export const PROTOTYPE_FLOWS: PrototypeFlowDef[] = [
  {
    id: 'F1',
    title: 'F1: Cảnh báo Mức 1 → Tiếp nhận 1 chạm → Xác minh CONFIRMED → Vụ việc → Đóng',
    batch: 'D2',
    description: 'Luồng xử lý cảnh báo khẩn cấp dành cho người trực R4 và quản lý R5.',
    steps: [
      {stepNumber: 1, label: 'Nhận báo động Mức 1', screenId: 'SCR-05', hint: 'Bấm "Tiếp nhận ngay (1 chạm)" tại màn hình báo động toàn màn hình.'},
      {stepNumber: 2, label: 'Mở xác minh & phát clip', screenId: 'SCR-04', hint: 'Chọn kết quả xác minh "CONFIRMED" (tối đa 3 thao tác).'},
      {stepNumber: 3, label: 'Tạo và đóng vụ việc', screenId: 'SCR-08', hint: 'Chuyển trạng thái vụ việc sang CLOSED kèm ghi chú xử lý.'},
    ],
  },
  {
    id: 'F2',
    title: 'F2: Cảnh báo quá hạn → Leo thang từng bước → ESCALATION_EXHAUSTED → Tiếp nhận',
    batch: 'D2',
    description: 'Kiểm thử cơ chế leo thang S0→S4 khi quá hạn tiếp nhận.',
    steps: [
      {stepNumber: 1, label: 'Theo dõi đồng hồ quá hạn', screenId: 'SCR-03', hint: 'Kích hoạt mô phỏng leo thang S1→S4 trên cảnh báo quá hạn.'},
      {stepNumber: 2, label: 'Báo động ESCALATION_EXHAUSTED', screenId: 'SCR-05', hint: 'Màn hình báo động toàn màn hình phát âm lặp đến khi tiếp nhận.'},
      {stepNumber: 3, label: 'Người trực tiếp nhận xử lý', screenId: 'SCR-04', hint: 'Xác nhận tiếp nhận để dừng chuông và ghi nhận dòng thời gian.'},
    ],
  },
  {
    id: 'F3',
    title: 'F3: Nhận ca → Kiểm tra sẵn sàng → Gửi thử Web Push → Bàn giao ca',
    batch: 'D2',
    description: 'Chu trình đầu ca và cuối ca của người trực R4.',
    steps: [
      {stepNumber: 1, label: 'Nhận ca & xin quyền âm thanh', screenId: 'SCR-06', hint: 'Thực hiện kiểm tra sẵn sàng và cấp quyền phát âm báo.'},
      {stepNumber: 2, label: 'Gửi thử thông báo đẩy Web Push', screenId: 'SCR-37', hint: 'Đăng ký thiết bị và bấm "Gửi thử Web Push".'},
      {stepNumber: 3, label: 'Bàn giao ca cuối buổi', screenId: 'SCR-10', hint: 'Ghi nhận bàn giao các mục tồn đọng cho ca kế tiếp.'},
    ],
  },
  {
    id: 'F4',
    title: 'F4: Camera mất kết nối → Khu vực suy giảm → Sự cố kỹ thuật → Khôi phục',
    batch: 'D1',
    description: 'Giám sát sự cố kỹ thuật tách biệt khỏi cảnh báo an toàn (GĐ0).',
    steps: [
      {stepNumber: 1, label: 'Camera mất kết nối (OFFLINE)', screenId: 'SCR-12', hint: 'Xem camera lỗi hiển thị nổi bật trên đầu danh sách.'},
      {stepNumber: 2, label: 'Khu vực chuyển Giám sát suy giảm', screenId: 'SCR-15', hint: 'Kiểm tra trạng thái DEGRADED của khu vực liên quan.'},
      {stepNumber: 3, label: 'Xử lý sự cố kỹ thuật & khôi phục', screenId: 'SCR-29', hint: 'Ghi nhận xử lý sự cố và khôi phục camera về ONLINE.'},
    ],
  },
  {
    id: 'F5',
    title: 'F5: Gán nhãn sự kiện SHADOW → Báo AI bỏ sót → Xem chỉ số chất lượng',
    batch: 'D1',
    description: 'Luồng đánh giá và kiểm soát chất lượng AI cho vai trò R3.',
    steps: [
      {stepNumber: 1, label: 'Gán nhãn hàng đợi SHADOW', screenId: 'SCR-19', hint: 'Gán nhãn đúng/nhiễu cho bản ghi mẫu ở chế độ SHADOW.'},
      {stepNumber: 2, label: 'Báo sự việc AI bỏ sót', screenId: 'SCR-20', hint: 'Gửi báo cáo sự việc mà AI chưa phát hiện.'},
      {stepNumber: 3, label: 'Xem chỉ số chất lượng AI', screenId: 'SCR-21', hint: 'Đối chiếu tỷ lệ chính xác theo từng bộ dữ liệu.'},
    ],
  },
  {
    id: 'F6',
    title: 'F6: Chuyển chế độ SHADOW → ALERT_LOW (Xác nhận 2 bước + Duyệt hai người)',
    batch: 'D2',
    description: 'Thao tác loại D yêu cầu xác nhận hai bước và người thứ hai duyệt.',
    steps: [
      {stepNumber: 1, label: 'Đề xuất chuyển SHADOW → ALERT_LOW', screenId: 'SCR-23', hint: 'Chọn tín hiệu và hoàn tất xác nhận hai bước.'},
      {stepNumber: 2, label: 'Người thứ hai duyệt tại hộp việc', screenId: 'SCR-26', hint: 'Phê duyệt thao tác loại D để kích hoạt chế độ mới.'},
    ],
  },
  {
    id: 'F7',
    title: 'F7: Yêu cầu tải clip → Duyệt hai người → Tải có hình mờ',
    batch: 'D2',
    description: 'Bảo vệ dữ liệu bằng chứng theo nguyên tắc duyệt hai người và hình mờ động.',
    steps: [
      {stepNumber: 1, label: 'Tạo yêu cầu tải clip (Loại D)', screenId: 'SCR-34', hint: 'Nhập lý do tải bằng chứng và gửi yêu cầu.'},
      {stepNumber: 2, label: 'Người thứ hai duyệt yêu cầu', screenId: 'SCR-26', hint: 'Duyệt yêu cầu tải clip tại Hộp việc cần duyệt.'},
      {stepNumber: 3, label: 'Tải clip có hình mờ động', screenId: 'SCR-34', hint: 'Kiểm tra hình mờ tên người tải và thời gian rồi tải xuống.'},
    ],
  },
  {
    id: 'F8',
    title: 'F8: Diễn tập → Tạo, chạy và báo cáo thời gian từng bước',
    batch: 'D1',
    description: 'Kiểm tra quy trình ứng phó định kỳ (GĐ0 / thử nghiệm).',
    steps: [
      {stepNumber: 1, label: 'Tạo & chạy kịch bản diễn tập', screenId: 'SCR-30', hint: 'Khởi tạo diễn tập, đánh dấu hoàn thành từng bước và xem báo cáo thời gian.'},
    ],
  },
];

export const ROLE_METADATA: Record<Role, {title: string; persona: string; defaultScreen: string}> = {
  R1: {title: 'Quản trị kỹ thuật', persona: 'Quản trị kỹ thuật (IT)', defaultScreen: 'SCR-12'},
  R2: {title: 'Điều phối vận hành', persona: 'Người quản lý', defaultScreen: 'SCR-02'},
  R3: {title: 'Gán nhãn & Đánh giá AI', persona: 'Người đánh giá', defaultScreen: 'SCR-19'},
  R4: {title: 'Người trực hiện trường', persona: 'Người trực (Bảo vệ / GV trực)', defaultScreen: 'SCR-03'},
  R5: {title: 'Quản lý nhà trường', persona: 'Người quản lý', defaultScreen: 'SCR-02'},
  R6: {title: 'Lãnh đạo / Giám sát', persona: 'Ban giám hiệu', defaultScreen: 'SCR-31'},
  R7: {title: 'Kiểm toán / Thanh tra', persona: 'Người đánh giá & Xử lý vụ việc', defaultScreen: 'SCR-33'},
};
