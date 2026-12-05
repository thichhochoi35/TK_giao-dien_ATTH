import {APP_ENV, type AppEnv} from '../config';
import {
  MOCK_ALERTS,
  MOCK_APPROVALS,
  MOCK_AUDIT_LOGS,
  MOCK_CAMERAS,
  MOCK_CASES,
  MOCK_DOWNLOAD_REQUESTS,
  MOCK_DRILLS,
  MOCK_DUTY_SHIFT,
  MOCK_EVENTS,
  MOCK_INCIDENTS,
  MOCK_LABELING_TASKS,
  MOCK_SIGNALS,
  MOCK_USERS,
  MOCK_ZONES,
} from '../data/fixtures';
import {
  AlertRecord,
  ApiEnvelope,
  ApiErrorBody,
  ApprovalItem,
  AuditLogRecord,
  CameraRecord,
  CaseRecord,
  CaseState,
  DownloadRequestRecord,
  DrillRecord,
  DutyShiftRecord,
  EventRecord,
  FeatureStatus,
  LabelingTaskRecord,
  SignalConfigRecord,
  SignalMode,
  SignalType,
  TechnicalIncidentRecord,
  UserAccount,
  VerifyResult,
  ZoneRecord,
} from '../types/contract';

export interface ApiClient {
  readonly mode: 'MOCK' | 'HTTP';
  getAlerts(): Promise<ApiEnvelope<AlertRecord[]>>;
  ackAlert(alertId: string, actorName: string, idempotencyKey: string): Promise<ApiEnvelope<AlertRecord>>;
  snoozeAlert(alertId: string, reason: string, idempotencyKey: string): Promise<ApiEnvelope<AlertRecord>>;
  verifyAlert(
    alertId: string,
    result: VerifyResult,
    note: string,
    createCase: boolean,
    idempotencyKey: string
  ): Promise<ApiEnvelope<AlertRecord>>;
  getCameras(): Promise<ApiEnvelope<CameraRecord[]>>;
  getZones(): Promise<ApiEnvelope<ZoneRecord[]>>;
  getEvents(): Promise<ApiEnvelope<EventRecord[]>>;
  getCases(): Promise<ApiEnvelope<CaseRecord[]>>;
  transitionCase(caseId: string, nextState: CaseState, note: string, actorName: string, idempotencyKey: string): Promise<ApiEnvelope<CaseRecord>>;
  createManualCase(title: string, zoneName: string, summary: string, actorName: string): Promise<ApiEnvelope<CaseRecord>>;
  getApprovals(): Promise<ApiEnvelope<ApprovalItem[]>>;
  decideApproval(approvalId: string, approved: boolean, approverName: string, idempotencyKey: string): Promise<ApiEnvelope<ApprovalItem>>;
  getSignals(): Promise<ApiEnvelope<SignalConfigRecord[]>>;
  requestSignalModeChange(signalType: SignalType, nextMode: SignalMode, reason: string, requester: string): Promise<ApiEnvelope<ApprovalItem>>;
  getIncidents(): Promise<ApiEnvelope<TechnicalIncidentRecord[]>>;
  resolveIncident(incidentId: string): Promise<ApiEnvelope<TechnicalIncidentRecord>>;
  getDrills(): Promise<ApiEnvelope<DrillRecord[]>>;
  getDutyShift(): Promise<ApiEnvelope<DutyShiftRecord>>;
  getLabelingTasks(): Promise<ApiEnvelope<LabelingTaskRecord[]>>;
  getUsers(): Promise<ApiEnvelope<UserAccount[]>>;
  getAuditLogs(): Promise<ApiEnvelope<AuditLogRecord[]>>;
  getDownloadRequests(): Promise<ApiEnvelope<DownloadRequestRecord[]>>;
  requestEvidenceDownload(evidenceId: string, refCode: string, reason: string, requester: string): Promise<ApiEnvelope<DownloadRequestRecord>>;
}

