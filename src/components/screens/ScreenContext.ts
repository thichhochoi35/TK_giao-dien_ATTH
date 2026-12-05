import {ApiClient} from '../../api/client';
import {
  AlertRecord,
  ApprovalItem,
  AuditLogRecord,
  CameraRecord,
  CaseRecord,
  Des05PreviewState,
  DeviceViewport,
  DownloadRequestRecord,
  DrillRecord,
  DutyShiftRecord,
  EventRecord,
  FeatureEntry,
  FeatureStatusDocument,
  LabelingTaskRecord,
  Role,
  SignalConfigRecord,
  TechnicalIncidentRecord,
  UserAccount,
  ZoneRecord,
} from '../../types/contract';
import {RegistryPresetId} from '../../hooks/useFeatureRegistry';

export interface AppShellContext {
  role: Role;
  setRole: (role: Role) => void;
  viewport: DeviceViewport;
  des05State: Des05PreviewState;
  activeScreenId: string;
  navigateScreen: (screenId: string) => void;
  selectedAlertId: string;
  setSelectedAlertId: (id: string) => void;
  selectedCaseId: string;
  setSelectedCaseId: (id: string) => void;
  selectedCameraId: string;
  setSelectedCameraId: (id: string) => void;
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  isSseDisconnected: boolean;
  setSimulatedSseDisconnect: (v: boolean) => void;
  sseLastEventId: string;
  sseSecondsSinceHeartbeat: number;
  reconnectSse: () => void;
  viewerName: string;
  apiClient: ApiClient;
  qldaBackendOpen: boolean;
  setQldaBackendOpen: (v: boolean) => void;
  getFeature: (code: string) => FeatureEntry;
  featureDoc: FeatureStatusDocument;
  featureCounts: Record<string, number>;
  applyPreset: (preset: RegistryPresetId) => void;
  applyJsonDocument: (doc: FeatureStatusDocument) => void;
  reloadFromDisk: () => void;
  // Live state collections from MockClient
  alerts: AlertRecord[];
  cameras: CameraRecord[];
  zones: ZoneRecord[];
  events: EventRecord[];
  cases: CaseRecord[];
  approvals: ApprovalItem[];
  signals: SignalConfigRecord[];
  incidents: TechnicalIncidentRecord[];
  drills: DrillRecord[];
  dutyShift: DutyShiftRecord;
  labelingTasks: LabelingTaskRecord[];
  users: UserAccount[];
  auditLogs: AuditLogRecord[];
  downloadRequests: DownloadRequestRecord[];
  refreshData: () => Promise<void>;
  updateDutyShift: (updater: (prev: DutyShiftRecord) => DutyShiftRecord) => void;
  updateDrills: (updater: (prev: DrillRecord[]) => DrillRecord[]) => void;
  updateLabelingTasks: (updater: (prev: LabelingTaskRecord[]) => LabelingTaskRecord[]) => void;
  pushToast: (msg: string) => void;
}
