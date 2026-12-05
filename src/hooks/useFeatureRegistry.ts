import {useCallback, useEffect, useMemo, useState} from 'react';
import {DEFAULT_FEATURE_STATUS_DOC, REGISTRY_CATALOG} from '../data/registry';
import {FeatureEntry, FeatureStatus, FeatureStatusDocument} from '../types/contract';

const FEATURE_EVENT_NAME = 'feature.status';

export type RegistryPresetId =
  | 'DEFAULT_DEVELOPING'
  | 'GD0_TEST'
  | 'ALL_LIVE_DEMO'
  | 'MIXED_5_STATES';

export function buildPresetFeatureDoc(preset: RegistryPresetId): FeatureStatusDocument {
  const base = structuredClone(DEFAULT_FEATURE_STATUS_DOC);
  const nowDate = '2026-12-02';
  if (preset === 'DEFAULT_DEVELOPING') {
    return base;
  }
  if (preset === 'GD0_TEST') {
    base.build = 'rel-20261202-gd0';
    base.features = base.features.map((f) =>
      f.phase === 'GĐ0'
        ? {...f, status: 'READY_FOR_TEST', since: nowDate, note: 'Đã bàn giao GĐ0 — chờ Kiểm thử'}
        : f
    );
    return base;
  }
  if (preset === 'ALL_LIVE_DEMO') {
    base.build = 'rel-20261202-demo-live';
    base.features = base.features.map((f) => ({
      ...f,
      status: 'LIVE',
      since: nowDate,
      note: 'Mô phỏng trạng thái LIVE bằng JSON để chạy trọn 8 luồng F1–F8',
    }));
    return base;
  }
  // MIXED_5_STATES: showcases all 5 states simultaneously without editing code
  base.build = 'rel-20261202-mixed';
  const statuses: FeatureStatus[] = ['DEVELOPING', 'READY_FOR_TEST', 'ACCEPTED', 'LIVE', 'LOCKED'];
  base.features = base.features.map((f, idx) => {
    const st = statuses[idx % statuses.length];
    return {
      ...f,
      status: st,
      since: nowDate,
      note: st === 'LOCKED' ? 'Tạm khóa kiểm tra lỗi S1 giả lập' : `Trạng thái ${st} từ JSON`,
    };
  });
  return base;
}

const VALID_STATUSES: FeatureStatus[] = ['DEVELOPING', 'READY_FOR_TEST', 'ACCEPTED', 'LIVE', 'LOCKED'];

/**
 * Làm sạch tài liệu trạng thái (Hồ sơ 00 §5.3 quy tắc 6): trạng thái không nhận ra → DEVELOPING;
 * bỏ mục không có mã. Một giá trị lạ không bao giờ được làm chức năng trông như đang chạy.
 */
export function sanitizeFeatureDoc(input: FeatureStatusDocument): FeatureStatusDocument {
  const features = (Array.isArray(input.features) ? input.features : [])
    .filter((f) => f && typeof f.code === 'string' && f.code.length > 0)
    .map((f) => ({
      ...f,
      status: VALID_STATUSES.includes(f.status) ? f.status : ('DEVELOPING' as FeatureStatus),
    }));
  return {...input, features};
}

