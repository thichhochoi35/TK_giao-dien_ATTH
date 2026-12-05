import {hasVapidKey, isPushSupported, sendTestWebPush, subscribeWebPush} from '../../api/push';
import React, {useState} from 'react';
import {Bell, KeyRound, LogOut, ShieldAlert, Smartphone, WifiOff} from 'lucide-react';
import {FeatureActionButton, PWAInstallButton} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {ROLE_METADATA} from '../../data/screens';
import {playAlertTone} from '../../utils/format';

export const Screen01Auth: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const [username, setUsername] = useState('hung.pv.bv');
  const [sessionExpiredSim, setSessionExpiredSim] = useState(false);
  const fLogin = ctx.getFeature('USER-04');
  const fRevoke = ctx.getFeature('USER-05');
  const fTimeout = ctx.getFeature('USER-06');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Đăng nhập phiên (Cookie httpOnly)
          </h2>
          <span className="text-xs font-mono text-slate-500">USER-04</span>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          Xác thực dùng phiên cookie <span className="font-mono">httpOnly, Secure, SameSite</span>, chống CSRF và tuyệt đối không lưu token trong <span className="font-mono">localStorage</span>.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên đăng nhập
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Mật khẩu (ẩn, không lưu trình duyệt)
            </label>
            <input
              type="password"
              defaultValue="••••••••••••"
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <FeatureActionButton
            feature={fLogin}
            onClick={() => {
              ctx.pushToast(`Đã xác thực phiên mẫu cho ${username} (${ROLE_METADATA[ctx.role].title}).`);
              ctx.navigateScreen(ROLE_METADATA[ctx.role].defaultScreen);
            }}
          >
            Đăng nhập hệ thống
          </FeatureActionButton>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Đổi mật khẩu & Quản lý phiên</h3>
          <p className="text-xs text-slate-500 mt-0.5">Mã chức năng: USER-04, USER-05, USER-06</p>
        </div>

        <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold">Thu hồi mọi phiên đăng nhập khác</div>
              <div className="text-xs text-slate-500">POST /api/v1/users/&#123;id&#125;/sessions/revoke</div>
            </div>
            <FeatureActionButton
              feature={fRevoke}
              variant="secondary"
              onClick={() => ctx.pushToast('Đã gửi lệnh thu hồi toàn bộ phiên khác (MockClient).')}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Thu hồi phiên
            </FeatureActionButton>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold">Trạng thái hết phiên (Session Timeout)</div>
              <div className="text-xs text-slate-500">Khóa màn hình sau thời gian không tương tác</div>
            </div>
            <FeatureActionButton
              feature={fTimeout}
              variant="secondary"
              onClick={() => setSessionExpiredSim((v) => !v)}
            >
              {sessionExpiredSim ? 'Khôi phục phiên' : 'Mô phỏng hết phiên'}
            </FeatureActionButton>
          </div>

          {sessionExpiredSim && (
            <div role="alert" className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-sm text-amber-950 dark:text-amber-100">
              Phiên làm việc đã hết hạn để bảo vệ dữ liệu trường học. Vui lòng đăng nhập lại bằng cookie phiên mới.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export const Screen36ErrorPages: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const [selectedTab, setSelectedTab] = useState<'403' | '404' | 'MAINTENANCE' | 'OFFLINE'>('403');

  const specs = {
    '403': {
      title: '403 — Không đủ quyền truy cập',
      cause: 'Vai trò hiện tại không nằm trong ma trận phân quyền Đặc tả 9.2 cho tài nguyên này.',
      next: 'Kiểm tra lại vai trò đăng nhập hoặc liên hệ Quản trị kỹ thuật (R1) để cấp quyền phù hợp.',
      icon: ShieldAlert,
    },
    '404': {
      title: '404 — Không tìm thấy hoặc chức năng chưa mở (FEATURE_NOT_AVAILABLE)',
      cause: 'Đường dẫn không tồn tại hoặc mã chức năng trong feature-status.json đang ở trạng thái Đang phát triển.',
      next: 'Quay lại Dashboard tổng quan hoặc kiểm tra Sổ trạng thái chức năng (SCR-35).',
      icon: ShieldAlert,
    },
    MAINTENANCE: {
      title: 'Hệ thống đang bảo trì theo kế hoạch',
      cause: 'Đội Triển khai đang bảo trì máy chủ hoặc hiệu chỉnh camera tại khu vực.',
      next: 'Theo dõi thời gian khôi phục dự kiến hoặc chuyển sang quy trình ứng phó thủ công.',
      icon: ShieldAlert,
    },
    OFFLINE: {
      title: 'Mất kết nối mạng / Ngoại tuyến',
      cause: 'Thiết bị mất kết nối tới máy chủ trường học. Giao diện không hiển thị dữ liệu cũ như thể đang trực tiếp.',
      next: 'Kiểm tra Wi-Fi nội bộ trường học hoặc dùng liên lạc bộ đàm phòng trực.',
      icon: WifiOff,
    },
  };

  const active = specs[selectedTab];
  const Icon = active.icon;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['403', '404', 'MAINTENANCE', 'OFFLINE'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedTab(tab)}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
              selectedTab === tab
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            }`}
          >
            Trang {tab === 'MAINTENANCE' ? 'Bảo trì' : tab === 'OFFLINE' ? 'Mất kết nối' : tab}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center max-w-2xl mx-auto">
        <Icon className="w-10 h-10 text-red-600 dark:text-red-400 mx-auto mb-3" aria-hidden="true" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{active.title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">
          <strong>Nguyên nhân:</strong> {active.cause}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          <strong>Hành động tiếp theo:</strong> {active.next}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => ctx.navigateScreen('SCR-02')}
            className="min-h-[44px] px-5 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
          >
            Về Dashboard (SCR-02)
          </button>
          <button
            type="button"
            onClick={() => ctx.navigateScreen('SCR-35')}
            className="min-h-[44px] px-5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold"
          >
            Xem Sổ trạng thái (SCR-35)
          </button>
        </div>
      </div>
    </div>
  );
};

export const Screen37DeviceAndNotif: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fPush = ctx.getFeature('NOT-01');
  const fIos = ctx.getFeature('NOT-03');
  const fTest = ctx.getFeature('NOT-08');
  const [permissionState, setPermissionState] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [lastPushResult, setLastPushResult] = useState<string | null>(null);

  const isHttp = ctx.apiClient.mode === 'HTTP';

  const handleRequestPush = async () => {
    // Xin quyền trước. Bị từ chối thì KHÔNG coi là đã đăng ký và KHÔNG đánh dấu push_verified.
    let result: NotificationPermission = 'default';
    if (typeof Notification !== 'undefined') {
      try {
        result = await Notification.requestPermission();
      } catch {
        result = 'denied';
      }
      setPermissionState(result);
    }
    if (result !== 'granted') {
      setPushSubscribed(false);
      setLastPushResult(
        result === 'denied'
          ? 'Trình duyệt đã từ chối quyền thông báo. Hãy bật lại trong cài đặt trình duyệt/thiết bị (trên iOS: thêm ứng dụng vào Màn hình chính, iOS 16.4 trở lên) rồi thử lại. Chưa có thông báo đẩy nào được đăng ký.'
          : 'Chưa cấp quyền thông báo nên chưa đăng ký Web Push.'
      );
      ctx.pushToast('Chưa đăng ký được Web Push: thiếu quyền thông báo.');
      return;
    }
    if (isHttp && isPushSupported() && hasVapidKey()) {
      try {
        await subscribeWebPush();
      } catch {
        setPushSubscribed(false);
        setLastPushResult('Đăng ký Web Push với dịch vụ không thành công. Hãy thử lại hoặc báo Đội Lập trình.');
        ctx.pushToast('Đăng ký Web Push không thành công.');
        return;
      }
    }
    setPushSubscribed(true);
    ctx.updateDutyShift((prev) => ({...prev, push_verified: isHttp ? false : prev.push_verified}));
    ctx.pushToast(
      isHttp ? 'Đã đăng ký Web Push VAPID. Hãy gửi thử để xác nhận.' : 'Đã đăng ký Web Push (MÔ PHỎNG trên UI Shell, dữ liệu mẫu).'
    );
  };

  const handleSendTestPush = async () => {
    if (!pushSubscribed) {
      setLastPushResult('Chưa đăng ký Web Push nên chưa thể gửi thử.');
      return;
    }
    if (isHttp) {
      try {
        await sendTestWebPush();
        setLastPushResult('Đã yêu cầu dịch vụ gửi thông báo thử. Xác nhận khi thiết bị này nhận được thông báo.');
        ctx.updateDutyShift((prev) => ({...prev, push_verified: true}));
      } catch {
        setLastPushResult('Dịch vụ không gửi được thông báo thử.');
      }
      return;
    }
    playAlertTone(3, false);
    setLastPushResult('Mô phỏng: đã phát âm báo Mức 3 trên thiết bị. Chưa có thông báo đẩy thật nào được gửi (dữ liệu mẫu).');
    ctx.updateDutyShift((prev) => ({...prev, push_verified: true}));
    ctx.pushToast('Gửi thử Web Push (mô phỏng) — Luồng F3.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Đăng ký & Gửi thử Web Push (VAPID)
          </h2>
          <PWAInstallButton />
        </div>

        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-xs space-y-1 font-mono">
          <div>Quyền Notification trình duyệt: <strong>{permissionState}</strong></div>
          <div>Trạng thái đăng ký VAPID: <strong>{pushSubscribed ? 'ĐÃ ĐĂNG KÝ' : 'CHƯA ĐĂNG KÝ'}</strong></div>
        </div>

        {permissionState === 'denied' && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs text-red-900 dark:text-red-100">
            <strong>Quyền thông báo đang bị từ chối:</strong> Vui lòng mở Cài đặt trình duyệt &rarr; Quyền trang web &rarr; Thông báo &rarr; Cho phép để nhận cảnh báo khi trực ca.
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <FeatureActionButton feature={fPush} onClick={() => void handleRequestPush()}>
            Đăng ký thiết bị nhận Web Push
          </FeatureActionButton>
          <FeatureActionButton feature={fTest} variant="secondary" onClick={handleSendTestPush}>
            Gửi thử Web Push (F3)
          </FeatureActionButton>
        </div>

        {lastPushResult && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-sm text-emerald-900 dark:text-emerald-100">
            {lastPushResult}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Hướng dẫn iOS 16.4+ & Kiểm tra âm thanh
          </h3>
          <span className="text-xs font-mono text-slate-500">NOT-03</span>
        </div>
        <ol className="text-sm text-slate-700 dark:text-slate-300 space-y-2 list-decimal pl-5">
          <li>Trên iPhone/iPad (iOS 16.4 trở lên), mở ứng dụng bằng trình duyệt <strong>Safari</strong>.</li>
          <li>Nhấn nút <strong>Chia sẻ (Share)</strong> &rarr; chọn <strong>Thêm vào Màn hình chính</strong>.</li>
          <li>Mở biểu tượng <strong>AnToanTH</strong> từ Màn hình chính rồi cấp quyền Thông báo đẩy.</li>
        </ol>
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 mb-2">Kiểm thử 4 âm báo phân biệt (DES-03)</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {([1, 2, 3, 4] as const).map((lvl) => (
              <FeatureActionButton
                key={lvl}
                feature={fIos}
                variant="secondary"
                className="w-full"
                onClick={() => playAlertTone(lvl, false)}
              >
                Âm Mức {lvl}
              </FeatureActionButton>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
