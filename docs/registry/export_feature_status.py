#!/usr/bin/env python3
"""Xuất Sổ đăng ký chức năng (xlsx) sang feature-status.json.
Cách dùng: python export_feature_status.py Registry_Chuc_nang.xlsx feature-status.json [ma_build]"""
import sys, json, datetime
from openpyxl import load_workbook
MAP = {"Đang phát triển":"DEVELOPING","Sẵn sàng thử":"READY_FOR_TEST","Đã nghiệm thu":"ACCEPTED","Đang vận hành":"LIVE","Tạm khóa":"LOCKED"}
src = sys.argv[1]; dst = sys.argv[2]; build = sys.argv[3] if len(sys.argv) > 3 else "unreleased"
ws = load_workbook(src, data_only=True)["Sổ đăng ký"]
feats = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r[0]: continue
    status = MAP.get((r[9] or "Đang phát triển").strip())
    if status is None:
        raise SystemExit("Trạng thái không hợp lệ ở %s: %r" % (r[0], r[9]))
    since = r[11].strftime("%Y-%m-%d") if hasattr(r[11], "strftime") else (str(r[11]) if r[11] else None)
    feats.append({"code": r[0], "name": r[1], "group": r[2], "phase": r[3], "status": status, "since": since, "note": r[13] or ""})
out = {"version": 1, "generated_at": datetime.datetime.now().astimezone().isoformat(timespec="seconds"), "build": build, "features": feats}
with open(dst, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
print("Đã xuất %d mục, %d mục không ở trạng thái DEVELOPING" % (len(feats), sum(1 for x in feats if x["status"] != "DEVELOPING")))