export function useFeatureRegistry() {
  const [doc, setDoc] = useState<FeatureStatusDocument>(DEFAULT_FEATURE_STATUS_DOC);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toISOString());
  const [hasLocalJsonOverride, setHasLocalJsonOverride] = useState(false);

  const loadFromDisk = useCallback(async () => {
    if (hasLocalJsonOverride) return;
    try {
      const res = await fetch('/feature-status.json', {cache: 'no-store'});
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const parsed = (await res.json()) as FeatureStatusDocument;
      if (!parsed || !Array.isArray(parsed.features)) {
        throw new Error('Định dạng feature-status.json không hợp lệ');
      }
      setDoc(sanitizeFeatureDoc(parsed));
      setLoadError(null);
      setLastSyncedAt(new Date().toISOString());
    } catch {
      // Hồ sơ 01 §6: Không xác định hoặc không tải được feature-status thì coi toàn bộ là DEVELOPING.
      setDoc(DEFAULT_FEATURE_STATUS_DOC);
      setLoadError('Không đọc được feature-status.json — tự động đưa toàn bộ về DEVELOPING.');
      setLastSyncedAt(new Date().toISOString());
    }
  }, [hasLocalJsonOverride]);

  useEffect(() => {
    void loadFromDisk();
    // Hồ sơ 01 §6: Tải feature-status khi khởi động, mỗi 60 giây và khi nhận sự kiện feature.status.
    const timer = window.setInterval(() => {
      void loadFromDisk();
    }, 60000);

    const onFeatureEvent = (ev: Event) => {
      const custom = ev as CustomEvent<FeatureStatusDocument | undefined>;
      if (custom.detail && Array.isArray(custom.detail.features)) {
        setDoc(sanitizeFeatureDoc(custom.detail));
        setLastSyncedAt(new Date().toISOString());
      } else {
        void loadFromDisk();
      }
    };

    window.addEventListener(FEATURE_EVENT_NAME, onFeatureEvent);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(FEATURE_EVENT_NAME, onFeatureEvent);
    };
  }, [loadFromDisk]);

  const statusMap = useMemo(() => {
    const map = new Map<string, FeatureEntry>();
    for (const seed of REGISTRY_CATALOG) {
      map.set(seed.code, {
        code: seed.code,
        name: seed.name,
        group: seed.group,
        phase: seed.phase,
        status: 'DEVELOPING',
        since: '2026-12-02',
        note: 'Mặc định Đang phát triển',
      });
    }
    for (const entry of doc.features) {
      map.set(entry.code, entry);
    }
    return map;
  }, [doc]);

  const getFeature = useCallback(
    (code: string): FeatureEntry => {
      return (
        statusMap.get(code) ?? {
          code,
          name: code,
          group: code.split('-')[0] || 'OTHER',
          phase: 'GĐ0',
          status: 'DEVELOPING',
          since: '2026-12-02',
          note: 'Không rõ trạng thái — coi là Đang phát triển',
        }
      );
    },
    [statusMap]
  );

  const getScreenAggregateStatus = useCallback(
    (codes: string[]): {hasDeveloping: boolean; hasLocked: boolean; hasReadyForTest: boolean; safetyDisabled: boolean; entries: FeatureEntry[]} => {
      const entries = codes.filter((c) => c !== 'feature-status').map((c) => getFeature(c));
      const hasDeveloping = entries.some((e) => e.status === 'DEVELOPING');
      const hasLocked = entries.some((e) => e.status === 'LOCKED');
      const hasReadyForTest = entries.some((e) => e.status === 'READY_FOR_TEST');
      const safetyCodes = ['ALT-01', 'ALT-04', 'ALT-06', 'VER-01', 'DASH-02'];
      const safetyDisabled = safetyCodes.some((sc) => getFeature(sc).status !== 'LIVE');
      return {hasDeveloping, hasLocked, hasReadyForTest, safetyDisabled, entries};
    },
    [getFeature]
  );

  const applyJsonDocument = useCallback((nextDoc: FeatureStatusDocument) => {
    setHasLocalJsonOverride(true);
    setDoc(sanitizeFeatureDoc(nextDoc));
    setLoadError(null);
    setLastSyncedAt(new Date().toISOString());
    window.dispatchEvent(new CustomEvent(FEATURE_EVENT_NAME, {detail: nextDoc}));
  }, []);

  const applyPreset = useCallback(
    (preset: RegistryPresetId) => {
      if (preset === 'DEFAULT_DEVELOPING') {
        setHasLocalJsonOverride(false);
        const def = buildPresetFeatureDoc('DEFAULT_DEVELOPING');
        setDoc(def);
        setLastSyncedAt(new Date().toISOString());
        window.dispatchEvent(new CustomEvent(FEATURE_EVENT_NAME, {detail: def}));
        return;
      }
      applyJsonDocument(buildPresetFeatureDoc(preset));
    },
    [applyJsonDocument]
  );

  const counts = useMemo(() => {
    const res: Record<FeatureStatus, number> = {
      DEVELOPING: 0,
      READY_FOR_TEST: 0,
      ACCEPTED: 0,
      LIVE: 0,
      LOCKED: 0,
    };
    for (const item of statusMap.values()) {
      res[item.status] += 1;
    }
    return res;
  }, [statusMap]);

  return {
    doc,
    statusMap,
    counts,
    loadError,
    lastSyncedAt,
    hasLocalJsonOverride,
    getFeature,
    getScreenAggregateStatus,
    applyJsonDocument,
    applyPreset,
    reloadFromDisk: () => {
      setHasLocalJsonOverride(false);
      void loadFromDisk();
    },
  };
}
