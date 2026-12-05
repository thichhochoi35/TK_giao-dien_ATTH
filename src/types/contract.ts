export type AlertLevel = 1 | 2 | 3 | 4;

export type AlertKind = 'SAFETY' | 'TECHNICAL';

export type AlertState =
  | 'NEW'
  | 'NOTIFIED'
  | 'ESCALATED'
  | 'ESCALATION_EXHAUSTED'
  | 'SNOOZED'
  | 'ACKNOWLEDGED'
  | 'VERIFYING'
  | 'VERIFIED'
  | 'CASE_LINKED'
  | 'CLOSED';

export type VerifyResult =
  | 'CONFIRMED'
  | 'FALSE_POSITIVE'
  | 'INCONCLUSIVE'
  | 'NEED_ONSITE_CHECK'
  | 'DUPLICATE';

export type CaseState =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING'
  | 'CLOSED'
  | 'REOPENED'
  | 'CANCELLED';

export type EventState =
  | 'DETECTED'
  | 'RECORDED_SHADOW'
  | 'LABELED'
  | 'ALERTED'
  | 'MERGED'
  | 'ARCHIVED';

export type CameraState =
  | 'ONLINE'
  | 'RECONNECTING'
  | 'OFFLINE'
  | 'DEGRADED'
  | 'MAINTENANCE'
  | 'UNKNOWN';

export type ZoneState =
  | 'MONITORED'
  | 'PARTIAL'
  | 'DEGRADED'
  | 'NOT_MONITORED'
  | 'MAINTENANCE'
  | 'UNKNOWN';

export type SignalMode = 'OFF' | 'SHADOW' | 'ALERT_LOW' | 'ALERT_FULL';

export type SignalType =
  | 'VID-01' | 'VID-02' | 'VID-03' | 'VID-04' | 'VID-05' | 'VID-06' | 'VID-07' | 'VID-08' | 'VID-09'
  | 'AUD-01' | 'AUD-02' | 'AUD-03' | 'AUD-04' | 'AUD-05' | 'AUD-06' | 'AUD-07';

export type EscalationState = 'S0' | 'S1' | 'S2' | 'S3' | 'S4';

export type Role = 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6' | 'R7';

export type FeatureStatus =
  | 'DEVELOPING'
  | 'READY_FOR_TEST'
  | 'ACCEPTED'
  | 'LIVE'
  | 'LOCKED';

export type FeaturePhase = 'GĐ0' | 'MVP' | 'P1' | 'P2';

export type DeliveryBatch = 'D1' | 'D2' | 'D3';

export type DeviceViewport = 'mobile' | 'tablet' | 'desktop' | 'guardroom';

export type Des05PreviewState =
  | 'REGISTRY_DEFAULT'
  | 'LOADING'
  | 'EMPTY'
  | 'ERROR'
  | 'SSE_DISCONNECTED'
  | 'DEGRADED'
  | 'SHADOW_MODE'
  | 'DEVELOPING'
  | 'FORBIDDEN'
  | 'OVERDUE'
  | 'MAINTENANCE';

export type SseEventName =
  | 'status.camera'
  | 'status.zone'
  | 'status.ai'
  | 'status.system'
  | 'alert.created'
  | 'alert.updated'
  | 'alert.escalated'
  | 'incident.created'
  | 'incident.cleared'
  | 'approval.requested'
  | 'approval.decided'
  | 'feature.status'
  | 'heartbeat';

export interface FeatureEntry {
  code: string;
  name: string;
  group: string;
  phase: FeaturePhase;
  status: FeatureStatus;
  since: string | null;
  note: string;
}

export interface FeatureStatusDocument {
  version: string | number;
  generated_at: string;
  build: string;
  features: FeatureEntry[];
}

export interface ApiEnvelope<T> {
  data: T;
  server_time: string;
  next_cursor?: string | null;
  is_mock: boolean;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  trace_id: string;
  server_time: string;
}

export interface UserAccount {
  id: string;
  display_name: string;
  username: string;
  role: Role;
  role_title: string;
  active: boolean;
  last_login_at: string;
  sessions_count: number;
  is_mock: boolean;
}

export interface ZoneRecord {
  id: string;
  name: string;
  area_type: string;
  zone_state: ZoneState;
  camera_ids: string[];
  roi_polygon_count: number;
  privacy_mask_count: number;
  updated_at: string;
  is_mock: boolean;
}

