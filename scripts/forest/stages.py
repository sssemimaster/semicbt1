"""레벨별 건물 모습. 1: Lv1~3, 2: Lv4~6(기본 그림), 3: Lv7~9, 4: Lv10"""
from stagekit import *
import stages_a, stages_b, stages_c
ALL={**stages_a.ALL,**stages_b.ALL,**stages_c.ALL}
def make(n,st):
    s=S(W,H); ALL[n](s,CX,BASE,st); return s
