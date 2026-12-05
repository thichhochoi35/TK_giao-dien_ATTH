import React, {useState} from 'react';
import {
  AlertTriangle,
  Bell,
  ClipboardCheck,
  LayoutGrid,
  Monitor,
  Moon,
  PlayCircle,
  ShieldAlert,
  Smartphone,
  Sun,
  Tablet,
  Tv,
  WifiOff,
} from 'lucide-react';
import {PROTOTYPE_FLOWS, ROLE_METADATA, SCREENS} from '../data/screens';
import {
  Des05PreviewState,
  DeviceViewport,
  Role,
} from '../types/contract';
import {getDes05StateLabel} from '../utils/format';
import {PWAInstallButton} from './CommonPrimitives';

export type WorkspaceTab = 'OPS' | 'FLOWS' | 'SCREENS' | 'DES' | 'REGISTRY';

export const TopNavigationBar: React.FC<{
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onJumpScreen: (screenId: string) => void;
}> = ({activeTab, onSelectTab, onJumpScreen}) => {
  const navItems: Array<{id: WorkspaceTab; label: string}> = [
    {id: 'OPS', label: 'Vận hành'},
    {id: 'FLOWS', label: 'Luồng F1–F8'},
    {id: 'SCREENS', label: '37 Màn hình'},
    {id: 'DES', label: 'Hồ sơ DES'},
    {id: 'REGISTRY', label: 'Sổ trạng thái'},
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onSelectTab('OPS');
            onJumpScreen('SCR-02');
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 text-left"
        >
          Giám sát Học đường
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (item.id === 'REGISTRY') {
                  onJumpScreen('SCR-35');
                }
              }}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'border-blue-700 text-blue-700 dark:border-blue-400 dark:text-blue-400 font-semibold'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => {
              onSelectTab('OPS');
              onJumpScreen('SCR-05');
            }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Báo động Mức 1
          </button>
        </div>
      </div>
    </header>
  );
};

