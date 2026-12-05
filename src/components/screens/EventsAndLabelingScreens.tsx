import React, {useState} from 'react';
import {BarChart3, Play, PlusCircle, Tag} from 'lucide-react';
import {FeatureActionButton, SyntheticVideoCanvas} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {formatVnDateTime, getSignalModeLabel} from '../../utils/format';

export const Screen17EventList: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fEvt = ctx.getFeature('EVT-01');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'SHADOW' | 'ALERT_FULL'>('ALL');
  const filtered = ctx.events.filter((e) => (modeFilter === 'ALL' ? true : e.signal_mode === modeFilter));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {(['ALL', 'SHADOW', 'ALERT_FULL'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-semibold ${
                modeFilter === m ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              {m === 'ALL' ? 'Tất cả chế độ' : m}
            </button>
          ))}
        </div>
        {fEvt.status === 'DEVELOPING' && (
          <span className="text-xs text-slate-500">EVT-01 Đang phát triển · Dữ liệu mẫu</span>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Mã sự kiện</th>
              <th className="py-3 px-4">Tín hiệu / Chế độ</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4">Khu vực</th>
              <th className="py-3 px-4">Thời điểm</th>
              <th className="py-3 px-4 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((evt) => (
              <tr key={evt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 font-mono text-xs font-bold">{evt.code}</td>
                <td className="py-3 px-4 text-xs">
                  <span className="font-mono font-semibold">{evt.signal_type}</span> · {getSignalModeLabel(evt.signal_mode)}
                </td>
                <td className="py-3 px-4 font-mono text-xs">{evt.event_state}</td>
                <td className="py-3 px-4 text-xs">{evt.zone_name}</td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{formatVnDateTime(evt.occurred_at)}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      ctx.setSelectedEventId(evt.id);
                      ctx.navigateScreen('SCR-18');
                    }}
                    className="min-h-[36px] px-3 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    Dòng thời gian
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Screen18EventDetail: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const evt = ctx.events.find((e) => e.id === ctx.selectedEventId) ?? ctx.events[0];
  if (!evt) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs text-slate-500">{evt.code} · {evt.event_state}</span>
            <h2 className="text-lg font-bold">{evt.zone_name} ({evt.signal_type})</h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800">
            {getSignalModeLabel(evt.signal_mode)}
          </span>
        </div>

        <SyntheticVideoCanvas
          cameraName={evt.camera_id}
          zoneName={evt.zone_name}
          viewerName={ctx.viewerName}
          viewerRole={ctx.role}
        />

        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-sm">
          <strong>Giải thích Risk Engine:</strong> {evt.risk_explanation}
        </div>
      </div>

      <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h3 className="text-base font-bold">Dòng thời gian leo thang (EVT-02, EVD-01)</h3>
        <div className="space-y-3">
          {evt.escalation_timeline.map((step, i) => (
            <div key={i} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <div className="flex items-center justify-between font-mono font-bold">
                <span>Bước {step.step} &rarr; {step.target_role}</span>
                <span className="text-slate-500">{formatVnDateTime(step.at, false)}</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300">{step.outcome}</div>
            </div>
          ))}
        </div>
        <div className="text-xs font-mono text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800">
          Mã bằng chứng: {evt.evidence_id} · Toàn vẹn SHA-256 (EVD-02): Đạt kiểm tra
        </div>
      </aside>
    </div>
  );
};

