import React, {useState} from 'react';
import {CheckCircle2, ClipboardCheck, FilePlus2, FolderOpen, Volume2} from 'lucide-react';
import {FeatureActionButton} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {makeIdempotencyKey} from '../../api/client';
import {CaseState} from '../../types/contract';
import {formatVnDateTime, getCaseStateLabel, playAlertTone} from '../../utils/format';

export const Screen06DutyCheckIn: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fCheckin = ctx.getFeature('DUTY-06');
  const fAudio = ctx.getFeature('NOT-05');

  const handleAudioCheck = () => {
    playAlertTone(2, false);
    ctx.updateDutyShift((prev) => ({...prev, audio_permission_granted: true}));
    ctx.pushToast('Đã cấp quyền âm thanh và kiểm tra chuông báo thành công.');
  };

  const handleCheckIn = () => {
    ctx.updateDutyShift((prev) => ({...prev, checked_in: true}));
    ctx.pushToast('Đã nhận ca trực thành công (Luồng F3).');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-blue-600" aria-hidden="true" />
          Nhận ca và kiểm tra sẵn sàng ({ctx.dutyShift.shift_name})
        </h2>
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Người trực: <strong>{ctx.dutyShift.assignee_name}</strong> ({ctx.dutyShift.role}) · Ngày {ctx.dutyShift.date_label}
        </div>

        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-sm">
          <strong>Ghi chú bàn giao ca trước:</strong> {ctx.dutyShift.handover_note}
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold">1. Xin quyền âm thanh & kiểm tra chuông (NOT-05)</div>
              <div className="text-xs text-slate-500">
                Trạng thái: {ctx.dutyShift.audio_permission_granted ? 'Đã sẵn sàng phát âm báo' : 'Chưa kiểm tra'}
              </div>
            </div>
            <FeatureActionButton feature={fAudio} variant="secondary" onClick={handleAudioCheck}>
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Kiểm tra âm báo
            </FeatureActionButton>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold">2. Kiểm tra Web Push thiết bị (SCR-37)</div>
              <div className="text-xs text-slate-500">
                Trạng thái: {ctx.dutyShift.push_verified ? 'Đã kiểm thử thành công' : 'Chưa gửi thử'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => ctx.navigateScreen('SCR-37')}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Mở cài đặt Web Push
            </button>
          </div>
        </div>

        <div className="pt-2">
          <FeatureActionButton feature={fCheckin} onClick={handleCheckIn}>
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {ctx.dutyShift.checked_in ? 'Đã xác nhận nhận ca' : 'Xác nhận nhận ca trực (DUTY-06)'}
          </FeatureActionButton>
        </div>
      </div>
    </div>
  );
};

