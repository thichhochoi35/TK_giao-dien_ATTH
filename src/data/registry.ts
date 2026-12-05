import {FeatureEntry, FeatureStatusDocument} from '../types/contract';
import {REGISTRY_CATALOG} from './registry.catalog';

// Danh mục chức năng được TỰ SINH từ Sổ đăng ký chuẩn (scripts/gen_registry.py).
export {REGISTRY_CATALOG};
export type {RegistrySeed} from './registry.catalog';

export const DEFAULT_FEATURE_STATUS_DOC: FeatureStatusDocument = {
  version: '1.0',
  generated_at: '2026-12-02T09:00:00+07:00',
  build: 'ui-v1.0.0-shell',
  features: REGISTRY_CATALOG.map(
    (item): FeatureEntry => ({
      code: item.code,
      name: item.name,
      group: item.group,
      phase: item.phase,
      status: 'DEVELOPING',
      since: null,
      note: '',
    })
  ),
};
