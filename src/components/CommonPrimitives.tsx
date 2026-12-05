import React, {useEffect, useState} from 'react';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Clock,
  Download,
  Eye,
  Info,
  Lock,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldOff,
  Users,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {
  AlertLevel,
  Des05PreviewState,
  DeviceViewport,
  FeatureEntry,
  Role,
  SignalConfigRecord,
} from '../types/contract';
import {
  formatVnDateTime,
  getAlertLevelMeta,
  getFeatureStatusLabel,
} from '../utils/format';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const AlertLevelIndicator: React.FC<{level: AlertLevel; compact?: boolean}> = ({
  level,
  compact = false,
}) => {
  const meta = getAlertLevelMeta(level);
  const Icon =
    level === 1
      ? ShieldAlert
      : level === 2
        ? AlertTriangle
        : level === 3
          ? AlertCircle
          : Info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 ${meta.bgClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};

export const DualApprovalHint: React.FC<{className?: string}> = ({className = ''}) => (
  <span
    className={`inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300 ${className}`}
  >
    <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Thao tác loại D: cần người thứ hai duyệt</span>
  </span>
);

export const FeatureStatusTag: React.FC<{entry: FeatureEntry}> = ({entry}) => {
  if (entry.status === 'LIVE' || entry.status === 'ACCEPTED') {
    return null;
  }
  const color =
    entry.status === 'DEVELOPING'
      ? 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
      : entry.status === 'READY_FOR_TEST'
        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700'
        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 border-rose-300 dark:border-rose-700';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap shrink-0 ${color}`}
      title={entry.note}
    >
      {entry.status === 'LOCKED' && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>
        {getFeatureStatusLabel(entry.status)}
        {entry.status === 'DEVELOPING' ? ` · ${entry.phase}` : ''}
      </span>
    </span>
  );
};

interface FeatureActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  feature: FeatureEntry;
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
}

