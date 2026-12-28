# UI 조각: 나무 테두리 종이 패널, 버튼, 칩
from kit import *
import base64,io
def uri(s):
    b=io.BytesIO(); s.img().save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def panel():
    s=S(24,24); q=s.rect(1,1,22,22)&~(s.rect(1,1,1,1)|s.rect(22,1,1,1)|s.rect(1,22,1,1)|s.rect(22,22,1,1))
    s.flat(s.rect(0,1,24,22)|s.rect(1,0,22,24),OUT); s.put(q,'wood',np.where((s.X==1)|(s.Y==1),5,np.where((s.X==22)|(s.Y==22),2,3.6)))
    s.flat(s.rect(5,5,14,14),R['wood'][1]); s.flat(s.rect(6,6,12,12),(250,240,214));
    for x,y in((3,3),(20,3),(3,20),(20,20)): s.px(x,y,R['gold'][4])
    return s
def btn(ramp,down=False):
    s=S(16,16); s.flat(s.rect(0,1,16,14)|s.rect(1,0,14,16),OUT); q=s.rect(1,1,14,14); s.put(q,ramp,3 if not down else 2.4)
    if not down: s.put(s.rect(1,1,14,1)|s.rect(1,1,1,12),ramp,5); s.put(s.rect(1,12,14,3),ramp,1.6)
    else: s.put(s.rect(1,1,14,2),ramp,1.4)
    return s
def card(on=False):
    s=S(12,12); s.flat(s.rect(0,1,12,10)|s.rect(1,0,10,12),(196,160,118)); s.flat(s.rect(1,1,10,10),(255,250,234) if not on else (255,244,204)); s.flat(s.rect(1,10,10,1),(232,212,178)); return s
def chip():
    s=S(12,12); s.flat(s.rect(0,1,12,10)|s.rect(1,0,10,12),OUT); s.flat(s.rect(1,1,10,10),(74,48,52)); s.flat(s.rect(1,1,10,1),(120,82,74)); return s
def plate():
    s=S(24,24); s.flat(s.rect(0,1,24,22)|s.rect(1,0,22,24),OUT); q=s.rect(1,1,22,22); s.put(q,'wood',np.where(s.Y==1,5,np.where(s.Y>20,1.4,2.6))); s.put(s.rect(1,2,1,18)|s.rect(22,2,1,18),'wood',1.6)
    for x in (3,20): s.px(x,4,R['gold'][5]); s.px(x,5,R['gold'][2])
    return s
UI=dict(plate=plate(),red=btn('red'),panel=panel(),green=btn('leaf'),teal=btn('teal'),gold=btn('gold'),grey=btn('stone'),card=card(),cardon=card(True),chip=chip())
if __name__=='__main__':
    import json; json.dump({k:uri(v) for k,v in UI.items()},open('ui.json','w'))
