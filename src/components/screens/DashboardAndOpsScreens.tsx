import React, {useEffect, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import {
  AlertLevelIndicator,
  FeatureActionButton,
  SyntheticVideoCanvas,
} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {makeIdempotencyKey} from '../../api/client';
import {VerifyResult} from '../../types/contract';
import {
  formatCountdown,
  formatVnDateTime,
  getAlertLevelMeta,
  getAlertStateLabel,
  getCameraStateLabel,
  getSignalModeLabel,
  getZoneStateLabel,
  playAlertTone,
  stopAlertTone,
} from '../../utils/format';

export const Screen02Dashboard: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fDash = ctx.getFeature('DASH-01');
  const fAlerts = ctx.getFeature('DASH-02');
  const isDisconnected = ctx.isSseDisconnected || fDash.status === 'DEVELOPING';
  const isGuardroom = ctx.viewport === 'guardroom';

  const brokenCameras = ctx.cameras.filter(
    (c) => c.camera_state === 'OFFLINE' || c.camera_state === 'DEGRADED' || c.camera_state === 'RECONNECTING'
  );
  const openAlerts = ctx.alerts.filter((a) => a.alert_state !== 'CLOSED');

  const overallSystemLabel = isDisconnected
    ? ctx.isSseDisconnected
      ? 'Không rõ (Mất kết nối thời gian thực)'
      : 'Chưa kết nối'
    : ctx.apiClient.mode === 'MOCK'
      ? brokenCameras.length > 0 || ctx.des05State === 'DEGRADED'
        ? 'Giám sát suy giảm (dữ liệu mẫu)'
        : 'Chưa kết nối (dữ liệu mẫu)'
      : brokenCameras.length > 0 || ctx.des05State === 'DEGRADED'
        ? 'Giám sát suy giảm'
        : 'Đang giám sát';

  return (
    <div className="space-y-6">
      {/* Top Status Strip — strictly uses allowed Spec 7.1 monitoring labels */}
      <div
        className={`grid grid-cols-1 ${
          isGuardroom ? 'lg:grid-cols-3 gap-6' : 'sm:grid-cols-2 lg:grid-cols-4 gap-4'
        }`}
      >
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Trạng thái hệ thống tổng thể
          </div>
          <div className={`mt-1 font-bold ${isGuardroom ? 'text-2xl' : 'text-lg'} ${
            isDisconnected
              ? 'text-slate-600 dark:text-slate-300'
              : brokenCameras.length > 0
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400'
          }`}>
            {overallSystemLabel}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            {isDisconnected ? 'Chưa kết nối dịch vụ thật' : 'Khu vực đang giám sát theo ca'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Cảnh báo đang mở (Tách riêng kỹ thuật)
          </div>
          <div className={`mt-1 font-bold tabular-nums ${isGuardroom ? 'text-3xl text-red-400' : 'text-2xl text-red-600 dark:text-red-400'}`}>
            {openAlerts.length} cảnh báo
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Mức 1: {openAlerts.filter((a) => a.alert_level === 1).length} · Mức 2: {openAlerts.filter((a) => a.alert_level === 2).length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sự cố kỹ thuật & Camera lỗi (Luôn nổi bật)
          </div>
          <div className={`mt-1 font-bold tabular-nums ${isGuardroom ? 'text-3xl text-amber-400' : 'text-2xl text-amber-700 dark:text-amber-400'}`}>
            {isDisconnected ? 'Chưa rõ' : `${brokenCameras.length} camera suy giảm/mất`}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {ctx.incidents.filter((i) => i.state !== 'RESOLVED').length} sự cố kỹ thuật đang mở
          </div>
        </div>

        {!isGuardroom && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Ca trực hiện hành (DASH-06)
            </div>
            <div className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {ctx.dutyShift.assignee_name} ({ctx.dutyShift.role})
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {ctx.dutyShift.checked_in ? 'Đã nhận ca trực' : 'Chưa bấm nhận ca (SCR-06)'}
            </div>
          </div>
        )}
      </div>

      {/* Prominent Camera & Technical Failures NEVER hidden by healthy cameras (Hồ sơ 01 §5.3) */}
      <section className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            Lỗi Camera, AI & Hạ tầng nổi bật (Tách riêng cảnh báo khẩn cấp)
          </h2>
          <button
            type="button"
            onClick={() => ctx.navigateScreen('SCR-29')}
            className="text-xs font-semibold text-amber-900 dark:text-amber-200 underline"
          >
            Mở Sự cố kỹ thuật (SCR-29)
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {brokenCameras.map((cam) => (
            <div
              key={cam.id}
              className="rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 p-3 flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">
                  {cam.code} · {cam.zone_name}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {isDisconnected ? 'Chưa kết nối (UNKNOWN)' : getCameraStateLabel(cam.camera_state, ctx.apiClient.mode === 'MOCK')} — {cam.maintenance_note}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  ctx.setSelectedCameraId(cam.id);
                  ctx.navigateScreen('SCR-13');
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold shrink-0"
              >
                Kiểm tra
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Priority Alerts + Zone Coverage Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Cảnh báo ưu tiên cao (DASH-03)
            </h2>
            <FeatureActionButton
              feature={fAlerts}
              variant="secondary"
              onClick={() => ctx.navigateScreen('SCR-03')}
            >
              Mở Trung tâm cảnh báo
            </FeatureActionButton>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {openAlerts.map((alert) => (
              <div key={alert.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <AlertLevelIndicator level={alert.alert_level} />
                    <span className="font-mono text-xs font-semibold text-slate-500">{alert.code}</span>
                    <span className="text-xs text-slate-500">· {alert.escalation_state}</span>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      · {getAlertStateLabel(alert.alert_state)}
                    </span>
                  </div>
                  <p className={`text-slate-800 dark:text-slate-200 ${isGuardroom ? 'text-xl font-semibold' : 'text-sm'}`}>
                    {alert.zone_name} — {alert.risk_explanation}
                  </p>
                  <div className="text-xs font-mono text-slate-500 tabular-nums">
                    Phát hiện: {formatVnDateTime(alert.detected_at)} · Tín hiệu: {alert.signal_type} ({alert.signal_mode})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    ctx.setSelectedAlertId(alert.id);
                    ctx.navigateScreen(alert.alert_level === 1 || alert.alert_state === 'ESCALATION_EXHAUSTED' ? 'SCR-05' : 'SCR-04');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 shrink-0"
                >
                  Xử lý ngay
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Trạng thái khu vực (DASH-01)
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {ctx.zones.map((z) => (
              <div key={z.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{z.name}</div>
                  <div className="text-xs text-slate-500">{z.area_type} · {z.camera_ids.length} camera</div>
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {isDisconnected ? 'Chưa kết nối' : getZoneStateLabel(z.zone_state, ctx.apiClient.mode === 'MOCK')}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const Screen03AlertCenter: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fList = ctx.getFeature('ALT-01');
  const fAck = ctx.getFeature('ALT-04');
  const fSnooze = ctx.getFeature('ALT-09');
  const [filterLevel, setFilterLevel] = useState<'ALL' | 1 | 2 | 3 | 4>('ALL');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const isGuardroom = ctx.viewport === 'guardroom';

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const filtered = ctx.alerts.filter((a) => (filterLevel === 'ALL' ? true : a.alert_level === filterLevel));

  const handleOneTapAck = async (alertId: string) => {
    await ctx.apiClient.ackAlert(alertId, `${ctx.viewerName} (${ctx.role})`, makeIdempotencyKey('ack'));
    stopAlertTone();
    await ctx.refreshData();
    ctx.pushToast('Đã tiếp nhận cảnh báo bằng 1 chạm (Luồng F1/F2).');
  };

  const handleSnooze = async (alertId: string) => {
    await ctx.apiClient.snoozeAlert(alertId, 'Đang kiểm tra trực tiếp tại hiện trường', makeIdempotencyKey('snz'));
    await ctx.refreshData();
    ctx.pushToast('Đã tạm hoãn cảnh báo kèm lý do.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {(['ALL', 1, 2, 3, 4] as const).map((lvl) => (
            <button
              key={String(lvl)}
              type="button"
              onClick={() => setFilterLevel(lvl)}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                filterLevel === lvl
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lvl === 'ALL' ? 'Tất cả mức' : `Mức ${lvl}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => ctx.navigateScreen('SCR-05')}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
          >
            Xem Báo động Toàn màn hình (SCR-05)
          </button>
        </div>
      </div>

      {fList.status === 'DEVELOPING' && (
        <div className="text-xs text-slate-500">
          Danh sách hiển thị dữ liệu mẫu ở chế độ thiết kế (ALT-01 đang Đang phát triển).
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((alert) => {
          const deadlineMs = new Date(alert.ack_deadline_at).getTime();
          const secLeft =
            ctx.des05State === 'OVERDUE'
              ? -145
              : Math.floor((deadlineMs - nowMs) / 1000);
          const meta = getAlertLevelMeta(alert.alert_level);

          return (
            <article
              key={alert.id}
              className={`rounded-xl border ${meta.borderClass} bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <AlertLevelIndicator level={alert.alert_level} />
                  <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                    {alert.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    · Leo thang: {alert.escalation_state}
                  </span>
                  <span className="text-xs text-slate-500">· {getSignalModeLabel(alert.signal_mode)}</span>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums text-red-700 dark:text-red-400">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{alert.alert_state === 'ACKNOWLEDGED' || alert.alert_state === 'CLOSED' ? getAlertStateLabel(alert.alert_state) : formatCountdown(secLeft)}</span>
                </div>
              </div>

              <div>
                <h3 className={`font-bold text-slate-900 dark:text-white ${isGuardroom ? 'text-2xl' : 'text-base'}`}>
                  {alert.zone_name} · {alert.camera_name}
                </h3>
                <p className={`text-slate-700 dark:text-slate-300 mt-1 ${isGuardroom ? 'text-lg' : 'text-sm'}`}>
                  {alert.risk_explanation}
                </p>
                <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                  Phát hiện: {formatVnDateTime(alert.detected_at)} · Ngưỡng: {alert.confidence_band}
                </div>
              </div>

              {!isGuardroom && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <FeatureActionButton
                    feature={fAck}
                    variant="danger"
                    onClick={() => void handleOneTapAck(alert.id)}
                  >
                    Tiếp nhận 1 chạm
                  </FeatureActionButton>

                  <button
                    type="button"
                    onClick={() => {
                      ctx.setSelectedAlertId(alert.id);
                      ctx.navigateScreen('SCR-04');
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 inline-flex items-center gap-1.5"
                  >
                    Mở xác minh (≤3 thao tác)
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <FeatureActionButton
                    feature={fSnooze}
                    variant="secondary"
                    onClick={() => void handleSnooze(alert.id)}
                  >
                    Tạm hoãn
                  </FeatureActionButton>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const Screen04AlertVerify: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const alert = ctx.alerts.find((a) => a.id === ctx.selectedAlertId) ?? ctx.alerts[0];
  const fAck = ctx.getFeature('ALT-04');
  const fVerify = ctx.getFeature('VER-05');
  const [selectedResult, setSelectedResult] = useState<VerifyResult>('CONFIRMED');
  const [note, setNote] = useState('Đã quan sát clip bằng chứng và điều phối kiểm tra khu vực (nghi ngờ va chạm, không ghi danh tính).');
  const [createCase, setCreateCase] = useState(true);
  const [tapCount, setTapCount] = useState(0);

  if (!alert) return null;

  const handleQuickVerify = async (res: VerifyResult) => {
    setSelectedResult(res);
    setTapCount((t) => Math.min(3, t + 1));
    await ctx.apiClient.verifyAlert(alert.id, res, note, createCase, makeIdempotencyKey('ver'));
    await ctx.refreshData();
    ctx.pushToast(`Đã xác minh ${res}${createCase ? ' và tạo hồ sơ vụ việc' : ''}.`);
    if (createCase) {
      ctx.navigateScreen('SCR-08');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertLevelIndicator level={alert.alert_level} />
              <span className="font-mono text-sm font-bold">{alert.code}</span>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Thao tác xác minh: {tapCount}/3 · Tải clip ≤3 giây
            </span>
          </div>

          <SyntheticVideoCanvas
            cameraName={alert.camera_name}
            zoneName={alert.zone_name}
            viewerName={ctx.viewerName}
            viewerRole={ctx.role}
          />

          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-sm space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">
              Giải thích từ Risk Engine (Đặc tả 5.4 — ngôn ngữ trung tính):
            </div>
            <p className="text-slate-700 dark:text-slate-300">{alert.risk_explanation}</p>
            <div className="text-xs font-mono text-slate-500 pt-1">
              Tín hiệu: {alert.signal_type} · Chế độ: {alert.signal_mode} · Độ tin cậy: {alert.confidence_band}
            </div>
          </div>
        </div>
      </div>

      <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Xác minh nhanh (VER-01 đến VER-12)
        </h2>

        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
          <div>Trạng thái hiện tại: <strong>{getAlertStateLabel(alert.alert_state)}</strong></div>
          <div>Bước leo thang: <strong>{alert.escalation_state}</strong></div>
          <div>Thời điểm phát hiện: <span className="font-mono">{formatVnDateTime(alert.detected_at)}</span></div>
        </div>

        <FeatureActionButton
          feature={fAck}
          variant="danger"
          className="w-full"
          onClick={async () => {
            setTapCount(1);
            await ctx.apiClient.ackAlert(alert.id, `${ctx.viewerName} (${ctx.role})`, makeIdempotencyKey('ack'));
            stopAlertTone();
            await ctx.refreshData();
            ctx.pushToast('Bước 1/3: Đã tiếp nhận cảnh báo.');
          }}
        >
          1. Tiếp nhận ngay (1 chạm)
        </FeatureActionButton>

        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block text-xs font-semibold">2. Ghi chú xác minh trung tính (không nêu danh tính)</label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-medium min-h-[36px]">
            <input
              type="checkbox"
              checked={createCase}
              onChange={(e) => setCreateCase(e.target.checked)}
              className="w-4 h-4"
            />
            <span>Tự động mở hồ sơ vụ việc khi xác nhận (VER-09)</span>
          </label>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold">3. Chọn kết quả xác minh:</div>
          {(
            [
              'CONFIRMED',
              'FALSE_POSITIVE',
              'NEED_ONSITE_CHECK',
              'INCONCLUSIVE',
              'DUPLICATE',
            ] as VerifyResult[]
          ).map((res) => (
            <FeatureActionButton
              key={res}
              feature={fVerify}
              variant={res === 'CONFIRMED' ? 'primary' : 'secondary'}
              className="w-full justify-start"
              onClick={() => void handleQuickVerify(res)}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{res}</span>
            </FeatureActionButton>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => ctx.navigateScreen('SCR-34')}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Yêu cầu tải clip bằng chứng (Loại D — SCR-34)
          </button>
          <div className="text-[11px] text-slate-500">Kết quả đã chọn: {selectedResult}</div>
        </div>
      </aside>
    </div>
  );
};

export const Screen05FullScreenAlarm: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const urgentAlert =
    ctx.alerts.find(
      (a) => a.alert_level === 1 || a.alert_state === 'ESCALATION_EXHAUSTED'
    ) ?? ctx.alerts[0];
  const fAck = ctx.getFeature('ALT-04');
  const [sirenActive, setSirenActive] = useState(false);

  useEffect(() => {
    return () => stopAlertTone();
  }, []);

  if (!urgentAlert) return null;

  const toggleSiren = () => {
    if (sirenActive) {
      stopAlertTone();
      setSirenActive(false);
    } else {
      playAlertTone(urgentAlert.alert_level, true);
      setSirenActive(true);
    }
  };

  return (
    <div className="rounded-2xl border-4 border-red-600 bg-red-950 text-white p-6 sm:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-10 h-10 text-red-300 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-red-200">
              BÁO ĐỘNG TOÀN MÀN HÌNH · {urgentAlert.code} · {urgentAlert.alert_state}
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold mt-1">
              {getAlertLevelMeta(urgentAlert.alert_level).label}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSiren}
          className="min-h-[48px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          {sirenActive ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          <span>{sirenActive ? 'Tắt âm mô phỏng' : 'Phát âm báo lặp (ALT-05)'}</span>
        </button>
      </div>

      <div className="rounded-xl bg-black/40 border border-red-400/40 p-5 space-y-2">
        <div className="text-xl sm:text-3xl font-bold">{urgentAlert.zone_name}</div>
        <p className="text-base sm:text-xl text-red-100">{urgentAlert.risk_explanation}</p>
        <div className="text-sm font-mono text-red-200 pt-2 tabular-nums">
          Camera: {urgentAlert.camera_name} · Thời điểm: {formatVnDateTime(urgentAlert.detected_at)} · Bước leo thang: {urgentAlert.escalation_state}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <FeatureActionButton
          feature={fAck}
          variant="primary"
          className="bg-white text-red-950 hover:bg-red-100 text-base px-8 py-4 min-h-[56px]"
          onClick={async () => {
            stopAlertTone();
            setSirenActive(false);
            await ctx.apiClient.ackAlert(
              urgentAlert.id,
              `${ctx.viewerName} (${ctx.role})`,
              makeIdempotencyKey('ack')
            );
            await ctx.refreshData();
            ctx.pushToast('Đã tiếp nhận báo động khẩn cấp! Chuyển sang xác minh.');
            ctx.setSelectedAlertId(urgentAlert.id);
            ctx.navigateScreen('SCR-04');
          }}
        >
          TIẾP NHẬN NGAY (1 CHẠM — DỪNG ÂM BÁO)
        </FeatureActionButton>

        <button
          type="button"
          onClick={() => {
            stopAlertTone();
            setSirenActive(false);
            ctx.setSelectedAlertId(urgentAlert.id);
            ctx.navigateScreen('SCR-04');
          }}
          className="min-h-[56px] px-6 py-3 rounded-xl border border-red-300/50 text-white font-semibold hover:bg-white/10"
        >
          Mở màn hình xác minh (SCR-04)
        </button>
      </div>
    </div>
  );
};
