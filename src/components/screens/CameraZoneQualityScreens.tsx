import React, {useState} from 'react';
import {Activity, Camera, Eye, Lock, MapPin, ShieldAlert, WifiOff} from 'lucide-react';
import {
  DualApprovalHint,
  FeatureActionButton,
  SyntheticVideoCanvas,
} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {formatVnDateTime, getCameraStateLabel, getZoneStateLabel} from '../../utils/format';

export const Screen12CameraList: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fCam = ctx.getFeature('CAM-01');
  const isDisconnected = ctx.isSseDisconnected || fCam.status === 'DEVELOPING';
  // Prominent sort: OFFLINE / DEGRADED / RECONNECTING always at top (Hồ sơ 01 §5.3)
  const sorted = [...ctx.cameras].sort((a, b) => {
    const score = (s: string) => (s === 'OFFLINE' ? 0 : s === 'DEGRADED' ? 1 : s === 'RECONNECTING' ? 2 : 3);
    return score(a.camera_state) - score(b.camera_state);
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          Camera lỗi và suy giảm luôn được ghim lên đầu danh sách để không bị che khuất.
        </div>
        <button
          type="button"
          onClick={() => ctx.navigateScreen('SCR-13')}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold"
        >
          Thêm / Kiểm định Camera (SCR-13)
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Mã Camera</th>
              <th className="py-3 px-4">Tên & Khu vực</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4">FPS / Độ phân giải</th>
              <th className="py-3 px-4">Tham chiếu bảo mật</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {sorted.map((cam) => {
              const isProblem = cam.camera_state === 'OFFLINE' || cam.camera_state === 'DEGRADED';
              return (
                <tr
                  key={cam.id}
                  className={isProblem ? 'bg-red-50/60 dark:bg-red-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                >
                  <td className="py-3 px-4 font-mono text-xs font-bold">{cam.code}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold">{cam.name}</div>
                    <div className="text-xs text-slate-500">{cam.zone_name}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      isProblem ? 'text-red-700 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      {cam.camera_state === 'OFFLINE' && <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />}
                      {isDisconnected ? 'Chưa kết nối (UNKNOWN)' : getCameraStateLabel(cam.camera_state, ctx.apiClient.mode === 'MOCK')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">
                    {cam.fps} fps · {cam.resolution}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{cam.credential_ref}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          ctx.setSelectedCameraId(cam.id);
                          ctx.navigateScreen('SCR-14');
                        }}
                        className="min-h-[36px] px-3 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        Xem
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          ctx.setSelectedCameraId(cam.id);
                          ctx.navigateScreen('SCR-13');
                        }}
                        className="min-h-[36px] px-3 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        Chi tiết
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Screen13CameraDetail: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const cam = ctx.cameras.find((c) => c.id === ctx.selectedCameraId) ?? ctx.cameras[0];
  const fSave = ctx.getFeature('CAM-04');
  const fTest = ctx.getFeature('CAM-05');
  const fQual = ctx.getFeature('CAM-09');
  const [testMessage, setTestMessage] = useState<string | null>(null);

  if (!cam) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" aria-hidden="true" />
            {cam.code} — Cấu hình & Kiểm định
          </h2>
          <span className="font-mono text-xs text-slate-500">{getCameraStateLabel(cam.camera_state, ctx.apiClient.mode === 'MOCK')}</span>
        </div>

        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-xs space-y-1">
          <div className="font-semibold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            Nguyên tắc bảo mật thông tin (Hồ sơ 01 §5.9):
          </div>
          <div className="text-slate-600 dark:text-slate-400">
            Giao diện chỉ hiển thị tham chiếu khóa: <span className="font-mono">{cam.credential_ref}</span>. Không bao giờ hiển thị mật khẩu hoặc chuỗi khóa RTSP thật.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Tên camera</label>
            <input
              type="text"
              defaultValue={cam.name}
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Khu vực gắn kết</label>
            <input
              type="text"
              defaultValue={cam.zone_name}
              readOnly
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <FeatureActionButton
            feature={fTest}
            variant="secondary"
            onClick={() => setTestMessage(`Kiểm tra luồng ${cam.code}: Độ phân giải ${cam.resolution}, FPS ${cam.fps}.`)}
          >
            Kiểm tra luồng (CAM-05)
          </FeatureActionButton>
          <FeatureActionButton
            feature={fQual}
            variant="secondary"
            onClick={() => setTestMessage(`Đã ghi nhận biên bản kiểm định góc nhìn gần nhất lúc ${formatVnDateTime(new Date())}.`)}
          >
            Kiểm định (CAM-09)
          </FeatureActionButton>
          <FeatureActionButton
            feature={fSave}
            onClick={() => ctx.pushToast(`Đã lưu thông số ${cam.code} (MockClient).`)}
          >
            Lưu cấu hình
          </FeatureActionButton>
        </div>

        {testMessage && (
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs">
            {testMessage}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-base font-bold">Lịch sử trạng thái & Bảo trì (CAM-10)</h3>
        <div className="text-xs font-mono text-slate-500">
          Kiểm định gần nhất: {formatVnDateTime(cam.last_qualified_at)}
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          <div className="py-2.5 flex justify-between">
            <span>{getCameraStateLabel(cam.camera_state, ctx.apiClient.mode === 'MOCK')}</span>
            <span className="font-mono text-xs text-slate-500">Hiện tại</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span>Kiểm định chuẩn góc quan sát</span>
            <span className="font-mono text-xs text-slate-500">{formatVnDateTime(cam.last_qualified_at)}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export const Screen14LiveView: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const cam = ctx.cameras.find((c) => c.id === ctx.selectedCameraId) ?? ctx.cameras[0];
  const fLive = ctx.getFeature('CAM-06');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {ctx.cameras.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => ctx.setSelectedCameraId(item.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                cam?.id === item.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
              }`}
            >
              {item.code}
            </button>
          ))}
        </div>
        {fLive.status === 'DEVELOPING' && (
          <span className="text-xs text-slate-500">CAM-06 Đang phát triển · Hiển thị khung hình mô phỏng</span>
        )}
      </div>

      {cam && (
        <SyntheticVideoCanvas
          cameraName={cam.code}
          zoneName={cam.zone_name}
          viewerName={ctx.viewerName}
          viewerRole={ctx.role}
          isLive
          isOffline={cam.camera_state === 'OFFLINE'}
        />
      )}
    </div>
  );
};

export const Screen15ZonesAndMasks: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fRoi = ctx.getFeature('ZONE-04');
  const fMask = ctx.getFeature('ZONE-05');
  const [selectedZoneId, setSelectedZoneId] = useState(ctx.zones[0]?.id ?? 'zone-01');
  const zone = ctx.zones.find((z) => z.id === selectedZoneId) ?? ctx.zones[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-base font-bold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-600" aria-hidden="true" />
          Danh sách khu vực (ZONE-01..07)
        </h2>
        <div className="space-y-2">
          {ctx.zones.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setSelectedZoneId(z.id)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                z.id === zone?.id
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="font-semibold text-sm">{z.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {getZoneStateLabel(z.zone_state, ctx.apiClient.mode === 'MOCK')} · ROI: {z.roi_polygon_count} · Che riêng tư: {z.privacy_mask_count}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        {zone && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">{zone.name}</h3>
                <div className="text-xs text-slate-500">Trạng thái phủ: {getZoneStateLabel(zone.zone_state, ctx.apiClient.mode === 'MOCK')}</div>
              </div>
              <DualApprovalHint />
            </div>

            <SyntheticVideoCanvas
              cameraName={`Khu vực ${zone.name}`}
              zoneName={zone.area_type}
              viewerName={ctx.viewerName}
              viewerRole={ctx.role}
              showPrivacyMasks
              showRoi
            />

            <div className="flex flex-wrap gap-3">
              <FeatureActionButton
                feature={fRoi}
                variant="secondary"
                onClick={() => ctx.pushToast(`Đã cập nhật vùng quan sát ROI cho ${zone.name}.`)}
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                Lưu vùng quan sát ROI (ZONE-04)
              </FeatureActionButton>
              <FeatureActionButton
                feature={fMask}
                onClick={() => ctx.pushToast(`Đã gửi yêu cầu chỉnh vùng che riêng tư (Loại D) tới SCR-26.`)}
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                Đề xuất sửa vùng che riêng tư (Loại D)
              </FeatureActionButton>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export const Screen16ImageQuality: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fQlt = ctx.getFeature('QLT-01');
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-600" aria-hidden="true" />
          Chất lượng hình ảnh và đồng bộ giờ NTP (+07:00)
        </h2>
        <FeatureActionButton
          feature={fQlt}
          variant="secondary"
          onClick={() => ctx.pushToast('Đã chạy kiểm tra chẩn đoán QLT-01..07 trên dữ liệu mẫu.')}
        >
          Chẩn đoán chất lượng
        </FeatureActionButton>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Camera</th>
              <th className="py-3 px-4">Độ sáng</th>
              <th className="py-3 px-4">Độ nét</th>
              <th className="py-3 px-4">FPS</th>
              <th className="py-3 px-4">Lệch giờ NTP</th>
              <th className="py-3 px-4">Che khuất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs tabular-nums">
            {ctx.cameras.map((cam) => (
              <tr key={cam.id}>
                <td className="py-3 px-4 font-sans font-semibold text-sm">{cam.code}</td>
                <td className="py-3 px-4">{cam.brightness_score}/100</td>
                <td className="py-3 px-4">{cam.blur_score}/100</td>
                <td className="py-3 px-4">{cam.fps} fps</td>
                <td className={`py-3 px-4 ${cam.clock_drift_ms > 200 ? 'text-red-600 font-bold' : ''}`}>
                  +{cam.clock_drift_ms} ms
                </td>
                <td className="py-3 px-4 font-sans">
                  {cam.occlusion_detected ? (
                    <span className="text-red-600 font-semibold">Phát hiện che khuất</span>
                  ) : (
                    <span>Không</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
