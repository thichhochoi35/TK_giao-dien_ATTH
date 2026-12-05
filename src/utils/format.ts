import {
  AlertLevel,
  AlertState,
  CameraState,
  CaseState,
  Des05PreviewState,
  FeatureStatus,
  SignalMode,
  VerifyResult,
  ZoneState,
} from '../types/contract';

/**
 * Formats ISO timestamp into strict Vietnamese standard: dd/MM/yyyy HH:mm:ss (+07:00)
 */
export function formatVnDateTime(isoOrDate: string | Date, includeTz = true): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) {
    return 'Chưa có dữ liệu';
  }
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const base = `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')}`;
  return includeTz ? `${base} +07:00` : base;
}

export function formatCountdown(secondsRemaining: number): string {
  if (secondsRemaining <= 0) {
    const overdue = Math.abs(secondsRemaining);
    const m = Math.floor(overdue / 60);
    const s = overdue % 60;
    return `Quá hạn ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  const m = Math.floor(secondsRemaining / 60);
  const s = secondsRemaining % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Strict mapping of system monitoring states per Spec 1.3 & 7.1.
 */
export function getCameraStateLabel(state: CameraState, isMock = false): string {
  // Hồ sơ 00 §9.5: dữ liệu mẫu KHÔNG BAO GIỜ hiển thị như hệ thống đang giám sát thật.
  if (isMock) {
    return state === 'ONLINE' || state === 'UNKNOWN'
      ? 'Chưa kết nối (dữ liệu mẫu)'
      : `${getCameraStateLabel(state)} (dữ liệu mẫu)`;
  }
  switch (state) {
    case 'ONLINE':
      return 'Đang giám sát';
    case 'RECONNECTING':
      return 'Giám sát suy giảm (Đang nối lại)';
    case 'OFFLINE':
      return 'Mất khả năng giám sát';
    case 'DEGRADED':
      return 'Giám sát suy giảm';
    case 'MAINTENANCE':
      return 'Đang bảo trì';
    case 'UNKNOWN':
    default:
      return 'Chưa có dữ liệu';
  }
}

export function getZoneStateLabel(state: ZoneState, isMock = false): string {
  if (isMock) {
    return state === 'MONITORED' || state === 'UNKNOWN'
      ? 'Chưa kết nối (dữ liệu mẫu)'
      : `${getZoneStateLabel(state)} (dữ liệu mẫu)`;
  }
  switch (state) {
    case 'MONITORED':
      return 'Đang giám sát';
    case 'PARTIAL':
    case 'DEGRADED':
      return 'Giám sát suy giảm';
    case 'NOT_MONITORED':
      return 'Mất khả năng giám sát';
    case 'MAINTENANCE':
      return 'Đang bảo trì';
    case 'UNKNOWN':
    default:
      return 'Chưa có dữ liệu';
  }
}

export function getFeatureStatusLabel(status: FeatureStatus): string {
  switch (status) {
    case 'DEVELOPING':
      return 'Đang phát triển';
    case 'READY_FOR_TEST':
      return 'Thử nghiệm';
    case 'ACCEPTED':
      return 'Đã nghiệm thu';
    case 'LIVE':
      return 'Đang vận hành';
    case 'LOCKED':
      return 'Tạm khóa';
  }
}

export function getAlertLevelMeta(level: AlertLevel): {
  label: string;
  shortLabel: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  audioSpec: string;
} {
  switch (level) {
    case 1:
      return {
        label: 'Mức 1 · Khẩn cấp',
        shortLabel: 'Mức 1',
        bgClass: 'bg-red-600 text-white',
        borderClass: 'border-red-600 dark:border-red-500',
        textClass: 'text-red-700 dark:text-red-400',
        audioSpec: 'Còi báo 880/660Hz lặp liên tục đến khi tiếp nhận',
      };
    case 2:
      return {
        label: 'Mức 2 · Cao',
        shortLabel: 'Mức 2',
        bgClass: 'bg-orange-600 text-white',
        borderClass: 'border-orange-600 dark:border-orange-500',
        textClass: 'text-orange-700 dark:text-orange-400',
        audioSpec: 'Chuông kép 740/587Hz nhịp nhanh',
      };
    case 3:
      return {
        label: 'Mức 3 · Trung bình',
        shortLabel: 'Mức 3',
        bgClass: 'bg-amber-600 text-white',
        borderClass: 'border-amber-600 dark:border-amber-500',
        textClass: 'text-amber-700 dark:text-amber-400',
        audioSpec: 'Âm báo đơn 587Hz',
      };
    case 4:
    default:
      return {
        label: 'Mức 4 · Thấp',
        shortLabel: 'Mức 4',
        bgClass: 'bg-sky-700 text-white',
        borderClass: 'border-sky-600 dark:border-sky-500',
        textClass: 'text-sky-700 dark:text-sky-400',
        audioSpec: 'Âm nhắc nhẹ 440Hz',
      };
  }
}

export function getAlertStateLabel(state: AlertState): string {
  const map: Record<AlertState, string> = {
    NEW: 'Mới phát hiện',
    NOTIFIED: 'Đã gửi thông báo',
    ESCALATED: 'Đang leo thang',
    ESCALATION_EXHAUSTED: 'Quá hạn toàn chuỗi (ESCALATION_EXHAUSTED)',
    SNOOZED: 'Đang tạm hoãn',
    ACKNOWLEDGED: 'Đã tiếp nhận',
    VERIFYING: 'Đang xác minh',
    VERIFIED: 'Đã xác minh',
    CASE_LINKED: 'Đã gắn vụ việc',
    CLOSED: 'Đã đóng',
  };
  return map[state];
}

export function getVerifyResultLabel(res: VerifyResult): string {
  const map: Record<VerifyResult, string> = {
    CONFIRMED: 'Xác nhận sự việc (CONFIRMED)',
    FALSE_POSITIVE: 'Báo động nhầm (FALSE_POSITIVE)',
    INCONCLUSIVE: 'Chưa đủ kết luận (INCONCLUSIVE)',
    NEED_ONSITE_CHECK: 'Cần kiểm tra thực địa (NEED_ONSITE_CHECK)',
    DUPLICATE: 'Trùng lặp cảnh báo (DUPLICATE)',
  };
  return map[res];
}

export function getCaseStateLabel(state: CaseState): string {
  const map: Record<CaseState, string> = {
    OPEN: 'Mới mở (OPEN)',
    IN_PROGRESS: 'Đang xử lý (IN_PROGRESS)',
    WAITING: 'Chờ bổ sung (WAITING)',
    CLOSED: 'Đã đóng (CLOSED)',
    REOPENED: 'Mở lại (REOPENED)',
    CANCELLED: 'Đã hủy (CANCELLED)',
  };
  return map[state];
}

export function getSignalModeLabel(mode: SignalMode): string {
  switch (mode) {
    case 'OFF':
      return 'OFF · Tắt';
    case 'SHADOW':
      return 'SHADOW · Thử nghiệm ngầm';
    case 'ALERT_LOW':
      return 'ALERT_LOW · Cảnh báo ngưỡng thấp';
    case 'ALERT_FULL':
      return 'ALERT_FULL · Cảnh báo đầy đủ';
  }
}

export function getDes05StateLabel(state: Des05PreviewState): string {
  const map: Record<Des05PreviewState, string> = {
    REGISTRY_DEFAULT: 'Theo Sổ đăng ký (feature-status.json)',
    LOADING: 'Đang tải dữ liệu',
    EMPTY: 'Trạng thái rỗng',
    ERROR: 'Lỗi dịch vụ / tải dữ liệu',
    SSE_DISCONNECTED: 'Mất kết nối thời gian thực (>30s)',
    DEGRADED: 'Giám sát suy giảm',
    SHADOW_MODE: 'Chế độ SHADOW (Thử nghiệm)',
    DEVELOPING: 'Đang phát triển (Chưa bàn giao)',
    FORBIDDEN: 'Không đủ quyền (HTTP 403)',
    OVERDUE: 'Cảnh báo quá hạn (ESCALATION_EXHAUSTED)',
    MAINTENANCE: 'Đang bảo trì hệ thống',
  };
  return map[state];
}

let activeAudioCtx: AudioContext | null = null;
let loopInterval: number | null = null;

export function playAlertTone(level: AlertLevel, loop = false): void {
  stopAlertTone();
  const playOnce = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return;
      if (!activeAudioCtx) {
        activeAudioCtx = new AudioCtx();
      }
      const ctx = activeAudioCtx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (level === 1) {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(660, now + 0.18);
        osc.frequency.setValueAtTime(880, now + 0.36);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.68);
      } else if (level === 2) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.setValueAtTime(587, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.48);
      } else if (level === 3) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.38);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch {
      // Fallback to WAV asset if Web Audio API blocked before interaction
      const audio = new Audio(`/audio/alert-level-${level}.wav`);
      audio.volume = 0.4;
      void audio.play().catch(() => {});
    }
  };

  playOnce();
  if (loop) {
    loopInterval = window.setInterval(playOnce, 1400);
  }
}

export function stopAlertTone(): void {
  if (loopInterval !== null) {
    window.clearInterval(loopInterval);
    loopInterval = null;
  }
}
