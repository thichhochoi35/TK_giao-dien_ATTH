#!/usr/bin/env node
/**
 * Kiểm tra tuân thủ Hồ sơ 01 §9 (tiêu chí nghiệm thu đội Thiết kế) — chạy: npm run audit
 * Thoát mã 1 nếu có mục FAIL. Mục WARN là điểm mở đã biết, cần quyết định của QLDA.
 */
import fs from 'fs';
import path from 'path';

const EXPECTED_CODES = 182; // Hồ sơ 01 §9.2 — Sổ đăng ký chuẩn
const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const walk = (d) =>
  fs.readdirSync(path.join(root, d), {withFileTypes: true}).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
const srcFiles = walk('src').filter((f) => /\.(ts|tsx|css)$/.test(f));
const results = [];
const check = (level, name, ok, detail = '') => results.push({level, name, ok, detail});

// 1) 37 màn hình, không trùng
const scr = read('src/data/screens.ts');
const ids = [...scr.matchAll(/id: '(SCR-\d{2})'/g)].map((m) => m[1]);
const expectedIds = Array.from({length: 37}, (_, i) => `SCR-${String(i + 1).padStart(2, '0')}`);
check('FAIL', 'Đủ 37 màn hình SCR-01..SCR-37', JSON.stringify([...new Set(ids)].sort()) === JSON.stringify(expectedIds), `${ids.length} mục`);

// 2) Registry (tự sinh từ Sổ chuẩn) ↔ feature-status.json ↔ màn hình
const catalogSrc = read('src/data/registry.catalog.ts');
const regItems = catalogSrc
  .split('\n')
  .filter((l) => l.startsWith('  {"code"'))
  .map((l) => JSON.parse(l.trim().replace(/,$/, '')));
check('FAIL', `Sổ đăng ký đủ ${EXPECTED_CODES} mã (Hồ sơ 01 §9.2)`, regItems.length === EXPECTED_CODES, `hiện có ${regItems.length}`);
check('FAIL', 'Mã chức năng không trùng', new Set(regItems.map((r) => r.code)).size === regItems.length);
const mapped = regItems.filter((r) => r.screens.length && r.screens.every((s) => expectedIds.includes(s)));
check('FAIL', `${EXPECTED_CODES}/${EXPECTED_CODES} mã ánh xạ tới màn hình hợp lệ (§9.2)`, mapped.length === regItems.length, `${mapped.length}/${regItems.length}`);
const usedScreens = new Set(regItems.flatMap((r) => r.screens));
const noCodeOk = ['SCR-26', 'SCR-35', 'SCR-36']; // màn hình không có mã riêng trong Sổ (Hồ sơ 01 §3)
check('FAIL', 'Mọi màn hình khác đều có ≥1 mã chức năng', expectedIds.filter((id) => !usedScreens.has(id) && !noCodeOk.includes(id)).length === 0, expectedIds.filter((id) => !usedScreens.has(id) && !noCodeOk.includes(id)).join(', '));

const pub = JSON.parse(read('public/feature-status.json'));
const VALID = ['DEVELOPING', 'READY_FOR_TEST', 'ACCEPTED', 'LIVE', 'LOCKED'];
check('FAIL', 'feature-status.json: mọi mục mặc định DEVELOPING (§9.4)', pub.features.every((f) => f.status === 'DEVELOPING'));
check('FAIL', 'feature-status.json: trạng thái hợp lệ', pub.features.every((f) => VALID.includes(f.status)));
const byCode = new Map(pub.features.map((f) => [f.code, f]));
check('FAIL', 'feature-status.json khớp Sổ chuẩn (mã, tên, nhóm, giai đoạn)', pub.features.length === regItems.length && regItems.every((r) => { const f = byCode.get(r.code); return f && f.name === r.name && f.group === r.group && f.phase === r.phase; }),
  regItems.filter((r) => { const f = byCode.get(r.code); return !(f && f.name === r.name && f.group === r.group && f.phase === r.phase); }).slice(0, 5).map((r) => r.code).join(', '));
check('FAIL', 'fixtures/feature-status.json giống public/', read('fixtures/feature-status.json') === read('public/feature-status.json'));

// 3) Quét mã nguồn (§9.5, §10)
const joined = srcFiles.map((f) => [f, read(f)]);
const hits = (re, skip = () => false) => joined.flatMap(([f, t]) => t.split('\n').map((l, i) => ({f, i: i + 1, l})).filter((x) => re.test(x.l) && !skip(x)));
const generic = hits(/(['"`>])\s*(An toàn|Bình thường)\s*(['"`<])/);
check('FAIL', 'Không có nhãn "An toàn"/"Bình thường" chung chung (§9.5)', generic.length === 0, generic.map((x) => `${x.f}:${x.i}`).join(', '));
const storage = hits(/\b(localStorage|sessionStorage|indexedDB)\s*[.[]/);
check('FAIL', 'Không dùng localStorage/sessionStorage/indexedDB (§7)', storage.length === 0, storage.map((x) => `${x.f}:${x.i}`).join(', '));
const forbidden = hits(/thủ phạm|nạn nhân|nhận diện khuôn mặt|face[- ]?recognition/i);
check('FAIL', 'Không có từ ngữ/tính năng bị cấm (§5.7, §10)', forbidden.length === 0, forbidden.map((x) => `${x.f}:${x.i}`).join(', '));
const html = read('index.html');
const ext = [...(html + joined.map(([, t]) => t).join('\n')).matchAll(/https?:\/\/[^\s'"`)<>]+/g)].map((m) => m[0]).filter((u) => !/w3\.org/.test(u));
check('FAIL', 'Không tải tài nguyên ngoài (§7)', ext.length === 0, ext.slice(0, 3).join(', '));
check('FAIL', 'Dữ liệu mẫu: không có bản ghi is_mock=false (§9.5)', !/is_mock:\s*false/.test(read('src/data/fixtures.ts')));
check('FAIL', 'Có CSP trong cấu hình build (§7)', /Content-Security-Policy/.test(read('vite.config.ts')));
check('FAIL', 'feature-status.json không bị precache (Hồ sơ 00 §5.3)', /globIgnores:\s*\[[^\]]*feature-status\.json/.test(read('vite.config.ts')));
check('FAIL', 'Không có bí mật/khóa trong .env.example', !/(API_KEY|SECRET)\s*=\s*"?[A-Za-z0-9_-]{12,}/.test(read('.env.example')));

let fail = 0;
for (const r of results) {
  const tag = r.ok ? 'PASS' : r.level === 'WARN' ? 'WARN' : 'FAIL';
  if (!r.ok && r.level === 'FAIL') fail++;
  console.log(`${tag}  ${r.name}${r.detail && !r.ok ? `\n      → ${r.detail}` : ''}`);
}
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} đạt, ${fail} lỗi, ${results.filter((r) => !r.ok && r.level === 'WARN').length} cảnh báo`);
process.exit(fail ? 1 : 0);