export const Screen19LabelingQueue: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fLabel = ctx.getFeature('LBL-02');
  const [selectedId, setSelectedId] = useState(ctx.labelingTasks[0]?.id ?? 'lbl-01');
  const task = ctx.labelingTasks.find((t) => t.id === selectedId) ?? ctx.labelingTasks[0];
  const [labelChoice, setLabelChoice] = useState('Đúng tín hiệu (True Positive - hành vi cần chú ý)');

  const handleAssignLabel = () => {
    if (!task) return;
    ctx.updateLabelingTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? {...item, status: 'LABELED', assigned_label: labelChoice} : item
      )
    );
    ctx.pushToast(`Đã gán nhãn bản ghi ${task.event_id} (Luồng F5).`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-600" aria-hidden="true" />
          Hàng đợi gán nhãn độc lập (LBL-01..04)
        </h2>
        <div className="space-y-2">
          {ctx.labelingTasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left p-3 rounded-lg border ${
                t.id === task?.id ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="font-mono text-xs font-bold">{t.event_id} · {t.signal_type} ({t.signal_mode})</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t.zone_name}</div>
              <div className="text-[11px] font-semibold mt-1">
                {t.status === 'LABELED' ? `Đã gán: ${t.assigned_label}` : 'Chờ gán nhãn'}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        {task && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Gán nhãn sự kiện {task.event_id} ({task.signal_mode})</h3>
              <span className="font-mono text-xs text-slate-500">{formatVnDateTime(task.captured_at)}</span>
            </div>
            <SyntheticVideoCanvas
              cameraName={`Mẫu ${task.event_id}`}
              zoneName={task.zone_name}
              viewerName={ctx.viewerName}
              viewerRole={ctx.role}
            />
            <div className="space-y-2">
              <label className="block text-xs font-semibold">Chọn nhãn đánh giá độc lập (không gắn danh tính):</label>
              <select
                value={labelChoice}
                onChange={(e) => setLabelChoice(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="Đúng tín hiệu (True Positive - hành vi cần chú ý)">Đúng tín hiệu (True Positive)</option>
                <option value="Ngoại lệ môi trường (Ánh sáng / Tiếng đóng cửa)">Ngoại lệ môi trường (False Positive)</option>
                <option value="Không rõ / Cần thêm góc quay">Không rõ / Cần xem lại</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-3">
              <FeatureActionButton feature={fLabel} onClick={handleAssignLabel}>
                Lưu nhãn đánh giá (F5)
              </FeatureActionButton>
              <button
                type="button"
                onClick={() => ctx.navigateScreen('SCR-20')}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Báo sự việc AI bỏ sót (SCR-20)
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export const Screen20MissedReport: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fMiss = ctx.getFeature('LBL-06');
  const [zone, setZone] = useState(ctx.zones[0]?.name ?? 'Khu vực Cổng chính');
  const [signal, setSignal] = useState('VID-05');
  const [desc, setDesc] = useState('Phát hiện tình huống té ngã trong đoạn clip rà soát nhưng mô hình SHADOW chưa tạo sự kiện.');

  return (
    <div className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
      <h2 className="text-lg font-bold flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-blue-600" aria-hidden="true" />
        Báo sự việc AI bỏ sót (LBL-06)
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Khu vực</label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          >
            {ctx.zones.map((z) => (
              <option key={z.id} value={z.name}>{z.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Loại tín hiệu đáng lẽ phải bắt</label>
          <input
            type="text"
            value={signal}
            onChange={(e) => setSignal(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Mô tả khung thời gian & bối cảnh</label>
        <textarea
          rows={3}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <FeatureActionButton
          feature={fMiss}
          onClick={() => {
            ctx.pushToast('Đã ghi nhận mẫu AI bỏ sót vào bộ dữ liệu đánh giá (Luồng F5).');
            ctx.navigateScreen('SCR-21');
          }}
        >
          Gửi báo cáo bỏ sót
        </FeatureActionButton>
      </div>
    </div>
  );
};

export const Screen21DatasetsMetrics: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fMetrics = ctx.getFeature('LBL-07');
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" aria-hidden="true" />
          Bộ dữ liệu & Chỉ số chất lượng AI (LBL-05, LBL-07, REP-08)
        </h2>
        <span className="text-xs font-mono text-slate-500">
          Khoảng thời gian: 01/11/2026 – 02/12/2026 · Phạm vi: Tập kiểm thử giữ kín (240 mẫu)
        </span>
      </div>

      {fMetrics.status === 'DEVELOPING' && (
        <div className="text-xs text-slate-500">Các chỉ số dưới đây là dữ liệu mẫu hợp lệ OpenAPI (chưa kết nối tập đánh giá thật).</div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Tín hiệu</th>
              <th className="py-3 px-4">Phiên bản</th>
              <th className="py-3 px-4">Precision</th>
              <th className="py-3 px-4">Recall</th>
              <th className="py-3 px-4">F1 Score</th>
              <th className="py-3 px-4">Đánh giá Go/No-Go (GĐ0)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs tabular-nums">
            {[
              {sig: 'VID-01', ver: 'vis-core-v0.8', p: '0.89', r: '0.86', f1: '0.87', rec: 'Đạt ngưỡng mẫu'},
              {sig: 'VID-05', ver: 'vis-pose-v0.7', p: '0.84', r: '0.81', f1: '0.82', rec: 'Đề xuất ALERT_LOW'},
              {sig: 'AUD-02', ver: 'aud-evt-v0.5', p: '0.88', r: '0.83', f1: '0.85', rec: 'Đạt ngưỡng mẫu'},
              {sig: 'VID-09', ver: 'vis-env-v0.2', p: '0.62', r: '0.58', f1: '0.60', rec: 'Giữ OFF / Chưa đạt'},
            ].map((row) => (
              <tr key={row.sig}>
                <td className="py-3 px-4 font-bold">{row.sig}</td>
                <td className="py-3 px-4">{row.ver}</td>
                <td className="py-3 px-4">{row.p}</td>
                <td className="py-3 px-4">{row.r}</td>
                <td className="py-3 px-4 font-bold">{row.f1}</td>
                <td className="py-3 px-4 font-sans text-xs">{row.rec}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Screen22Replay: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fReplay = ctx.getFeature('LBL-08');
  const [replayDone, setReplayDone] = useState(false);

  return (
    <div className="max-w-3xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
      <h2 className="text-lg font-bold">Replay mô hình trên tập giữ kín (LBL-08, LBL-09)</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Phiên bản đối chứng A</div>
          <div className="font-mono font-bold mt-1">vis-pose-v0.6</div>
        </div>
        <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Phiên bản mới B</div>
          <div className="font-mono font-bold mt-1">vis-pose-v0.7</div>
        </div>
      </div>

      <FeatureActionButton
        feature={fReplay}
        onClick={() => {
          setReplayDone(true);
          ctx.pushToast('Đã chạy xong Replay so sánh v0.6 và v0.7 trên dữ liệu mẫu.');
        }}
      >
        <Play className="w-4 h-4" aria-hidden="true" />
        Chạy Replay so sánh
      </FeatureActionButton>

      {replayDone && (
        <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-950 font-mono text-xs space-y-1">
          <div>Kết quả Replay mẫu (240 clip):</div>
          <div>- vis-pose-v0.6: Recall 0.74 · Báo động nhầm 11%</div>
          <div>- vis-pose-v0.7: Recall 0.81 (+0.07) · Báo động nhầm 6% (-5%)</div>
        </div>
      )}
    </div>
  );
};