function nowIsoPlus7(): string {
  const now = new Date();
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().replace('Z', '+07:00');
}

export function makeIdempotencyKey(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export class ContractApiError extends Error {
  readonly status: number;
  readonly body: ApiErrorBody;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.status = status;
    this.body = body;
  }
}

/**
 * MockClient: executes strictly against DES-08 OpenAPI-compliant sample fixtures (is_mock: true).
 */
export class MockClient implements ApiClient {
  readonly mode = 'MOCK' as const;
  private alerts: AlertRecord[] = structuredClone(MOCK_ALERTS);
  private cameras: CameraRecord[] = structuredClone(MOCK_CAMERAS);
  private zones: ZoneRecord[] = structuredClone(MOCK_ZONES);
  private events: EventRecord[] = structuredClone(MOCK_EVENTS);
  private cases: CaseRecord[] = structuredClone(MOCK_CASES);
  private approvals: ApprovalItem[] = structuredClone(MOCK_APPROVALS);
  private signals: SignalConfigRecord[] = structuredClone(MOCK_SIGNALS);
  private incidents: TechnicalIncidentRecord[] = structuredClone(MOCK_INCIDENTS);
  private drills: DrillRecord[] = structuredClone(MOCK_DRILLS);
  private dutyShift: DutyShiftRecord = structuredClone(MOCK_DUTY_SHIFT);
  private labelingTasks: LabelingTaskRecord[] = structuredClone(MOCK_LABELING_TASKS);
  private users: UserAccount[] = structuredClone(MOCK_USERS);
  private auditLogs: AuditLogRecord[] = structuredClone(MOCK_AUDIT_LOGS);
  private downloadRequests: DownloadRequestRecord[] = structuredClone(MOCK_DOWNLOAD_REQUESTS);

  private wrap<T>(data: T): ApiEnvelope<T> {
    return {
      data,
      server_time: nowIsoPlus7(),
      is_mock: true,
    };
  }

  async getAlerts(): Promise<ApiEnvelope<AlertRecord[]>> {
    return this.wrap(structuredClone(this.alerts));
  }

