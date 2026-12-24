# Malzemeler: (renk, isimce tur). Boya islevi: baslica renk + kabartma + kir + parlak kenar
import numpy as np
from yont import *
MT=['ten','sac','demir','altin','deri','koyuderi','kurk','kurkk','boy','boyk','kemik','goz','ahsap','agiz','at','yele','toynak','postk','postb','boya','tel','kirmizi']
I={k:i for i,k in enumerate(MT)}
C=dict(ten='c98a5c',sac='2a1a12',demir='8390a0',altin='d08f22',deri='7a4a28',koyuderi='43291c',kurk='b08d63',kurkk='5a4334',boy='cfcfcf',boyk='8d8d8d',kemik='e6d6ae',goz='f2ead8',ahsap='6b4426',agiz='8a4636',at='8a5a34',yele='241711',toynak='3a2c25',postk='6d6a6c',postb='c9c2b4',boya='2e62a8',tel='4f545e',kirmizi='a3221c')
C={k:np.array([int(v[i:i+2],16)/255 for i in(0,2,4)],F) for k,v in C.items()}
PAL=np.stack([C[k] for k in MT])
MASK=np.array([k in('boy','boyk') for k in MT])
def boya(p,n,m,P,TUM,ozel=None):
    e=.011
    d0=deger(P,p)[0];lap=0
    for i in range(3):
        o=np.zeros(3,F);o[i]=e;lap=lap+deger(P,p+o)[0]+deger(P,p-o)[0]
    lap=(lap-6*d0)/e  # + disbukey, - girinti
    ao=0
    for h,w in((.02,.3),(.06,.35),(.15,.35)):ao=ao+w*np.clip(deger(TUM,p+n*h)[0]/h,0,1)
    c=PAL[m].copy();b=fbm(p,9,3)-.5;f=ns(p,(70,16,70))-.5;y=n[:,1]
    is_=lambda *k:np.isin(m,[I[x] for x in k])
    k=1+b*.55+f*.16
    fur=is_('kurk','kurkk','sac','yele','postk','postb');k=np.where(fur,1+(ns(p,(62,13,62))-.5)*1.15+b*.4,k)
    met=is_('demir','altin','tel');s=np.clip(fbm(p,(16,30,16),2),0,1);k=np.where(met,.72+s*.5+np.clip(n[:,1]*.6+n[:,2]*.25,0,1)**2*.85,k)
    c=c*k[:,None]
    # sicak isik, soguk golge
    c=c*(1+np.stack([y*.10,y*.05,-y*.05],1))
    ed=np.clip(lap*1.1-.12,0,1)*np.where(met,1.,np.where(fur,.12,.5));c=c+ed[:,None]*np.where(met[:,None],np.where((m==I['altin'])[:,None],np.array([.26,.20,.06],F),np.array([.42,.42,.40],F)),np.array([.26,.21,.14],F))
    cav=np.clip(-lap*1.6-.04,0,1)*.55;c=c*(1-cav[:,None]*np.array([.85,.95,.9],F))
    if ozel is not None:c=ozel(p,n,m,c,I)
    a=np.clip(ao,0,1)**.85;c=c*(np.array([.30,.24,.34],F)+(1-np.array([.30,.24,.34],F))*a[:,None])
    c=c*(.86+.22*np.clip(y*.5+.5,0,1))[:,None]*1.12
    return np.clip(c,0,1),MASK[m]
