import React from 'react';
import {SCREENS} from '../data/screens';
import {Des05StateWrapper, ScreenBanners} from './CommonPrimitives';
import {AppShellContext} from './screens/ScreenContext';
import {Screen01Auth, Screen36ErrorPages, Screen37DeviceAndNotif} from './screens/AuthAndErrorsScreens';
import {
  Screen02Dashboard,
  Screen03AlertCenter,
  Screen04AlertVerify,
  Screen05FullScreenAlarm,
} from './screens/DashboardAndOpsScreens';
import {
  Screen06DutyCheckIn,
  Screen07CaseList,
  Screen08CaseDetail,
  Screen09ManualReport,
  Screen10Handover,
  Screen11DutySchedule,
} from './screens/DutyAndCasesScreens';
import {
  Screen12CameraList,
  Screen13CameraDetail,
  Screen14LiveView,
  Screen15ZonesAndMasks,
  Screen16ImageQuality,
} from './screens/CameraZoneQualityScreens';
import {
  Screen17EventList,
  Screen18EventDetail,
  Screen19LabelingQueue,
  Screen20MissedReport,
  Screen21DatasetsMetrics,
  Screen22Replay,
} from './screens/EventsAndLabelingScreens';
import {
  Screen23ModelsAndSignals,
  Screen24RulesAndThresholds,
  Screen25Keywords,
  Screen26DualApprovals,
  Screen27StoragePolicy,
} from './screens/AiRulesApprovalsScreens';
import {
  Screen28SystemWatchdog,
  Screen29TechnicalIncidents,
  Screen30Drills,
  Screen31Reports,
  Screen32UsersAndRoles,
  Screen33AuditLogs,
  Screen34EvidenceDownloads,
  Screen35FeatureRegistry,
} from './screens/SystemDrillsReportsScreens';

export const ScreenRouter: React.FC<{
  ctx: AppShellContext;
  aggregateStatus: {
    hasDeveloping: boolean;
    hasLocked: boolean;
    hasReadyForTest: boolean;
    safetyDisabled: boolean;
  };
  onResetDes05: () => void;
}> = ({ctx, aggregateStatus, onResetDes05}) => {
  const screenDef = SCREENS.find((s) => s.id === ctx.activeScreenId) ?? SCREENS[1];

  const renderScreenBody = () => {
    switch (screenDef.id) {
      case 'SCR-01': return <Screen01Auth ctx={ctx} />;
      case 'SCR-02': return <Screen02Dashboard ctx={ctx} />;
      case 'SCR-03': return <Screen03AlertCenter ctx={ctx} />;
      case 'SCR-04': return <Screen04AlertVerify ctx={ctx} />;
      case 'SCR-05': return <Screen05FullScreenAlarm ctx={ctx} />;
      case 'SCR-06': return <Screen06DutyCheckIn ctx={ctx} />;
      case 'SCR-07': return <Screen07CaseList ctx={ctx} />;
      case 'SCR-08': return <Screen08CaseDetail ctx={ctx} />;
      case 'SCR-09': return <Screen09ManualReport ctx={ctx} />;
      case 'SCR-10': return <Screen10Handover ctx={ctx} />;
      case 'SCR-11': return <Screen11DutySchedule ctx={ctx} />;
      case 'SCR-12': return <Screen12CameraList ctx={ctx} />;
      case 'SCR-13': return <Screen13CameraDetail ctx={ctx} />;
      case 'SCR-14': return <Screen14LiveView ctx={ctx} />;
      case 'SCR-15': return <Screen15ZonesAndMasks ctx={ctx} />;
      case 'SCR-16': return <Screen16ImageQuality ctx={ctx} />;
      case 'SCR-17': return <Screen17EventList ctx={ctx} />;
      case 'SCR-18': return <Screen18EventDetail ctx={ctx} />;
      case 'SCR-19': return <Screen19LabelingQueue ctx={ctx} />;
      case 'SCR-20': return <Screen20MissedReport ctx={ctx} />;
      case 'SCR-21': return <Screen21DatasetsMetrics ctx={ctx} />;
      case 'SCR-22': return <Screen22Replay ctx={ctx} />;
      case 'SCR-23': return <Screen23ModelsAndSignals ctx={ctx} />;
      case 'SCR-24': return <Screen24RulesAndThresholds ctx={ctx} />;
      case 'SCR-25': return <Screen25Keywords ctx={ctx} />;
      case 'SCR-26': return <Screen26DualApprovals ctx={ctx} />;
      case 'SCR-27': return <Screen27StoragePolicy ctx={ctx} />;
      case 'SCR-28': return <Screen28SystemWatchdog ctx={ctx} />;
      case 'SCR-29': return <Screen29TechnicalIncidents ctx={ctx} />;
      case 'SCR-30': return <Screen30Drills ctx={ctx} />;
      case 'SCR-31': return <Screen31Reports ctx={ctx} />;
      case 'SCR-32': return <Screen32UsersAndRoles ctx={ctx} />;
      case 'SCR-33': return <Screen33AuditLogs ctx={ctx} />;
      case 'SCR-34': return <Screen34EvidenceDownloads ctx={ctx} />;
      case 'SCR-35': return <Screen35FeatureRegistry ctx={ctx} />;
      case 'SCR-36': return <Screen36ErrorPages ctx={ctx} />;
      case 'SCR-37': return <Screen37DeviceAndNotif ctx={ctx} />;
      default: return <Screen02Dashboard ctx={ctx} />;
    }
  };

  const roleAllowed =
    screenDef.roles === 'ALL' || screenDef.roles.includes(ctx.role);

  return (
    <div>
      {/* Screen Header */}
      <div className="mb-4 pb-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
            <span className="font-bold text-slate-900 dark:text-white">{screenDef.id}</span>
            <span aria-hidden="true">·</span>
            <span>Đợt {screenDef.batch}</span>
            <span aria-hidden="true">·</span>
            <span>Thiết bị: {screenDef.priorityDevices}</span>
            <span aria-hidden="true">·</span>
            <span>
              Vai trò chính: {screenDef.roles === 'ALL' ? 'Mọi vai trò' : screenDef.roles.join(', ')}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {screenDef.title}
          </h1>
        </div>

        {!roleAllowed && (
          <div className="text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-3 py-1.5 rounded-lg">
            Lưu ý phân quyền (Đặc tả 9.2): Vai trò {ctx.role} đang xem trước giao diện ngoài phạm vi mặc định.
          </div>
        )}
      </div>

      <ScreenBanners
        screenId={screenDef.id}
        hasDeveloping={aggregateStatus.hasDeveloping}
        hasLocked={aggregateStatus.hasLocked}
        safetyDisabled={aggregateStatus.safetyDisabled}
        safetyCritical={screenDef.safetyCritical}
        hasShadowBanner={screenDef.hasShadowBanner}
        signals={ctx.signals}
        isSseDisconnected={ctx.isSseDisconnected}
        des05State={ctx.des05State}
        isMock={ctx.apiClient.mode === 'MOCK'}
        onJumpToRegistry={() => ctx.navigateScreen('SCR-35')}
      />

      <Des05StateWrapper state={ctx.des05State} onResetState={onResetDes05}>
        {renderScreenBody()}
      </Des05StateWrapper>
    </div>
  );
};