  async ackAlert(alertId: string, actorName: string, idempotencyKey: string): Promise<ApiEnvelope<AlertRecord>> {
    if (!idempotencyKey) {
      throw new ContractApiError(400, {
        code: 'MISSING_IDEMPOTENCY_KEY',
        message: 'Thiếu header Idempotency-Key bắt buộc.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    const found = this.alerts.find((a) => a.id === alertId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'ALERT_NOT_FOUND',
        message: 'Không tìm thấy cảnh báo yêu cầu.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.alert_state = 'ACKNOWLEDGED';
    found.acknowledged_at = nowIsoPlus7();
    found.acknowledged_by = actorName;
    found.version += 1;
    return this.wrap(structuredClone(found));
  }

  async snoozeAlert(alertId: string, reason: string, idempotencyKey: string): Promise<ApiEnvelope<AlertRecord>> {
    if (!idempotencyKey) {
      throw new ContractApiError(400, {
        code: 'MISSING_IDEMPOTENCY_KEY',
        message: 'Thiếu header Idempotency-Key bắt buộc.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    const found = this.alerts.find((a) => a.id === alertId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'ALERT_NOT_FOUND',
        message: 'Không tìm thấy cảnh báo.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.alert_state = 'SNOOZED';
    found.verify_note = reason;
    found.version += 1;
    return this.wrap(structuredClone(found));
  }

  async verifyAlert(
    alertId: string,
    result: VerifyResult,
    note: string,
    createCase: boolean,
    idempotencyKey: string
  ): Promise<ApiEnvelope<AlertRecord>> {
    if (!idempotencyKey) {
      throw new ContractApiError(400, {
        code: 'MISSING_IDEMPOTENCY_KEY',
        message: 'Thiếu header Idempotency-Key bắt buộc.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    const found = this.alerts.find((a) => a.id === alertId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'ALERT_NOT_FOUND',
        message: 'Không tìm thấy cảnh báo.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.verify_result = result;
    found.verify_note = note;
    found.alert_state = createCase ? 'CASE_LINKED' : 'VERIFIED';
    found.version += 1;
    if (createCase && !found.case_id) {
      const newCaseId = `case-${this.cases.length + 1}`;
      this.cases.unshift({
        id: newCaseId,
        code: `VV-20261202-0${this.cases.length + 1}`,
        title: `Xử lý cảnh báo ${found.code} tại ${found.zone_name}`,
        case_state: 'OPEN',
        alert_level: found.alert_level,
        zone_name: found.zone_name,
        source: 'ALERT',
        created_at: nowIsoPlus7(),
        updated_at: nowIsoPlus7(),
        assignee_role: 'R4',
        assignee_name: found.acknowledged_by ?? 'Phạm Văn Hùng',
        summary: note || found.risk_explanation,
        entries: [
          {
            id: `ce-${Date.now()}`,
            at: nowIsoPlus7(),
            actor_name: found.acknowledged_by ?? 'Người trực (R4)',
            note: `Xác minh ${result} và tạo vụ việc mới.`,
          },
        ],
        evidence_ids: [found.evidence_id],
        version: 1,
        is_mock: true,
      });
      found.case_id = newCaseId;
    }
    return this.wrap(structuredClone(found));
  }

  async getCameras(): Promise<ApiEnvelope<CameraRecord[]>> {
    return this.wrap(structuredClone(this.cameras));
  }

  async getZones(): Promise<ApiEnvelope<ZoneRecord[]>> {
    return this.wrap(structuredClone(this.zones));
  }

  async getEvents(): Promise<ApiEnvelope<EventRecord[]>> {
    return this.wrap(structuredClone(this.events));
  }

  async getCases(): Promise<ApiEnvelope<CaseRecord[]>> {
    return this.wrap(structuredClone(this.cases));
  }

  async transitionCase(
    caseId: string,
    nextState: CaseState,
    note: string,
    actorName: string,
    idempotencyKey: string
  ): Promise<ApiEnvelope<CaseRecord>> {
    if (!idempotencyKey) {
      throw new ContractApiError(400, {
        code: 'MISSING_IDEMPOTENCY_KEY',
        message: 'Thiếu Idempotency-Key.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    const found = this.cases.find((c) => c.id === caseId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'CASE_NOT_FOUND',
        message: 'Không tìm thấy vụ việc.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.case_state = nextState;
    found.updated_at = nowIsoPlus7();
    found.version += 1;
    found.entries.push({
      id: `ce-${Date.now()}`,
      at: nowIsoPlus7(),
      actor_name: actorName,
      note: `Chuyển trạng thái sang ${nextState}: ${note}`,
    });
    return this.wrap(structuredClone(found));
  }

  async createManualCase(
    title: string,
    zoneName: string,
    summary: string,
    actorName: string
  ): Promise<ApiEnvelope<CaseRecord>> {
    const newCase: CaseRecord = {
      id: `case-${Date.now()}`,
      code: `VV-THUCONG-${this.cases.length + 1}`,
      title,
      case_state: 'OPEN',
      alert_level: 2,
      zone_name: zoneName,
      source: 'MANUAL',
      created_at: nowIsoPlus7(),
      updated_at: nowIsoPlus7(),
      assignee_role: 'R4',
      assignee_name: actorName,
      summary,
      entries: [
        {
          id: `ce-${Date.now()}`,
          at: nowIsoPlus7(),
          actor_name: actorName,
          note: 'Báo cáo sự việc thủ công từ hiện trường.',
        },
      ],
      evidence_ids: [],
      version: 1,
      is_mock: true,
    };
    this.cases.unshift(newCase);
    return this.wrap(structuredClone(newCase));
  }

  async getApprovals(): Promise<ApiEnvelope<ApprovalItem[]>> {
    return this.wrap(structuredClone(this.approvals));
  }

  async decideApproval(
    approvalId: string,
    approved: boolean,
    approverName: string,
    idempotencyKey: string
  ): Promise<ApiEnvelope<ApprovalItem>> {
    if (!idempotencyKey) {
      throw new ContractApiError(400, {
        code: 'MISSING_IDEMPOTENCY_KEY',
        message: 'Thiếu Idempotency-Key.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    const found = this.approvals.find((a) => a.id === approvalId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'APPROVAL_NOT_FOUND',
        message: 'Không tìm thấy yêu cầu duyệt hai người.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.status = approved ? 'APPROVED' : 'REJECTED';
    found.second_approver = approverName;
    found.decided_at = nowIsoPlus7();

    if (approved && found.action_type === 'SIGNAL_MODE_CHANGE') {
      const sig = this.signals.find((s) => s.signal_type === found.target_ref);
      if (sig) {
        sig.signal_mode = 'ALERT_LOW';
        sig.pending_approval_id = undefined;
      }
    }
    if (approved && found.action_type === 'EVIDENCE_DOWNLOAD') {
      const dl = this.downloadRequests.find((d) => d.evidence_id === found.target_ref);
      if (dl) {
        dl.approval_status = 'APPROVED';
      }
    }
    return this.wrap(structuredClone(found));
  }

  async getSignals(): Promise<ApiEnvelope<SignalConfigRecord[]>> {
    return this.wrap(structuredClone(this.signals));
  }

  async requestSignalModeChange(
    signalType: SignalType,
    nextMode: SignalMode,
    reason: string,
    requester: string
  ): Promise<ApiEnvelope<ApprovalItem>> {
    const newApr: ApprovalItem = {
      id: `apr-${Date.now()}`,
      action_type: 'SIGNAL_MODE_CHANGE',
      action_label: `Chuyển chế độ tín hiệu ${signalType} → ${nextMode}`,
      target_ref: signalType,
      requested_by: requester,
      requested_role: 'R5',
      requested_at: nowIsoPlus7(),
      reason,
      status: 'PENDING',
      first_approver: requester,
      is_mock: true,
    };
    this.approvals.unshift(newApr);
    const sig = this.signals.find((s) => s.signal_type === signalType);
    if (sig) sig.pending_approval_id = newApr.id;
    return this.wrap(structuredClone(newApr));
  }

  async getIncidents(): Promise<ApiEnvelope<TechnicalIncidentRecord[]>> {
    return this.wrap(structuredClone(this.incidents));
  }

  async resolveIncident(incidentId: string): Promise<ApiEnvelope<TechnicalIncidentRecord>> {
    const found = this.incidents.find((i) => i.id === incidentId);
    if (!found) {
      throw new ContractApiError(404, {
        code: 'INCIDENT_NOT_FOUND',
        message: 'Không tìm thấy sự cố kỹ thuật.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      });
    }
    found.state = 'RESOLVED';
    found.resolved_at = nowIsoPlus7();
    this.cameras.forEach((c) => {
      if (c.camera_state === 'OFFLINE') c.camera_state = 'ONLINE';
    });
    this.zones.forEach((z) => {
      if (z.zone_state === 'DEGRADED') z.zone_state = 'MONITORED';
    });
    return this.wrap(structuredClone(found));
  }

  async getDrills(): Promise<ApiEnvelope<DrillRecord[]>> {
    return this.wrap(structuredClone(this.drills));
  }

  async getDutyShift(): Promise<ApiEnvelope<DutyShiftRecord>> {
    return this.wrap(structuredClone(this.dutyShift));
  }

  async getLabelingTasks(): Promise<ApiEnvelope<LabelingTaskRecord[]>> {
    return this.wrap(structuredClone(this.labelingTasks));
  }

  async getUsers(): Promise<ApiEnvelope<UserAccount[]>> {
    return this.wrap(structuredClone(this.users));
  }

  async getAuditLogs(): Promise<ApiEnvelope<AuditLogRecord[]>> {
    return this.wrap(structuredClone(this.auditLogs));
  }

  async getDownloadRequests(): Promise<ApiEnvelope<DownloadRequestRecord[]>> {
    return this.wrap(structuredClone(this.downloadRequests));
  }

  async requestEvidenceDownload(
    evidenceId: string,
    refCode: string,
    reason: string,
    requester: string
  ): Promise<ApiEnvelope<DownloadRequestRecord>> {
    const newDl: DownloadRequestRecord = {
      id: `dlr-${Date.now()}`,
      evidence_id: evidenceId,
      case_or_alert_ref: refCode,
      reason,
      requested_by: requester,
      requested_at: nowIsoPlus7(),
      approval_status: 'PENDING_SECOND_APPROVAL',
      watermark_preview: `NGƯỜI TẢI: ${requester} · ${nowIsoPlus7()}`,
      is_mock: true,
    };
    this.downloadRequests.unshift(newDl);
    this.approvals.unshift({
      id: `apr-${Date.now()}`,
      action_type: 'EVIDENCE_DOWNLOAD',
      action_label: `Tải bằng chứng ${evidenceId} (${refCode})`,
      target_ref: evidenceId,
      requested_by: requester,
      requested_role: 'R4',
      requested_at: nowIsoPlus7(),
      reason,
      status: 'PENDING',
      first_approver: requester,
      is_mock: true,
    });
    return this.wrap(structuredClone(newDl));
  }
}

/**
 * HttpClient: Contract-first client targeting /api/v1 with httpOnly cookie credentials & Idempotency-Key.
 * Used per feature code ONLY when QLDA enables LIVE/READY_FOR_TEST in feature-status.json and backend is open.
 */
export class HttpClient implements ApiClient {
  readonly mode = 'HTTP' as const;
  private readonly baseUrl = '/api/v1';

  private async request<T>(path: string, init: RequestInit = {}): Promise<ApiEnvelope<T>> {
    // Gộp header đúng cách: `...init` không được ghi đè header mặc định (lỗi cũ làm mất Content-Type).
    const method = (init.method ?? 'GET').toUpperCase();
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (init.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    // Hợp đồng §9.1: mọi POST hành động phải có Idempotency-Key.
    if (method === 'POST' && !headers.has('Idempotency-Key')) {
      headers.set('Idempotency-Key', makeIdempotencyKey('idem'));
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      method,
      headers,
      credentials: 'include',
    });
    if (!res.ok) {
      let body: ApiErrorBody = {
        code: res.status === 404 ? 'FEATURE_NOT_AVAILABLE' : 'HTTP_ERROR',
        message: 'Yêu cầu dịch vụ không thành công.',
        trace_id: makeIdempotencyKey('trc'),
        server_time: nowIsoPlus7(),
      };
      try {
        body = (await res.json()) as ApiErrorBody;
      } catch {
        // Keep fallback contract error
      }
      throw new ContractApiError(res.status, body);
    }
    return (await res.json()) as ApiEnvelope<T>;
  }

  getAlerts = () => this.request<AlertRecord[]>('/alerts');
  ackAlert = (alertId: string, _actorName: string, idempotencyKey: string) =>
    this.request<AlertRecord>(`/alerts/${alertId}/ack`, {
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
    });
  snoozeAlert = (alertId: string, reason: string, idempotencyKey: string) =>
    this.request<AlertRecord>(`/alerts/${alertId}/snooze`, {
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
      body: JSON.stringify({reason}),
    });
  verifyAlert = (
    alertId: string,
    result: VerifyResult,
    note: string,
    createCase: boolean,
    idempotencyKey: string
  ) =>
    this.request<AlertRecord>(`/alerts/${alertId}/verify`, {
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
      body: JSON.stringify({verify_result: result, note, create_case: createCase}),
    });
  getCameras = () => this.request<CameraRecord[]>('/cameras');
  getZones = () => this.request<ZoneRecord[]>('/zones');
  getEvents = () => this.request<EventRecord[]>('/events');
  getCases = () => this.request<CaseRecord[]>('/cases');
  transitionCase = (
    caseId: string,
    nextState: CaseState,
    note: string,
    _actorName: string,
    idempotencyKey: string
  ) =>
    this.request<CaseRecord>(`/cases/${caseId}/transition`, {
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
      body: JSON.stringify({case_state: nextState, note}),
    });
  createManualCase = (title: string, zoneName: string, summary: string) =>
    this.request<CaseRecord>('/manual-reports', {
      method: 'POST',
      body: JSON.stringify({title, zone_name: zoneName, summary}),
    });
  getApprovals = () => this.request<ApprovalItem[]>('/approvals');
  decideApproval = (
    approvalId: string,
    approved: boolean,
    _approverName: string,
    idempotencyKey: string
  ) =>
    this.request<ApprovalItem>(`/approvals/${approvalId}/decision`, {
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
      body: JSON.stringify({approved}),
    });
  getSignals = () => this.request<SignalConfigRecord[]>('/ai/models');
  requestSignalModeChange = (signalType: SignalType, nextMode: SignalMode, reason: string) =>
    this.request<ApprovalItem>(`/signals/${signalType}/mode`, {
      method: 'PUT',
      body: JSON.stringify({signal_mode: nextMode, reason}),
    });
  getIncidents = () => this.request<TechnicalIncidentRecord[]>('/system/incidents');
  resolveIncident = (incidentId: string) =>
    this.request<TechnicalIncidentRecord>(`/system/incidents/${incidentId}/resolve`, {method: 'POST'});
  getDrills = () => this.request<DrillRecord[]>('/drills');
  getDutyShift = () => this.request<DutyShiftRecord>('/duty-schedule');
  getLabelingTasks = () => this.request<LabelingTaskRecord[]>('/labeling/queue');
  getUsers = () => this.request<UserAccount[]>('/users');
  getAuditLogs = () => this.request<AuditLogRecord[]>('/audit-log');
  getDownloadRequests = () => this.request<DownloadRequestRecord[]>('/evidence/download-requests');
  requestEvidenceDownload = (evidenceId: string, refCode: string, reason: string) =>
    this.request<DownloadRequestRecord>(`/evidence/${evidenceId}/download-requests`, {
      method: 'POST',
      body: JSON.stringify({ref_code: refCode, reason}),
    });
}

/**
 * Chọn MockClient (mặc định) hoặc HttpClient theo từng mã chức năng (Hồ sơ 01 §6, §7; Hồ sơ 00 §5.2).
 * - DEVELOPING / LOCKED: luôn MockClient (không gọi dịch vụ thật).
 * - READY_FOR_TEST: chỉ ở môi trường TEST và STAGING; ẩn ở PRODUCTION.
 * - ACCEPTED: chỉ ở STAGING và PRODUCTION là dữ liệu thật; ở TEST cũng dùng được.
 * - LIVE: mọi môi trường.
 * HttpClient chỉ được dùng khi QLDA mở kết nối (BACKEND_ENABLED).
 */
export function resolveClientForFeature(
  status: FeatureStatus,
  qldaBackendOpen: boolean,
  mockClient: MockClient,
  httpClient: HttpClient,
  env: AppEnv = APP_ENV
): ApiClient {
  if (!qldaBackendOpen) return mockClient;
  const allowed: Record<AppEnv, FeatureStatus[]> = {
    TEST: ['READY_FOR_TEST', 'ACCEPTED', 'LIVE'],
    STAGING: ['READY_FOR_TEST', 'ACCEPTED', 'LIVE'],
    PRODUCTION: ['LIVE'],
  };
  return allowed[env].includes(status) ? httpClient : mockClient;
}