export const FeatureActionButton: React.FC<FeatureActionButtonProps> = ({
  feature,
  variant = 'primary',
  children,
  onClick,
  className = '',
  ...rest
}) => {
  const isBlocked = feature.status === 'DEVELOPING' || feature.status === 'LOCKED';
  const baseVariant =
    variant === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : variant === 'secondary'
        ? 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
        : 'bg-blue-700 hover:bg-blue-800 text-white';

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-disabled={isBlocked}
        onClick={(e) => {
          if (isBlocked) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
          isBlocked
            ? 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400 cursor-not-allowed border border-slate-300 dark:border-slate-700'
            : baseVariant
        } ${className}`}
        {...rest}
      >
        {children}
      </button>
      <FeatureStatusTag entry={feature} />
    </div>
  );
};

export const ScreenBanners: React.FC<{
  screenId: string;
  hasDeveloping: boolean;
  hasLocked: boolean;
  safetyDisabled: boolean;
  safetyCritical?: boolean;
  hasShadowBanner?: boolean;
  signals: SignalConfigRecord[];
  isSseDisconnected: boolean;
  des05State: Des05PreviewState;
  isMock: boolean;
  onJumpToRegistry: () => void;
}> = ({
  screenId,
  hasDeveloping,
  hasLocked,
  safetyDisabled,
  safetyCritical,
  hasShadowBanner,
  signals,
  isSseDisconnected,
  des05State,
  isMock,
  onJumpToRegistry,
}) => {
  const anyShadow =
    des05State === 'SHADOW_MODE' || signals.some((s) => s.signal_mode === 'SHADOW');
  const showDeveloping = hasDeveloping || des05State === 'DEVELOPING';

  return (
    <div className="space-y-2 mb-4" aria-live="polite">
      {isMock && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-900 dark:text-white">DỮ LIỆU MẪU</span>
            <span aria-hidden="true">·</span>
            <span>
              UI Shell chạy qua MockClient hợp lệ OpenAPI (is_mock: true). Không chứa dữ liệu trường học thật.
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{screenId}</span>
        </div>
      )}

      {showDeveloping && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 text-sm">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              <strong>Đang phát triển:</strong> Màn hình có mã chức năng chưa bàn giao từ Đội Lập trình. Trạng thái hệ thống hiển thị <strong>Chưa kết nối</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={onJumpToRegistry}
            className="text-xs font-semibold underline hover:no-underline whitespace-nowrap shrink-0"
          >
            Mở Sổ trạng thái (SCR-35)
          </button>
        </div>
      )}

      {hasLocked && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100 text-sm">
          <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />
          <span>
            <strong>Tạm khóa:</strong> Một hoặc nhiều chức năng trên màn hình này đang tạm khóa để xử lý lỗi.
          </span>
        </div>
      )}

      {safetyCritical && safetyDisabled && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-100 text-sm font-medium"
        >
          <ShieldOff className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
          <span>Chức năng cảnh báo chưa hoạt động: hệ thống chưa bảo vệ khu vực này.</span>
        </div>
      )}

      {(hasShadowBanner || des05State === 'SHADOW_MODE') && anyShadow && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/50 text-violet-950 dark:text-violet-100 text-sm font-medium">
          <Eye className="w-4 h-4 text-violet-700 dark:text-violet-300 shrink-0" aria-hidden="true" />
          <span>Chế độ thử nghiệm: loại tín hiệu này chưa gửi cảnh báo thật.</span>
        </div>
      )}

      {isSseDisconnected && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-orange-400 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/60 text-orange-950 dark:text-orange-100 text-sm font-semibold"
        >
          <WifiOff className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" aria-hidden="true" />
          <span>
            Mất kết nối thời gian thực — Không nhận nhịp SSE quá 30 giây. Mọi trạng thái trực tiếp được coi là Không rõ (UNKNOWN).
          </span>
        </div>
      )}
    </div>
  );
};

export const Des05StateWrapper: React.FC<{
  state: Des05PreviewState;
  onResetState: () => void;
  children: React.ReactNode;
}> = ({state, onResetState, children}) => {
  if (state === 'LOADING') {
    return (
      <div className="space-y-4 py-4" aria-busy="true" aria-label="Đang tải dữ liệu">
        <div className="h-8 w-1/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="h-52 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (state === 'EMPTY') {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
        <Info className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Chưa có bản ghi nào phù hợp bộ lọc hiện tại
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
          Nguyên nhân: Không có sự kiện hoặc cảnh báo phát sinh trong khoảng thời gian đã chọn. Hành động tiếp theo: Nới rộng bộ lọc hoặc chuyển về dữ liệu mặc định.
        </p>
        <button
          type="button"
          onClick={onResetState}
          className="mt-4 min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
        >
          Hiển thị lại dữ liệu mẫu
        </button>
      </div>
    );
  }

  if (state === 'ERROR') {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-8 text-center"
      >
        <AlertOctagon className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-semibold text-red-950 dark:text-red-100">
          Không tải được dữ liệu từ điểm cuối API (HTTP 503)
        </h3>
        <p className="text-sm text-red-800 dark:text-red-200 mt-1 max-w-lg mx-auto">
          Nguyên nhân: Dịch vụ tạm gián đoạn hoặc vượt quá thời gian chờ. Mã truy vết: <span className="font-mono">trc-err-503</span>. Hành động tiếp theo: Thử kết nối lại hoặc kiểm tra SCR-28 Watchdog.
        </p>
        <button
          type="button"
          onClick={onResetState}
          className="mt-4 min-h-[44px] px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Thử tải lại
        </button>
      </div>
    );
  }

  if (state === 'FORBIDDEN') {
    return (
      <div
        role="alert"
        className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-8 text-center"
      >
        <Lock className="w-8 h-8 text-amber-700 dark:text-amber-300 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-semibold text-amber-950 dark:text-amber-100">
          Không đủ quyền truy cập màn hình này (HTTP 403)
        </h3>
        <p className="text-sm text-amber-800 dark:text-amber-200 mt-1 max-w-lg mx-auto">
          Nguyên nhân: Vai trò hiện tại không nằm trong ma trận phân quyền Đặc tả 9.2 cho chức năng này. Hành động tiếp theo: Đổi sang vai trò được cấp quyền hoặc liên hệ Quản trị kỹ thuật (R1).
        </p>
        <button
          type="button"
          onClick={onResetState}
          className="mt-4 min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
        >
          Khôi phục chế độ xem
        </button>
      </div>
    );
  }

  if (state === 'MAINTENANCE') {
    return (
      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-8 text-center">
        <Wrench className="w-8 h-8 text-slate-600 dark:text-slate-300 mx-auto mb-3" aria-hidden="true" />
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Hệ thống đang trong cửa sổ bảo trì theo lịch
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-lg mx-auto">
          Trạng thái: Đang bảo trì. Các thao tác thay đổi cấu hình tạm ngưng cho đến khi hoàn tất biên bản kiểm tra sau bảo trì.
        </p>
        <button
          type="button"
          onClick={onResetState}
          className="mt-4 min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
        >
          Thoát xem trước bảo trì
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

/**
 * Synthetic schematic camera/clip player with zero real human faces and mandatory Dynamic Watermark overlay.
 */
export const SyntheticVideoCanvas: React.FC<{
  cameraName: string;
  zoneName: string;
  viewerName: string;
  viewerRole: Role;
  showPrivacyMasks?: boolean;
  showRoi?: boolean;
  isLive?: boolean;
  isOffline?: boolean;
  compact?: boolean;
}> = ({
  cameraName,
  zoneName,
  viewerName,
  viewerRole,
  showPrivacyMasks = true,
  showRoi = true,
  isLive = false,
  isOffline = false,
  compact = false,
}) => {
  const [playing, setPlaying] = useState(true);
  const [nowText, setNowText] = useState(() => formatVnDateTime(new Date()));

  useEffect(() => {
    const t = window.setInterval(() => setNowText(formatVnDateTime(new Date())), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-950 text-white select-none">
      <div className={compact ? 'aspect-video relative' : 'aspect-[16/9] min-h-[220px] relative'}>
        {isOffline ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-4 text-center">
            <WifiOff className="w-8 h-8 text-red-400 mb-2" aria-hidden="true" />
            <div className="text-sm font-semibold text-red-300">Mất khả năng giám sát (OFFLINE)</div>
            <div className="text-xs text-slate-400 mt-1">{cameraName} · Không có luồng hình ảnh</div>
          </div>
        ) : (
          <svg
            viewBox="0 0 640 360"
            className="w-full h-full object-cover bg-slate-900"
            role="img"
            aria-label={`Khung hình mô phỏng tổng hợp tại ${cameraName}`}
          >
            <defs>
              <pattern id="grid-cam" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="640" height="360" fill="#0f172a" />
            <rect width="640" height="360" fill="url(#grid-cam)" />
            {/* Architectural school corridor / courtyard schematic (NO real faces) */}
            <polygon points="80,320 200,150 440,150 560,320" fill="#1e293b" stroke="#334155" strokeWidth="2" />
            <rect x="200" y="60" width="240" height="90" fill="#172033" stroke="#334155" strokeWidth="1.5" />
            <line x1="200" y1="150" x2="80" y2="320" stroke="#475569" strokeWidth="2" />
            <line x1="440" y1="150" x2="560" y2="320" stroke="#475569" strokeWidth="2" />

            {/* ROI observation polygon */}
            {showRoi && (
              <polygon
                points="155,280 230,175 410,175 485,280"
                fill="rgba(37, 99, 235, 0.14)"
                stroke="#3b82f6"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            )}

            {/* Privacy Mask */}
            {showPrivacyMasks && (
              <g>
                <rect x="30" y="70" width="120" height="75" rx="4" fill="#020617" stroke="#94a3b8" strokeDasharray="4 3" />
                <text x="90" y="112" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                  VÙNG CHE RIÊNG TƯ
                </text>
              </g>
            )}

            {/* Abstract non-facial motion silhouettes (stick/capsule vectors only) */}
            <g transform={playing ? 'translate(0,0)' : 'translate(12,0)'}>
              <rect x="265" y="198" width="44" height="74" rx="8" fill="none" stroke="#f59e0b" strokeWidth="2" />
              <circle cx="287" cy="214" r="9" fill="#64748b" />
              <rect x="276" y="226" width="22" height="36" rx="6" fill="#475569" />

              <rect x="330" y="204" width="44" height="68" rx="8" fill="none" stroke="#ef4444" strokeWidth="2" />
              <circle cx="352" cy="220" r="9" fill="#64748b" />
              <rect x="341" y="232" width="22" height="34" rx="6" fill="#475569" />
            </g>

            <text x="20" y="28" fill="#cbd5e1" fontSize="12" fontFamily="monospace">
              {cameraName} · {zoneName} · {isLive ? 'TRỰC TIẾP (MÔ PHỎNG)' : 'CLIP BẰNG CHỨNG MẪU'}
            </text>
          </svg>
        )}

        {/* Dynamic moving watermark overlay (Hồ sơ 01 §5.10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="animate-watermark text-xs sm:text-sm font-mono font-semibold text-white/30 whitespace-nowrap select-none bg-black/20 px-3 py-1 rounded">
            {viewerName} ({viewerRole}) · {nowText} · DỮ LIỆU MẪU
          </div>
        </div>

        {/* Bottom scrim & player bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {!isOffline && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="min-h-[36px] min-w-[36px] px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white inline-flex items-center gap-1.5 font-medium"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Tạm dừng' : 'Phát clip'}</span>
              </button>
            )}
            <span className="font-mono text-slate-200 hidden sm:inline">Hình mờ động đang bật</span>
          </div>
          <span className="font-mono text-[11px] text-slate-300 tabular-nums">{nowText}</span>
        </div>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[40px] px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Cài đặt PWA</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          Cài đặt iOS
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Thêm vào Màn hình chính (iOS 16.4+)
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-4">
                <li>Nhấn biểu tượng <strong>Chia sẻ (Share)</strong> trên thanh công cụ Safari.</li>
                <li>Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</li>
                <li>Mở ứng dụng từ Màn hình chính để bật thông báo đẩy Web Push.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-lg bg-blue-700 text-white text-sm font-semibold"
              >
                Đóng hướng dẫn
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export function getViewportWrapperClass(viewport: DeviceViewport): string {
  switch (viewport) {
    case 'mobile':
      return 'max-w-[420px] mx-auto border-x border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 min-h-[75vh] pb-24 px-3 pt-3 shadow-sm';
    case 'tablet':
      return 'max-w-[820px] mx-auto border-x border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 min-h-[75vh] px-5 pt-4 pb-10';
    case 'guardroom':
      return 'max-w-[1440px] mx-auto bg-slate-950 text-white rounded-xl p-6 border-2 border-slate-700 text-lg';
    case 'desktop':
    default:
      return 'w-full';
  }
}