export interface CameraRecord {
  id: string;
  code: string;
  name: string;
  zone_id: string;
  zone_name: string;
  camera_state: CameraState;
  credential_ref: string;
  rtsp_ref: string;
  fps: number;
  resolution: string;
  clock_drift_ms: number;
  brightness_score: number;
  blur_score: number;
  occlusion_detected: boolean;
  last_qualified_at: string;
  maintenance_note?: string;
  is_mock: boolean;
}

export interface AlertRecord {
  id: string;
  code: string;
  alert_kind: AlertKind;
  alert_level: AlertLevel;
  alert_state: AlertState;
  signal_type: SignalType;
  signal_mode: SignalMode;
  escalation_state: EscalationState;
  zone_id: string;
  zone_name: string;
  camera_id: string;
  camera_name: string;
  detected_at: string;
  ack_deadline_at: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  verify_result?: VerifyResult;
  verify_note?: string;
  risk_explanation: string;
  confidence_band: string;
  evidence_id: string;
  case_id?: string;
  version: number;
  is_mock: boolean;
}

export interface EventRecord {
  id: string;
  code: string;
  event_state: EventState;
  signal_type: SignalType;
  signal_mode: SignalMode;
  zone_name: string;
  camera_id: string;
  occurred_at: string;
  risk_explanation: string;
  escalation_timeline: Array<{
    step: EscalationState;
    at: string;
    target_role: Role;
    outcome: string;
  }>;
  evidence_id: string;
  is_mock: boolean;
}

export interface CaseRecord {
  id: string;
  code: string;
  title: string;
  case_state: CaseState;
  alert_level: AlertLevel;
  zone_name: string;
  source: 'ALERT' | 'MANUAL';
  created_at: string;
  updated_at: string;
  assignee_role: Role;
  assignee_name: string;
  summary: string;
  entries: Array<{
    id: string;
    at: string;
    actor_name: string;
    note: string;
  }>;
  evidence_ids: string[];
  version: number;
  is_mock: boolean;
}

export interface ApprovalItem {
  id: string;
  action_type: 'SIGNAL_MODE_CHANGE' | 'EVIDENCE_DOWNLOAD' | 'PRIVACY_MASK_EDIT' | 'RULE_THRESHOLD_CHANGE' | 'KEYWORD_LIST_EDIT';
  action_label: string;
  target_ref: string;
  requested_by: string;
  requested_role: Role;
  requested_at: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  first_approver?: string;
  second_approver?: string;
  decided_at?: string;
  is_mock: boolean;
}

export interface SignalConfigRecord {
  signal_type: SignalType;
  title: string;
  category: 'VIDEO' | 'AUDIO';
  signal_mode: SignalMode;
  model_version: string;
  threshold: number;
  pending_approval_id?: string;
  is_mock: boolean;
}

export interface TechnicalIncidentRecord {
  id: string;
  code: string;
  component: string;
  severity: 'S1' | 'S2' | 'S3';
  state: 'OPEN' | 'MITIGATING' | 'RESOLVED';
  description: string;
  started_at: string;
  resolved_at?: string;
  is_mock: boolean;
}

export interface DrillRecord {
  id: string;
  code: string;
  title: string;
  scenario: string;
  state: 'SCHEDULED' | 'RUNNING' | 'COMPLETED';
  started_at?: string;
  completed_at?: string;
  steps: Array<{
    label: string;
    target_seconds: number;
    actual_seconds: number | null;
    completed: boolean;
  }>;
  is_mock: boolean;
}

export interface DutyShiftRecord {
  id: string;
  shift_name: string;
  date_label: string;
  assignee_name: string;
  role: Role;
  checked_in: boolean;
  audio_permission_granted: boolean;
  push_verified: boolean;
  handover_note: string;
  escalation_order: Array<{step: EscalationState; role: Role; wait_seconds: number}>;
  is_mock: boolean;
}

export interface LabelingTaskRecord {
  id: string;
  event_id: string;
  signal_type: SignalType;
  signal_mode: SignalMode;
  zone_name: string;
  captured_at: string;
  status: 'PENDING' | 'LABELED' | 'MISSED_REPORTED';
  assigned_label?: string;
  is_mock: boolean;
}

export interface AuditLogRecord {
  id: string;
  at: string;
  actor: string;
  role: Role;
  action: string;
  target: string;
  trace_id: string;
  is_mock: boolean;
}

export interface DownloadRequestRecord {
  id: string;
  evidence_id: string;
  case_or_alert_ref: string;
  reason: string;
  requested_by: string;
  requested_at: string;
  approval_status: 'PENDING_SECOND_APPROVAL' | 'APPROVED' | 'REJECTED';
  watermark_preview: string;
  is_mock: boolean;
}