export const WorkspaceToolbar: React.FC<{
  role: Role;
  onChangeRole: (r: Role) => void;
  viewport: DeviceViewport;
  onChangeViewport: (v: DeviceViewport) => void;
  des05State: Des05PreviewState;
  onChangeDes05State: (s: Des05PreviewState) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  fontScale: 'sm' | 'md' | 'lg';
  onChangeFontScale: (s: 'sm' | 'md' | 'lg') => void;
  simulatedSseDisconnect: boolean;
  onToggleSseDisconnect: () => void;
}> = ({
  role,
  onChangeRole,
  viewport,
  onChangeViewport,
  des05State,
  onChangeDes05State,
  theme,
  onToggleTheme,
  fontScale,
  onChangeFontScale,
  simulatedSseDisconnect,
  onToggleSseDisconnect,
}) => {
  return (
    <div className="bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Vai trò:</span>
            <select
              aria-label="Chọn vai trò R1 đến R7"
              value={role}
              onChange={(e) => onChangeRole(e.target.value as Role)}
              className="min-h-[34px] px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold"
            >
              {(['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7'] as Role[]).map((r) => (
                <option key={r} value={r}>
                  {r} · {ROLE_METADATA[r].title}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 p-0.5 rounded border border-slate-300 dark:border-slate-700" role="group" aria-label="Chế độ thiết bị">
            {(
              [
                ['desktop', Monitor, 'Máy tính'],
                ['tablet', Tablet, 'Tablet'],
                ['mobile', Smartphone, 'Điện thoại'],
                ['guardroom', Tv, 'Phòng trực 3m'],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeViewport(id)}
                className={`min-h-[30px] px-2 py-1 rounded inline-flex items-center gap-1 font-medium ${
                  viewport === id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Trạng thái DES-05:</span>
            <select
              aria-label="Xem trước bộ 10 trạng thái DES-05"
              value={des05State}
              onChange={(e) => onChangeDes05State(e.target.value as Des05PreviewState)}
              className="min-h-[34px] px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-medium max-w-[230px]"
            >
              {(
                [
                  'REGISTRY_DEFAULT',
                  'LOADING',
                  'EMPTY',
                  'ERROR',
                  'SSE_DISCONNECTED',
                  'DEGRADED',
                  'SHADOW_MODE',
                  'DEVELOPING',
                  'FORBIDDEN',
                  'OVERDUE',
                  'MAINTENANCE',
                ] as Des05PreviewState[]
              ).map((st) => (
                <option key={st} value={st}>
                  {getDes05StateLabel(st)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSseDisconnect}
            className={`min-h-[34px] px-2.5 py-1 rounded border font-semibold inline-flex items-center gap-1 ${
              simulatedSseDisconnect
                ? 'bg-orange-600 text-white border-orange-700'
                : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{simulatedSseDisconnect ? 'Đang ngắt SSE (>30s)' : 'Ngắt SSE >30s'}</span>
          </button>

          <select
            aria-label="Điều chỉnh cỡ chữ WCAG"
            value={fontScale}
            onChange={(e) => onChangeFontScale(e.target.value as 'sm' | 'md' | 'lg')}
            className="min-h-[34px] px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-medium"
          >
            <option value="sm">Cỡ chữ: Nhỏ</option>
            <option value="md">Cỡ chữ: Chuẩn</option>
            <option value="lg">Cỡ chữ: Lớn (WCAG)</option>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
            className="min-h-[34px] min-w-[34px] px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 inline-flex items-center gap-1 font-medium"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const ScreenDirectoryGrid: React.FC<{
  activeScreenId: string;
  onSelectScreen: (id: string) => void;
}> = ({activeScreenId, onSelectScreen}) => {
  const [batchFilter, setBatchFilter] = useState<'ALL' | 'D1' | 'D2' | 'D3'>('ALL');
  const filtered = SCREENS.filter((s) => (batchFilter === 'ALL' ? true : s.batch === batchFilter));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Danh mục 37 Màn hình Bắt buộc (SCR-01 đến SCR-37)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Khớp 100% mục 3 Hồ sơ giao việc số 01. Nhấn vào bất kỳ màn hình nào để mở thiết kế tương tác trong UI Shell.
          </p>
        </div>

        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {(['ALL', 'D1', 'D2', 'D3'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBatchFilter(b)}
              className={`min-h-[38px] px-3 py-1 rounded text-xs font-semibold ${
                batchFilter === b ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              {b === 'ALL' ? 'Cả 37 màn hình' : `Đợt ${b}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((scr) => (
          <button
            key={scr.id}
            type="button"
            onClick={() => onSelectScreen(scr.id)}
            className={`text-left rounded-xl border p-4 transition-colors hover:border-blue-600 ${
              activeScreenId === scr.id
                ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span className="font-bold text-blue-700 dark:text-blue-400">{scr.id}</span>
              <span>Đợt {scr.batch} · {scr.priorityDevices}</span>
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">{scr.title}</div>
            <div className="text-xs text-slate-500 mt-2">
              Vai trò: {scr.roles === 'ALL' ? 'Mọi vai trò' : scr.roles.join(', ')}
            </div>
            <div className="text-[11px] font-mono text-slate-500 mt-1 truncate">
              Mã: {scr.featureCodes.length > 0 ? scr.featureCodes.join(', ') : 'Không'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const PrototypeFlowsView: React.FC<{
  isDefaultDeveloping: boolean;
  onEnableDemoLive: () => void;
  onJumpStep: (screenId: string) => void;
}> = ({isDefaultDeveloping, onEnableDemoLive, onJumpStep}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            8 Luồng Prototype Chính (F1 đến F8)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Chạy trọn 8 luồng bằng dữ liệu mẫu hợp lệ OpenAPI (Hồ sơ 01 §4 & §9.3).
          </p>
        </div>
        {isDefaultDeveloping && (
          <button
            type="button"
            onClick={onEnableDemoLive}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
          >
            Chuyển JSON sang LIVE (Chạy thử F1–F8 không sửa mã)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {PROTOTYPE_FLOWS.map((flow) => (
          <div key={flow.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                {flow.id} · Đợt {flow.batch}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{flow.title}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{flow.description}</p>
            <div className="space-y-2 pt-2">
              {flow.steps.map((st) => (
                <button
                  key={st.stepNumber}
                  type="button"
                  onClick={() => onJumpStep(st.screenId)}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-600 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold">
                      Bước {st.stepNumber}: {st.label} <span className="font-mono text-blue-700 dark:text-blue-400">({st.screenId})</span>
                    </div>
                    <div className="text-slate-500 mt-0.5">{st.hint}</div>
                  </div>
                  <PlayCircle className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MobileBottomNav: React.FC<{
  activeScreenId: string;
  onSelectScreen: (id: string) => void;
  onOpenMenu: () => void;
}> = ({activeScreenId, onSelectScreen, onOpenMenu}) => {
  const items = [
    {id: 'SCR-02', label: 'Tổng quan', Icon: LayoutGrid},
    {id: 'SCR-03', label: 'Cảnh báo', Icon: ShieldAlert},
    {id: 'SCR-06', label: 'Nhận ca', Icon: ClipboardCheck},
    {id: 'SCR-09', label: 'Báo sự việc', Icon: AlertTriangle},
    {id: 'SCR-37', label: 'Thông báo', Icon: Bell},
  ];

  return (
    <nav
      aria-label="Thanh điều hướng nhanh một tay"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 h-16 px-1 grid grid-cols-6 items-center"
    >
      {items.map(({id, label, Icon}) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelectScreen(id)}
          className={`min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium ${
            activeScreenId === id
              ? 'text-blue-700 dark:text-blue-400 font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
          <span className="truncate max-w-full px-0.5">{label}</span>
        </button>
      ))}
      <button
        type="button"
        onClick={onOpenMenu}
        className="min-h-[44px] flex flex-col items-center justify-center text-[10px] font-medium text-slate-600 dark:text-slate-400"
      >
        <LayoutGrid className="w-5 h-5 mb-0.5" aria-hidden="true" />
        <span>37 MH</span>
      </button>
    </nav>
  );
};

export const OfflineBlockingOverlay: React.FC<{isOnline: boolean}> = ({isOnline}) => {
  if (isOnline) return null;
  return (
    <div
      role="alert"
      className="fixed inset-0 z-50 bg-slate-950/95 text-white flex flex-col items-center justify-center p-6 text-center"
    >
      <WifiOff className="w-12 h-12 text-amber-400 mb-4" aria-hidden="true" />
      <h2 className="text-xl font-bold">Mất kết nối mạng (Ngoại tuyến)</h2>
      <p className="text-sm text-slate-300 mt-2 max-w-md">
        Theo nguyên tắc bảo mật và vận hành, giao diện không hiển thị dữ liệu cũ như thể đang trực tiếp. Vui lòng kiểm tra kết nối mạng trường học.
      </p>
    </div>
  );
};
