import React, {useState} from 'react';
import {Check, Cpu, Database, FileCheck2, ShieldAlert, Sliders, X} from 'lucide-react';
import {DualApprovalHint, FeatureActionButton} from '../CommonPrimitives';
import {AppShellContext} from './ScreenContext';
import {makeIdempotencyKey} from '../../api/client';
import {SignalMode, SignalType} from '../../types/contract';
import {formatVnDateTime, getSignalModeLabel} from '../../utils/format';

export const Screen23ModelsAndSignals: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fMode = ctx.getFeature('AI-07');
  const [selectedSignal, setSelectedSignal] = useState<SignalType>('VID-05');
  const [targetMode, setTargetMode] = useState<SignalMode>('ALERT_LOW');
  const [reason, setReason] = useState('Đạt ngưỡng đánh giá chất lượng GĐ0, đề xuất chuyển sang ALERT_LOW (Luồng F6).');
  const [stepTwoConfirm, setStepTwoConfirm] = useState(false);

  const handleSubmitModeRequest = async () => {
    await ctx.apiClient.requestSignalModeChange(
      selectedSignal,
      targetMode,
      reason,
      `${ctx.viewerName} (${ctx.role})`
    );
    await ctx.refreshData();
    setStepTwoConfirm(false);
    ctx.pushToast(`Đã tạo yêu cầu chuyển ${selectedSignal} sang ${targetMode} — chuyển tới Hộp việc cần duyệt (SCR-26).`);
    ctx.navigateScreen('SCR-26');
  };

  return (
    <div className="space-y-6">
      {/* AI Hardware & Queue Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Tải cụm suy luận AI (AI-03)</div>
          <div className="text-xl font-bold font-mono mt-1 tabular-nums">GPU 74% · Hàng đợi 4 khung</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Tổng số loại tín hiệu (AI-04)</div>
          <div className="text-xl font-bold font-mono mt-1 tabular-nums">16 (9 Video · 7 Audio)</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Cảnh báo quá tải AI (AI-06)</div>
          <div className="text-sm font-semibold text-amber-700 dark:text-amber-400 mt-1">
            Node #2 đang giảm tần suất luồng SHADOW để ưu tiên ALERT_FULL
          </div>
        </div>
      </div>

      {/* Dedicated 2-step Signal Mode Switcher (Hồ sơ 01 §5.12 & Flow F6) */}
      <section className="rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Chuyển chế độ tín hiệu (Xác nhận hai bước — AI-07)
          </h2>
          <DualApprovalHint />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Loại tín hiệu</label>
            <select
              value={selectedSignal}
              onChange={(e) => setSelectedSignal(e.target.value as SignalType)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
            >
              {ctx.signals.map((s) => (
                <option key={s.signal_type} value={s.signal_type}>
                  {s.signal_type} ({s.signal_mode}) — {s.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Chế độ đích</label>
            <select
              value={targetMode}
              onChange={(e) => setTargetMode(e.target.value as SignalMode)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="OFF">OFF · Tắt</option>
              <option value="SHADOW">SHADOW · Thử nghiệm ngầm</option>
              <option value="ALERT_LOW">ALERT_LOW · Cảnh báo ngưỡng thấp</option>
              <option value="ALERT_FULL">ALERT_FULL · Cảnh báo đầy đủ</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Lý do & Căn cứ cổng G2</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
        </div>

        {!stepTwoConfirm ? (
          <FeatureActionButton feature={fMode} onClick={() => setStepTwoConfirm(true)}>
            Bước 1/2: Xem trước tác động chuyển chế độ
          </FeatureActionButton>
        ) : (
          <div className="p-4 rounded-lg border border-amber-400 bg-amber-50 dark:bg-amber-950/50 space-y-3">
            <div className="text-sm font-semibold text-amber-950 dark:text-amber-100">
              Bước 2/2 Xác nhận gửi duyệt hai người: Chuyển <span className="font-mono">{selectedSignal}</span> sang <span className="font-mono">{targetMode}</span>?
            </div>
            <div className="flex flex-wrap gap-2">
              <FeatureActionButton feature={fMode} onClick={() => void handleSubmitModeRequest()}>
                Xác nhận gửi yêu cầu (cần người thứ hai duyệt)
              </FeatureActionButton>
              <button
                type="button"
                onClick={() => setStepTwoConfirm(false)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Hủy bước 2
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 16 Signals Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Mã tín hiệu</th>
              <th className="py-3 px-4">Mô tả</th>
              <th className="py-3 px-4">Mô hình</th>
              <th className="py-3 px-4">Ngưỡng KĐ</th>
              <th className="py-3 px-4">Chế độ hiện tại</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {ctx.signals.map((sig) => (
              <tr key={sig.signal_type}>
                <td className="py-2.5 px-4 font-mono text-xs font-bold">{sig.signal_type}</td>
                <td className="py-2.5 px-4 text-sm">{sig.title}</td>
                <td className="py-2.5 px-4 font-mono text-xs">{sig.model_version}</td>
                <td className="py-2.5 px-4 font-mono text-xs tabular-nums">{sig.threshold.toFixed(2)}</td>
                <td className="py-2.5 px-4 text-xs font-semibold">
                  {getSignalModeLabel(sig.signal_mode)}
                  {sig.pending_approval_id && (
                    <span className="ml-2 text-amber-700 dark:text-amber-400">(Đang chờ duyệt)</span>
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

export const Screen24RulesAndThresholds: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fRule = ctx.getFeature('RULE-04');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Quy tắc Risk Engine & Ngưỡng khởi điểm KĐ (RULE-01..07)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo Hồ sơ 00 §1: Giá trị ghi “KĐ” là ngưỡng khởi điểm, thay đổi ngưỡng là thao tác loại D và cần ghi Sổ thay đổi.
          </p>
        </div>
        <DualApprovalHint />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-4">Mã quy tắc</th>
              <th className="py-3 px-4">Điều kiện kết hợp</th>
              <th className="py-3 px-4">Mức cảnh báo</th>
              <th className="py-3 px-4">Ngưỡng KĐ</th>
              <th className="py-3 px-4 text-right">Thao tác loại D</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {[
              {id: 'RUL-01', cond: 'VID-01 + độ tin cậy ≥ 0.78 trong 4s', lvl: 'Mức 1', kd: 'KĐ = 0.78'},
              {id: 'RUL-02', cond: 'AUD-02 kéo dài ≥ 5s tại khu vực cầu thang', lvl: 'Mức 2', kd: 'KĐ = 0.79'},
              {id: 'RUL-03', cond: 'VID-04 vượt hàng rào ROI giờ học', lvl: 'Mức 3', kd: 'KĐ = 0.75'},
              {id: 'RUL-04', cond: 'VID-07 nán lại quá 180s cổng phụ', lvl: 'Mức 4', kd: 'KĐ = 0.68'},
            ].map((r) => (
              <tr key={r.id}>
                <td className="py-3 px-4 font-mono text-xs font-bold">{r.id}</td>
                <td className="py-3 px-4">{r.cond}</td>
                <td className="py-3 px-4 font-semibold">{r.lvl}</td>
                <td className="py-3 px-4 font-mono text-xs">{r.kd}</td>
                <td className="py-3 px-4 text-right">
                  <FeatureActionButton
                    feature={fRule}
                    variant="secondary"
                    onClick={() => ctx.pushToast(`Đã gửi đề xuất sửa ngưỡng ${r.id} tới Hộp duyệt hai người.`)}
                  >
                    Đề xuất đổi ngưỡng
                  </FeatureActionButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const Screen25Keywords: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fKw = ctx.getFeature('AI-09');
  const [keywords, setKeywords] = useState([
    {code: 'KW-01', label: 'Từ khóa cầu cứu khẩn cấp nhóm 1 (P2)', mode: 'OFF'},
    {code: 'KW-02', label: 'Từ khóa báo động va chạm / ngã (P2)', mode: 'OFF'},
  ]);
  const [newKw, setNewKw] = useState('');

  return (
    <div className="max-w-3xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Danh mục từ khóa âm thanh (AI-09 · Đợt P2)</h2>
        <DualApprovalHint />
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nhập nhóm từ khóa mới..."
          value={newKw}
          onChange={(e) => setNewKw(e.target.value)}
          className="flex-1 min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
        />
        <FeatureActionButton
          feature={fKw}
          onClick={() => {
            if (!newKw.trim()) return;
            setKeywords((prev) => [...prev, {code: `KW-0${prev.length + 1}`, label: newKw.trim(), mode: 'OFF'}]);
            setNewKw('');
            ctx.pushToast('Đã gửi đề xuất bổ sung từ khóa (cần người thứ hai duyệt).');
          }}
        >
          Thêm (Loại D)
        </FeatureActionButton>
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {keywords.map((k) => (
          <div key={k.code} className="py-3 flex items-center justify-between text-sm">
            <span><strong className="font-mono mr-2">{k.code}</strong>{k.label}</span>
            <span className="font-mono text-xs text-slate-500">{k.mode}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Screen26DualApprovals: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fAppr = ctx.getFeature('EVD-05');

  const handleDecision = async (approvalId: string, approved: boolean) => {
    await ctx.apiClient.decideApproval(
      approvalId,
      approved,
      `${ctx.viewerName} (${ctx.role})`,
      makeIdempotencyKey('apr')
    );
    await ctx.refreshData();
    ctx.pushToast(approved ? 'Đã duyệt với tư cách người thứ hai (Luồng F6/F7).' : 'Đã từ chối yêu cầu loại D.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
            Hộp việc cần duyệt hai người (Mọi thao tác loại D)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Nguyên tắc bốn mắt: Người duyệt thứ hai phải khác người đề xuất. Kết hợp kiểm tra vai trò R1, R2, R5.
          </p>
        </div>
        <DualApprovalHint />
      </div>

      <div className="space-y-3">
        {ctx.approvals.map((apr) => (
          <div
            key={apr.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-base">{apr.action_label}</div>
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded ${
                apr.status === 'PENDING'
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                  : apr.status === 'APPROVED'
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
              }`}>
                {apr.status}
              </span>
            </div>

            <div className="text-sm text-slate-700 dark:text-slate-300">
              <strong>Lý do:</strong> {apr.reason}
            </div>
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              Người đề xuất: {apr.requested_by} · Thời điểm: {formatVnDateTime(apr.requested_at)}
              {apr.second_approver && ` · Người duyệt 2: ${apr.second_approver}`}
            </div>

            {apr.status === 'PENDING' && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <FeatureActionButton
                  feature={fAppr}
                  onClick={() => void handleDecision(apr.id, true)}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Duyệt (Người thứ hai)
                </FeatureActionButton>
                <FeatureActionButton
                  feature={fAppr}
                  variant="danger"
                  onClick={() => void handleDecision(apr.id, false)}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  Từ chối
                </FeatureActionButton>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Screen27StoragePolicy: React.FC<{ctx: AppShellContext}> = ({ctx}) => {
  const fStore = ctx.getFeature('STORE-01');
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" aria-hidden="true" />
          Chính sách lưu giữ dữ liệu (STORE-01, STORE-03)
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
            <span>Clip sự kiện SHADOW</span>
            <span className="font-mono font-bold">14 ngày</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
            <span>Clip cảnh báo đã xác minh (chưa gắn vụ việc)</span>
            <span className="font-mono font-bold">30 ngày</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-200 dark:border-slate-800">
            <span>Bằng chứng vụ việc đang khóa giữ (Legal Hold)</span>
            <span className="font-mono font-bold">Không xóa tự động</span>
          </div>
        </div>
        <FeatureActionButton
          feature={fStore}
          variant="secondary"
          onClick={() => ctx.pushToast('Đã lưu chính sách lưu giữ dữ liệu mẫu.')}
        >
          Cập nhật chính sách
        </FeatureActionButton>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h3 className="text-base font-bold flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" aria-hidden="true" />
          Dung lượng lưu trữ máy chủ trường học (STORE-02)
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span>Đã sử dụng: 2.1 TB / 4.0 TB (52.5%)</span>
            <span>Dự kiến còn 24 ngày</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-700 w-[52.5%]" />
          </div>
        </div>
      </section>
    </div>
  );
};
