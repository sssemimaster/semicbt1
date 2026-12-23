"""무료 이론이 유료(심화 이론) 전용 그림을 쓰고 있지 않은지 점검한다.

scripts/diagram_rules.py 의 DIAGRAMS 설명에 '글 전용'(장비 심화 글 전용, 현장·설계·분석·품질 직무 글 전용)이 붙은 그림은
유료 글에서만 쓴다. 심화 이론이 아닌 이론이 그 그림을 쓰면 오류로 알리고 종료 코드 1 을 돌려준다.
사용: python3 scripts/check_paid_diagrams.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from diagram_rules import DIAGRAMS  # noqa: E402

PAID_CATEGORY = "심화 이론"
paid_only = {k for k, v in DIAGRAMS.items() if "글 전용" in v}
theories = json.loads((ROOT / "data" / "theories.json").read_text(encoding="utf-8"))

bad = []
for t in theories:
    if t.get("category") == PAID_CATEGORY:
        continue
    for d in re.findall(r"\{\{diagram:([^|}]+)", t.get("content", "")):
        d = d.strip()
        if d in paid_only:
            bad.append((t["id"], t["title"], d))

if bad:
    print("무료 이론에 유료 전용 그림이 들어 있습니다:")
    for i, title, d in bad:
        print(f"  {i} {title}: {d}")
    sys.exit(1)
print(f"확인 완료: 유료 전용 그림 {len(paid_only)}개, 무료 이론에서 쓰는 것 없음")
