import {useCallback, useEffect, useMemo, useState} from 'react';
import {BACKEND_ENABLED} from './config';
import {ApiClient, ContractApiError, HttpClient, MockClient, resolveClientForFeature} from './api/client';
import {getViewportWrapperClass} from './components/CommonPrimitives';
import {DeliverablesPortal} from './components/DeliverablesPortal';
import {ScreenRouter} from './components/ScreenRouter';
import {AppShellContext} from './components/screens/ScreenContext';
import {
  MobileBottomNav,
  OfflineBlockingOverlay,
  PrototypeFlowsView,
  ScreenDirectoryGrid,
  TopNavigationBar,
  WorkspaceTab,
  WorkspaceToolbar,
} from './components/ShellChrome';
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
} from './data/fixtures';
import {SCREENS} from './data/screens';
import {useFeatureRegistry} from './hooks/useFeatureRegistry';
import {useOnlineStatus} from './hooks/usePWAInstall';
import {useSSEStream} from './hooks/useSSEStream';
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
  LabelingTaskRecord,
  Role,
  SignalConfigRecord,
  TechnicalIncidentRecord,
  UserAccount,
  ZoneRecord,
} from './types/contract';

const mockClientSingleton = new MockClient();
const httpClientSingleton = new HttpClient();

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('OPS');
  const [activeScreenId, setActiveScreenId] = useState<string>('SCR-02');
  const [role, setRole] = useState<Role>('R4');
  const [viewport, setViewport] = useState<DeviceViewport>('desktop');
  const [des05State, setDes05State] = useState<Des05PreviewState>('REGISTRY_DEFAULT');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [simulatedSseDisconnect, setSimulatedSseDisconnect] = useState(false);
  // Do QLDA cấu hình khi build (VITE_BACKEND_ENABLED); giao diện không cho người dùng tự bật.
  const [qldaBackendOpen, setQldaBackendOpen] = useState<boolean>(BACKEND_ENABLED);

  const [selectedAlertId, setSelectedAlertId] = useState<string>('alt-001');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('case-01');
  const [selectedCameraId, setSelectedCameraId] = useState<string>('cam-03');
  const [selectedEventId, setSelectedEventId] = useState<string>('evt-101');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [alerts, setAlerts] = useState<AlertRecord[]>(MOCK_ALERTS);
  const [cameras, setCameras] = useState<CameraRecord[]>(MOCK_CAMERAS);
  const [zones, setZones] = useState<ZoneRecord[]>(MOCK_ZONES);
  const [events, setEvents] = useState<EventRecord[]>(MOCK_EVENTS);
  const [cases, setCases] = useState<CaseRecord[]>(MOCK_CASES);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(MOCK_APPROVALS);
  const [signals, setSignals] = useState<SignalConfigRecord[]>(MOCK_SIGNALS);
  const [incidents, setIncidents] = useState<TechnicalIncidentRecord[]>(MOCK_INCIDENTS);
  const [drills, setDrills] = useState<DrillRecord[]>(MOCK_DRILLS);
  const [dutyShift, setDutyShift] = useState<DutyShiftRecord>(MOCK_DUTY_SHIFT);
  const [labelingTasks, setLabelingTasks] = useState<LabelingTaskRecord[]>(MOCK_LABELING_TASKS);
  const [users, setUsers] = useState<UserAccount[]>(MOCK_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(MOCK_AUDIT_LOGS);
  const [downloadRequests, setDownloadRequests] = useState<DownloadRequestRecord[]>(MOCK_DOWNLOAD_REQUESTS);

  const registry = useFeatureRegistry();
  const isOnline = useOnlineStatus();
  const activeScreenDef = SCREENS.find((s) => s.id === activeScreenId) ?? SCREENS[1];
  const aggregateStatus = registry.getScreenAggregateStatus([...activeScreenDef.featureCodes, ...(activeScreenDef.relatedCodes ?? [])]);

  const isAnyLive = registry.counts.LIVE > 0;
  const sse = useSSEStream(
    simulatedSseDisconnect || des05State === 'SSE_DISCONNECTED',
    isAnyLive
  );

  // Sync Tailwind dark class & WCAG font scale on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' || viewport === 'guardroom') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.classList.remove('font-scale-sm', 'font-scale-md', 'font-scale-lg');
    root.classList.add(`font-scale-${fontScale}`);
  }, [theme, viewport, fontScale]);

  const primaryCode = activeScreenDef.featureCodes[0] ?? activeScreenDef.relatedCodes?.[0] ?? 'DASH-01';
  const primaryStatus = registry.getFeature(primaryCode).status;
  const apiClient = useMemo(
    () =>
      resolveClientForFeature(
        primaryStatus,
        qldaBackendOpen,
        mockClientSingleton,
        httpClientSingleton
      ),
    [primaryStatus, qldaBackendOpen]
  );

  /**
   * Mỗi nhóm dữ liệu đọc qua client chọn THEO MÃ CHỨC NĂNG đại diện (Hồ sơ 01 §7):
   * DEVELOPING → MockClient; chức năng đã bàn giao và QLDA mở kết nối → HttpClient.
   * Dịch vụ trả 404 FEATURE_NOT_AVAILABLE thì coi chức năng là "Đang phát triển" và dùng MockClient.
   * Lỗi khác: giữ nguyên dữ liệu đang hiển thị và báo người dùng — không bao giờ giả vờ có dữ liệu thật.
   */
  const refreshData = useCallback(async () => {
    const pick = (code: string): ApiClient =>
      resolveClientForFeature(
        registry.getFeature(code).status,
        qldaBackendOpen,
        mockClientSingleton,
        httpClientSingleton
      );
    let failures = 0;
    const load = async <T,>(code: string, read: (c: ApiClient) => Promise<{data: T}>, apply: (v: T) => void) => {
      const client = pick(code);
      try {
        apply((await read(client)).data);
      } catch (err) {
        if (err instanceof ContractApiError && err.body.code === 'FEATURE_NOT_AVAILABLE') {
          try {
            apply((await read(mockClientSingleton)).data);
            return;
          } catch {
            /* rơi xuống đếm lỗi */
          }
        }
        failures += 1;
      }
    };
    await Promise.all([
      load('ALT-01', (c) => c.getAlerts(), setAlerts),
      load('CAM-01', (c) => c.getCameras(), setCameras),
      load('ZONE-01', (c) => c.getZones(), setZones),
      load('EVT-01', (c) => c.getEvents(), setEvents),
      load('CASE-02', (c) => c.getCases(), setCases),
      load('AI-07', (c) => c.getApprovals(), setApprovals),
      load('AI-01', (c) => c.getSignals(), setSignals),
      load('SYS-03', (c) => c.getIncidents(), setIncidents),
      load('DRL-01', (c) => c.getDrills(), setDrills),
      load('DUTY-01', (c) => c.getDutyShift(), setDutyShift),
      load('LBL-01', (c) => c.getLabelingTasks(), setLabelingTasks),
      load('USER-01', (c) => c.getUsers(), setUsers),
      load('SYS-05', (c) => c.getAuditLogs(), setAuditLogs),
      load('EVD-05', (c) => c.getDownloadRequests(), setDownloadRequests),
    ]);
    if (failures > 0) {
      setToastMsg(`Không tải được ${failures} nhóm dữ liệu từ dịch vụ. Đang giữ dữ liệu cũ — hãy thử lại.`);
    }
  }, [registry.getFeature, qldaBackendOpen]);

  // Tải khi khởi động và mỗi khi trạng thái chức năng / cấu hình kết nối thay đổi.
  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const pushToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 4500);
  }, []);

  const navigateScreen = useCallback((screenId: string) => {
    setActiveScreenId(screenId);
    setActiveTab(screenId === 'SCR-35' ? 'REGISTRY' : 'OPS');
  }, []);

  const currentUser = users.find((u) => u.role === role) ?? users[3];

  const shellContext: AppShellContext = {
    role,
    setRole,
    viewport,
    des05State,
    activeScreenId,
    navigateScreen,
    selectedAlertId,
    setSelectedAlertId,
    selectedCaseId,
    setSelectedCaseId,
    selectedCameraId,
    setSelectedCameraId,
    selectedEventId,
    setSelectedEventId,
    isSseDisconnected: sse.isTimedOutOver30s && isAnyLive,
    setSimulatedSseDisconnect,
    sseLastEventId: sse.lastEventId,
    sseSecondsSinceHeartbeat: sse.secondsSinceHeartbeat,
    reconnectSse: sse.reconnect,
    viewerName: currentUser?.display_name ?? 'Phạm Văn Hùng',
    apiClient,
    qldaBackendOpen,
    setQldaBackendOpen,
    getFeature: registry.getFeature,
    featureDoc: registry.doc,
    featureCounts: registry.counts,
    applyPreset: registry.applyPreset,
    applyJsonDocument: registry.applyJsonDocument,
    reloadFromDisk: registry.reloadFromDisk,
    alerts,
    cameras,
    zones,
    events,
    cases,
    approvals,
    signals,
    incidents,
    drills,
    dutyShift,
    labelingTasks,
    users,
    auditLogs,
    downloadRequests,
    refreshData,
    updateDutyShift: setDutyShift,
    updateDrills: setDrills,
    updateLabelingTasks: setLabelingTasks,
    pushToast,
  };

  const screenGroups = useMemo(() => {
    const groups = new Map<string, typeof SCREENS>();
    for (const s of SCREENS) {
      const list = groups.get(s.group) ?? [];
      list.push(s);
      groups.set(s.group, list);
    }
    return Array.from(groups.entries());
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <OfflineBlockingOverlay isOnline={isOnline} />

      <TopNavigationBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onJumpScreen={navigateScreen}
      />

      <WorkspaceToolbar
        role={role}
        onChangeRole={setRole}
        viewport={viewport}
        onChangeViewport={setViewport}
        des05State={des05State}
        onChangeDes05State={setDes05State}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
        simulatedSseDisconnect={simulatedSseDisconnect}
        onToggleSseDisconnect={() => setSimulatedSseDisconnect((v) => !v)}
      />

      {/* Mobile Secondary Tab Bar (compact, below toolbar on <md) */}
      <div className="md:hidden flex items-center gap-1 overflow-x-auto px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs">
        {(
          [
            ['OPS', 'Vận hành'],
            ['FLOWS', 'Luồng F1–F8'],
            ['SCREENS', '37 Màn hình'],
            ['DES', 'Hồ sơ DES'],
            ['REGISTRY', 'Sổ trạng thái'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              if (id === 'REGISTRY') setActiveScreenId('SCR-35');
            }}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 font-semibold ${
              activeTab === id ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'FLOWS' && (
          <PrototypeFlowsView
            isDefaultDeveloping={registry.counts.LIVE === 0}
            onEnableDemoLive={() => {
              registry.applyPreset('ALL_LIVE_DEMO');
              pushToast('Đã chuyển feature-status.json sang LIVE để chạy thử 8 luồng F1–F8.');
            }}
            onJumpStep={navigateScreen}
          />
        )}

        {activeTab === 'SCREENS' && (
          <ScreenDirectoryGrid
            activeScreenId={activeScreenId}
            onSelectScreen={navigateScreen}
          />
        )}

        {activeTab === 'DES' && <DeliverablesPortal onOpenScreen={navigateScreen} />}

        {(activeTab === 'OPS' || activeTab === 'REGISTRY') && (
          <div className={viewport === 'desktop' ? 'flex gap-6 items-start' : ''}>
            {/* Desktop Sidebar (260px) for fast navigation across all 37 screens */}
            {viewport === 'desktop' && (
              <aside
                aria-label="Danh mục 37 màn hình"
                className="hidden lg:block w-[270px] shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 max-h-[calc(100vh-150px)] overflow-y-auto sticky top-20"
              >
                <div className="px-2 pb-2 mb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Điều hướng (37 màn hình)</span>
                  <span className="font-mono">{activeScreenId}</span>
                </div>
                <div className="space-y-4">
                  {screenGroups.map(([groupName, groupScreens]) => (
                    <div key={groupName}>
                      <div className="px-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        {groupName}
                      </div>
                      <div className="space-y-0.5">
                        {groupScreens.map((scr) => (
                          <button
                            key={scr.id}
                            type="button"
                            onClick={() => navigateScreen(scr.id)}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center gap-2 ${
                              activeScreenId === scr.id
                                ? 'bg-blue-700 text-white font-semibold'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="font-mono shrink-0 opacity-80">{scr.id}</span>
                            <span className="truncate">{scr.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            )}

            <div className={`flex-1 min-w-0 ${getViewportWrapperClass(viewport)}`}>
              <ScreenRouter
                ctx={shellContext}
                aggregateStatus={aggregateStatus}
                onResetDes05={() => setDes05State('REGISTRY_DEFAULT')}
              />
            </div>
          </div>
        )}
      </main>

      {(viewport === 'mobile') && (
        <MobileBottomNav
          activeScreenId={activeScreenId}
          onSelectScreen={navigateScreen}
          onOpenMenu={() => setActiveTab('SCREENS')}
        />
      )}

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 text-sm font-medium shadow-lg border border-slate-700 dark:border-slate-300"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
