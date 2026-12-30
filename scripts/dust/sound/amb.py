"""바탕 소리(이어 도는 14초)"""
import sfx; from sfx import *
def loopy(y,name,db):
    c=int(1.5*SR); n=int(14*SR); y=y[:n+c]; w=np.linspace(0,1,c); z=y[:n].copy(); z[:c]=y[:c]*np.sqrt(w)+y[n:n+c]*np.sqrt(1-w)
    a=np.stack([z,np.roll(z,int(3.1*SR))*.55+z*.45],1); a*=10**((db-lufs(a))/20); a=np.concatenate([a[-int(.25*SR):],a,a[:int(.25*SR)]]); print(name,round(lufs(a),1),round(float(np.abs(a).max()),2)); save(limit(a),f'../../../game/dust/audio/amb_{name}.mp3',64)
D=15.6;o=dict(d=D,a=.001,f=.001,loop=1)
loopy(mix(L(FS+'fridge-1',.9,.9,**o),L(FS+'generator-1',.12,.5,lp=700,**o),L(FS+'fridge-2',.3,1,lp=2500,**o)),'hum',-33)
loopy(mix(L(OG+'wind-4',.5,.55,**o),L(FS+'fridge-3',.5,1.1,**o),L(OG+'ocean_wave-1',.18,.4,lp=900,**o),L(GO+'gong_roll_long_f',.12,.4,lp=600,**o)),'ruin',-30)
loopy(mix(L(OG+'rain-2',.9,.9,**o),L(OG+'rain-1',.35,.9,**o)),'rain',-31)
loopy(mix(L(FS+'generator-2',.9,.5,**o),L(FS+'traffic-2',.45,.7,lp=1400,**o)),'bus',-30)
loopy(mix(L(OG+'wind-4',.5,.7,s=3,**o),L(FS+'traffic-1',.45,.6,lp=900,**o),L(FS+'fridge-1',.3,.7,lp=500,**o)),'out',-33)
