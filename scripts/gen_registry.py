#!/usr/bin/env python3
"""Sinh src/data/registry.catalog.ts từ Sổ đăng ký chuẩn của QLDA.
Cách dùng: python scripts/gen_registry.py [docs/registry/Registry_Chuc_nang.xlsx]
Cột A–I của Sổ là cố định (đổi qua CR, Hồ sơ 00 §8) nên danh mục, giai đoạn và ánh xạ màn hình
trong giao diện luôn sinh từ đây — không sửa tay. Trạng thái (cột J–N) KHÔNG lấy từ đây mà từ feature-status.json."""
import json, re, sys
from openpyxl import load_workbook

src = sys.argv[1] if len(sys.argv) > 1 else "docs/registry/Registry_Chuc_nang.xlsx"
ws = load_workbook(src, data_only=True)["Sổ đăng ký"]
TYPE_D = {"EVD-05", "ZONE-05", "AI-07", "AI-09", "RULE-04"}  # thao tác loại D (Hồ sơ 00 §9.3)
items = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r[0]:
        continue
    screens = re.findall(r"SCR-\d{2}", str(r[5] or ""))
    items.append({
        "code": r[0], "name": r[1], "group": r[2], "phase": r[3], "milestone": r[4],
        "screens": screens, "wp": r[6] or "", "tst": r[7] or "", "ops": r[8] or "",
        "typeD": r[0] in TYPE_D,
    })

def ts(v):
    return json.dumps(v, ensure_ascii=False)

lines = [
    "// TỰ SINH bởi scripts/gen_registry.py từ docs/registry/Registry_Chuc_nang.xlsx — KHÔNG SỬA TAY.",
    "import {FeaturePhase} from '../types/contract';",
    "",
    "export interface RegistrySeed {",
    "  code: string;",
    "  name: string;",
    "  group: string;",
    "  phase: FeaturePhase;",
    "  milestone: string;",
    "  screens: string[];",
    "  wp: string;",
    "  tst: string;",
    "  ops: string;",
    "  typeD?: boolean;",
    "}",
    "",
    f"export const REGISTRY_CATALOG: RegistrySeed[] = [",
]
for it in items:
    lines.append("  {" + ", ".join(f"{ts(k)}: {ts(v)}" for k, v in it.items() if not (k == "typeD" and not v)) + "},")
lines.append("];")
open("src/data/registry.catalog.ts", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"Đã sinh {len(items)} mã chức năng.")