export const Screen07CaseList: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const [filterState, setFilterState] = useState<'ALL' | CaseState>('ALL');
  const fList = ctx.getFeature('CASE-02');
  const filtered = ctx.cases.filter((c) => (filterState === 'ALL' ? true : c.case_state === filterState));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {(['ALL', 'OPEN', 'IN_PROGRESS', 'WAITING', 'CLOSED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterState(st)}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-semibold ${
                filterState === st ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              {st === 'ALL' ? 'Tất cả' : st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => ctx.navigateScreen('SCR-09')}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
          Báo sự việc thủ công (SCR-09)
        </button>
      </div>

      {fList.status === 'DEVELOPING' && (
        <div className="text-xs text-slate-500">Hồ sơ mẫu hiển thị ở chế độ thiết kế (CASE-02: Đang phát triển).</div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Mã vụ việc</th>
              <th className="py-3 px-4">Tiêu đề (Không nêu danh tính)</th>
              <th className="py-3 px-4">Khu vực</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4">Cập nhật</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="py-3 px-4 font-mono text-xs font-bold">{c.code}</td>
                <td className="py-3 px-4 font-medium">{c.title}</td>
                <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{c.zone_name}</td>
                <td className="py-3 px-4 text-xs font-semibold">{getCaseStateLabel(c.case_state)}</td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{formatVnDateTime(c.updated_at)}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      ctx.setSelectedCaseId(c.id);
                      ctx.navigateScreen('SCR-08');
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    Chi tiết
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

export const Screen08CaseDetail: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const c = ctx.cases.find((item) => item.id === ctx.selectedCaseId) ?? ctx.cases[0];
  const fTrans = ctx.getFeature('CASE-05');
  const [entryNote, setEntryNote] = useState('Đã hoàn tất kiểm tra hiện trường và ổn định trật tự khu vực.');

  if (!c) return null;

  const handleTransition = async (next: CaseState) => {
    await ctx.apiClient.transitionCase(
      c.id,
      next,
      entryNote,
      `${ctx.viewerName} (${ctx.role})`,
      makeIdempotencyKey('case')
    );
    await ctx.refreshData();
    ctx.pushToast(`Đã chuyển vụ việc ${c.code} sang ${next}.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-bold text-slate-500">{c.code}</span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{c.title}</h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800">
            {getCaseStateLabel(c.case_state)}
          </span>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300">{c.summary}</p>
        <div className="text-xs text-slate-500 font-mono">
          Khu vực: {c.zone_name} · Phụ trách: {c.assignee_name} ({c.assignee_role}) · Tạo lúc: {formatVnDateTime(c.created_at)}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
            Nhật ký diễn biến xử lý (CASE-04)
          </h3>
          <div className="space-y-2">
            {c.entries.map((ent) => (
              <div key={ent.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm">
                <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>{ent.actor_name}</span>
                  <span>{formatVnDateTime(ent.at)}</span>
                </div>
                <div className="mt-1">{ent.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h3 className="text-base font-bold">Chuyển trạng thái vụ việc (CASE-05)</h3>
        <textarea
          rows={3}
          value={entryNote}
          onChange={(e) => setEntryNote(e.target.value)}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-sm"
        />
        <div className="space-y-2">
          {(['IN_PROGRESS', 'WAITING', 'CLOSED', 'REOPENED', 'CANCELLED'] as CaseState[]).map((st) => (
            <FeatureActionButton
              key={st}
              feature={fTrans}
              variant={st === 'CLOSED' ? 'primary' : 'secondary'}
              className="w-full justify-start"
              onClick={() => void handleTransition(st)}
            >
              Chuyển sang {st}
            </FeatureActionButton>
          ))}
        </div>
      </aside>
    </div>
  );
};

export const Screen09ManualReport: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fManual = ctx.getFeature('CASE-12');
  const [title, setTitle] = useState('Phát hiện tập trung đông người ngoài giờ tại sân sau');
  const [zoneName, setZoneName] = useState(ctx.zones[0]?.name ?? 'Khu vực Cổng chính');
  const [summary, setSummary] = useState('Người trực phát hiện trực tiếp khi tuần tra, đã nhắc nhở giải tán (không nêu danh tính).');

  const handleSubmit = async () => {
    await ctx.apiClient.createManualCase(title, zoneName, summary, `${ctx.viewerName} (${ctx.role})`);
    await ctx.refreshData();
    ctx.pushToast('Đã tạo báo cáo sự việc thủ công.');
    ctx.navigateScreen('SCR-07');
  };

  return (
    <div className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
      <h2 className="text-lg font-bold">Báo sự việc thủ công (CASE-12)</h2>
      <p className="text-xs text-slate-500">Ưu tiên thao tác một tay trên điện thoại; không nhập tên cá nhân học sinh.</p>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Tiêu đề sự việc</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Khu vực</label>
          <select
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          >
            {ctx.zones.map((z) => (
              <option key={z.id} value={z.name}>{z.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Mô tả trung tính</label>
          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>
        <FeatureActionButton feature={fManual} onClick={() => void handleSubmit()}>
          Gửi báo cáo sự việc
        </FeatureActionButton>
      </div>
    </div>
  );
};

export const Screen10Handover: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fHandover = ctx.getFeature('DUTY-03');
  const [note, setNote] = useState(ctx.dutyShift.handover_note);

  return (
    <div className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
      <h2 className="text-lg font-bold">Bàn giao ca trực (DUTY-03)</h2>
      <div className="text-sm text-slate-600 dark:text-slate-400">
        Ca hiện hành: <strong>{ctx.dutyShift.shift_name}</strong> · Người bàn giao: {ctx.viewerName}
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1">Nội dung bàn giao tồn đọng cho ca tiếp theo</label>
        <textarea
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
        />
      </div>
      <FeatureActionButton
        feature={fHandover}
        onClick={() => {
          ctx.updateDutyShift((prev) => ({...prev, handover_note: note, checked_in: false}));
          ctx.pushToast('Đã hoàn tất bàn giao ca trực (Luồng F3).');
        }}
      >
        Xác nhận bàn giao ca
      </FeatureActionButton>
    </div>
  );
};

export const Screen11DutySchedule: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fSchedule = ctx.getFeature('DUTY-01');
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Lịch trực phân ca (DUTY-01, DUTY-04, DUTY-05)</h2>
          <FeatureActionButton feature={fSchedule} variant="secondary" onClick={() => ctx.pushToast('Đã lưu lịch trực mẫu.')}>
            Cập nhật lịch
          </FeatureActionButton>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          {[
            {shift: 'Ca Sáng (06:30–12:30)', person: 'Phạm Văn Hùng (R4)', zone: 'Toàn trường', status: ctx.dutyShift.checked_in ? 'Đã nhận ca' : 'Chờ nhận ca'},
            {shift: 'Ca Chiều (12:30–18:00)', person: 'Trần Thu Hà (R2)', zone: 'Toàn trường', status: 'Đã phân công'},
            {shift: 'Trực Quản lý (Cả ngày)', person: 'Vũ Thị Mai Lan (R5)', zone: 'Điều phối chung', status: 'Sẵn sàng'},
          ].map((row) => (
            <div key={row.shift} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{row.shift}</div>
                <div className="text-xs text-slate-500">{row.person} · {row.zone}</div>
              </div>
              <span className="text-xs font-semibold">{row.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-base font-bold">Thứ tự leo thang S0–S4 (DUTY-02, NOT-02, NOT-06)</h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          {ctx.dutyShift.escalation_order.map((e) => (
            <div key={e.step} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-mono font-bold mr-2">{e.step}</span>
                <span>Chuyển tới vai trò {e.role}</span>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">Chờ {e.wait_seconds} giây</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
