import sys,json,os,numpy as np
from multiprocessing import Pool
from yont import *
from mal import *
m=I
def bas_yuz(w=0):  # yuz: kafa merkezi (0,1.80,.02)
    return [(.035,[(ell((0,1.82,-.005),(.125,.155,.14)),m['ten']),(ell((0,1.735,.045),(.095,.085,.085)),m['ten']),(ayna(ell((.058,1.785,.085),(.042,.032,.035))),m['ten']),
      (cap((0,1.835,.125),(0,1.775,.162),.016,.028),m['ten']),(ayna(cap((.022,1.862,.128),(.085,1.858,.098),.02,.016)),m['ten']),(ayna(ell((.13,1.80,0),(.022,.045,.03))),m['ten']),(ell((0,1.69,.085),(.045,.035,.035)),m['ten'])]),
     (0,[(ayna(ell((.047,1.826,.117),(.027,.018,.018))),m['goz'])]),
     (.012,[(kab(ayna(cap((.02,1.858,.143),(.092,1.872,.095),.013,.007)),tuy(.008)),m['sac'])]),  # kas
     (.02,[(kab(ayna(cap((.012,1.748,.158),(.075,1.715,.125),.018,.013)),tuy(.012)),m['sac']),(kab(ayna(cap((.075,1.715,.125),(.092,1.61,.12),.014,.004)),tuy(.012)),m['sac'])]),  # sarkik biyik
     (.03,[(kab(ell((0,1.675,.085),(.075,.06,.05)),tuy(.018)),m['sac']),(kab(cap((0,1.66,.10),(0,1.52,.135),.05,.012),tuy(.022)),m['sac'])])]
def el(c,e=None,x=1):  # yumruk
    c=np.array(c,F);return [(.03,[(ell(c,(.062,.068,.066),e),m['koyuderi']),(cap(c+(-.02*x,-.02,.045),c+(.03*x,-.005,.05),.024),m['koyuderi']),(cap(c+(-.03*x,.03,.03),c+(.02*x,.04,.045),.02),m['koyuderi'])])]
def cizme(x=.15):
    return [(.03,[(cap((x,.50,0),(x,.13,-.005),.098,.082),m['deri']),(ell((x,.085,.075),(.088,.075,.165)),m['deri']),(cap((x,.09,.19),(x,.155,.265),.045,.014),m['deri'])]),
      (.0,[(box((x,.018,.07),(.092,.02,.165),None,.018),m['koyuderi'])]),
      (.01,[(kab(tor((x,.50,0),.10,.043),tuy(.03)),m['kurk'])]),
      (0,[(tor((x,.20,-.002),.088,.014),m['koyuderi']),(tor((x,.34,0),.095,.014),m['koyuderi']),(box((x,.20,.088),(.026,.024,.014),None,.008),m['altin']),(box((x,.34,.092),(.026,.024,.014),None,.008),m['altin'])])]
def govdeA():
    gg=lambda p:deger([(.10,[(ell((0,1.40,0),(.292,.175,.21)),0),(ell((0,1.17,0),(.222,.19,.172)),0),(ayna(ell((.11,1.42,.085),(.13,.10,.125))),0)])],p)[0]
    zirh=kab(kes(kes(gg,(0,1,0),1.53),(0,-1,0),-1.07),lam((0,0),5,15,.016))
    return [(.05,[(ell((0,1.28,-.01),(.235,.29,.185)),m['boy']),(ell((0,1.02,0),(.215,.13,.175)),m['boy']),(cap((0,1.5,-.01),(0,1.66,0),.085,.07),m['ten'])]),
      (0,[(zirh,m['demir'])]),
      (0,[(tor((0,1.06,0),.232,.022,None,1,.82,1.5),m['altin'])]),
      (.012,[(kab(tor((0,1.555,-.01),.165,.062,(8,0,0),1.12,.95),tuy(.035)),m['kurk'])]),
      (.0,[(sil((0,1.30,.212),.075,.016,(90,0,0),.01),m['altin']),(tor((0,1.30,.228),.05,.009,(90,0,0)),m['koyuderi']),(ell((0,1.30,.232),(.026,.026,.018)),m['kirmizi'])]),
      (0,[(etek(1.05,.56,.225,.335,1,.86,.02,.028,7,.24),m['boy'])]),
      (0,[(kab(etek(1.03,.70,.245,.325,1,.86,.02,.012,7,.55),lam((0,0),4.2,12,.013)),m['demir'])]),
      (0,[(sil((0,1.02,0),.245,.045,None,.015,1.18),m['koyuderi']),(box((0,1.02,.232),(.062,.052,.022),None,.014),m['altin']),(ell((0,1.02,.252),(.026,.024,.014)),m['kirmizi']),(ayna(box((.15,1.02,.205),(.02,.036,.018),(0,30,0),.008)),m['altin'])]),
      (.01,[(cap((.25,1.00,.05),(.33,.62,-.18),.030,.026),m['koyuderi']),(cap((.235,1.06,.09),(.225,1.12,.14),.02),m['deri']),(box((.243,1.035,.075),(.055,.014,.022),(-25,20,0),.008),m['altin']),(sil((.33,.61,-.185),.032,.03,(25,0,0),.008),m['altin'])]),
      (0,[(cap((-.10,.98,.21),(-.115,.60,.285),.036,.052),m['boyk'])])]
def omuz(x,buyuk=1.):  # katli omuzluk; x>0 icin, ayna disarida
    b=buyuk
    return [(0,[(kab(kes(ell((x+.035,1.505,0),(.165*b,.115*b,.175*b),(0,0,-22)),(-.35,-1,0),-1.45),lam((x+.03,0),4,18,.010)),m['demir'])]),
      (0,[(tor((x+.055,1.455,0),.150*b,.016,(0,0,-22),1,1.1),m['altin'])]),
      (0,[(kes(ell((x+.085,1.43,0),(.135*b,.085*b,.155*b),(0,0,-30)),(-.45,-1,0),-1.42),m['demir']),(tor((x+.10,1.395,0),.122*b,.013,(0,0,-30),1,1.12),m['altin'])]),
      (0,[(sil((x+.05,1.615,0),.034,.02,(0,0,-22),.008),m['altin']),(cap((x+.055,1.62,0),(x+.075,1.70,0),.022,.004),m['altin'])])]
def ustkol(x=.36):
    return omuz(.345,1.22)+[(.02,[(cap((x,1.46,0),(x+.09,1.17,-.01),.098,.078),m['boy'])]),(0,[(tor((x+.055,1.29,0),.09,.013,(0,0,17)),m['altin'])])]
def onkol(x=.45):
    d=(x+.05,.90,.04)
    return [(.02,[(cap((x,1.17,-.01),(x+.045,.98,.03),.082,.072),m['boy'])]),
      (0,[(kab(sil((x+.03,1.05,.015),.092,.085,(12,0,10),.014,1,.078),lam((x+.03,.015),3,24,.006)),m['demir']),(tor((x+.045,.968,.034),.078,.014,(12,0,10)),m['altin']),(tor((x+.013,1.13,-.002),.094,.014,(12,0,10)),m['altin'])])]+el(d)
def ustbacak(x=.15):
    return [(.02,[(cap((x*.8,.98,0),(x,.55,.005),.122,.10),m['koyuderi'])])]
def dizlik(x=.15):
    return [(0,[(kes(ell((x,.575,.075),(.078,.088,.06)),(0,0,-1),-.06),m['demir']),(ell((x,.575,.125),(.026,.03,.022)),m['altin'])])]
def migferA():
    k=kes(ell((0,1.90,-.01),(.168,.235,.18)),(0,-1,0),-1.885)
    return [(0,[(k,m['demir'])]),(0,[(tor((0,1.895,-.008),.162,.022,None,1,1.08,1.35),m['altin'])]),
      (.0,[(cap((0,1.90,.172),(0,2.12,.02),.015,.012),m['altin']),(cap((0,1.90,-.19),(0,2.12,-.03),.015,.012),m['altin']),(ayna(cap((.165,1.90,-.01),(.012,2.125,-.01),.015,.012)),m['altin']),(cap((0,1.89,.17),(0,1.80,.175),.017,.012),m['altin'])]),
      (.0,[(cap((0,2.11,-.01),(0,2.22,-.01),.038,.012),m['altin']),(ell((0,2.20,-.01),(.03,.022,.03)),m['altin'])]),
      (.02,[(kab(cap((0,2.23,-.01),(0,2.27,-.09),.024,.045),tuy(.03)),m['kirmizi']),(kab(cap((0,2.27,-.09),(0,1.98,-.27),.052,.018),tuy(.045)),m['kirmizi'])]),
      (0,[(kab(lambda p:np.maximum(np.maximum(np.abs(ell((0,1.80,-.02),(.178,.26,.175))(p))-.018,p[:,1]-1.89),np.maximum(1.60-p[:,1],p[:,2]-.055)),lam((0,-.02),5,26,.008)),m['demir'])])]
def pelerin(dip=.42,mt='boy'):
    def f(p):
        t=np.clip((1.56-p[:,1])/(1.56-dip),0,1);x=p[:,0];w=.24+.15*t;z=-.20-.17*t**.9+np.sin(x*17+.6)*.032*t+(x*x)*.75
        d=np.abs(p[:,2]-z)-.013;d=np.maximum(d,np.abs(x)-w);d=np.maximum(d,p[:,1]-1.57);return np.maximum(d,dip+.02*np.sin(x*23)-p[:,1])*.7
    return [(0,[(f,m[mt])])]
def ozelA(p,n,mt,c,I):
    x,y,z=p.T
    g=mt==I['goz'];r=np.hypot(np.abs(x)-.047,y-1.826);c=np.where(g[:,None],np.array([.93,.86,.74],F)*(1-.55*np.clip((y-1.832)/.012,0,1))[:,None],c);c=np.where((g&(r<.0115))[:,None],np.array([.30,.17,.07],F),c);c=np.where((g&(r<.006))[:,None],np.array([.04,.03,.03],F),c)
    # yuzde allik ve cizgiler
    t=mt==I['ten'];al=np.exp(-((np.abs(x)-.07)**2+(y-1.775)**2)/.0011)*.35*t;c=c*(1-al[:,None]*np.array([0,.35,.4],F));bu=np.exp(-((x)**2+(y-1.775)**2)/.0006)*.3*t*(z>.1);c=c*(1-bu[:,None]*np.array([0,.3,.3],F))
    # kaftan kenarlari
    b=(mt==I['boy'])|(mt==I['boyk']);alt=b&(y<.63)&(y>.45);c=np.where((alt&(y>.585)&(y<.625))[:,None],np.array([.80,.56,.2],F)*(.7+.5*ns(p,60))[:,None],c)
    return c
def BOSLUK(x):return x
def A():
    P={'govde':govdeA(),'bas':bas_yuz()+migferA(),'pelerin':pelerin(),'ustkolL':ustkol(),'onkolL':onkol(),'ustbacakL':ustbacak(),'altbacakL':cizme()+dizlik()}
    return P,ozelA,{'govde':2600,'bas':2400,'pelerin':700,'ustkolL':1000,'onkolL':800,'ustbacakL':200,'altbacakL':800}
# ---- C: kurt postlu akinci
def C_():
    ten=m['ten']
    vuc=lambda p:deger([(.055,[(ell((0,1.36,0),(.265,.20,.175)),0),(ell((0,1.14,0),(.205,.20,.155)),0),(ayna(ell((.115,1.41,.10),(.125,.095,.085))),0)])],p)[0]
    karin=lambda p:-.012*np.clip(np.cos(p[:,0]*62)*.5+.5,0,1)*np.clip(np.cos((p[:,1]-1.21)*66)*.5+.5,0,1)*(p[:,2]>.05)*(np.abs(p[:,0])<.095)*(p[:,1]<1.27)*(p[:,1]>1.06)
    g=[(.055,[(ell((0,1.36,0),(.265,.20,.175)),ten),(kab(ell((0,1.14,0),(.205,.20,.155)),lambda p:-karin(p)),ten),(ayna(ell((.115,1.41,.10),(.125,.095,.085))),ten),(cap((0,1.5,-.01),(0,1.66,0),.10,.08),ten),(ayna(cap((.10,1.57,-.02),(.27,1.50,-.01),.075,.08)),ten)]),
      (0,[(lambda p:np.maximum(np.abs(vuc(p)-.012)-.014,np.abs(p[:,0]*.7-(p[:,1]-1.30)*.72)-.038)*.8,m['koyuderi'])]),
            (0,[(kab(etek(1.04,.62,.225,.315,1,.88,.024,.03,8,.3),lambda p:0),m['deri'])]),
      (.0,[(kab(etek(1.05,.80,.245,.33,1,.88,.03,.02,6,.75),tuy(.04)),m['postk'])]),
      (0,[(sil((0,1.02,0),.24,.06,None,.015,1.18),m['koyuderi']),(tor((0,1.075,0),.245,.012,None,1.16,1),m['altin']),(tor((0,.965,0),.245,.012,None,1.16,1),m['altin']),(sil((0,1.02,.235),.082,.02,(90,0,0),.012),m['altin']),(ell((0,1.02,.258),(.035,.035,.02)),m['tel'])]),
      (0,[(cap((-.09,.97,.22),(-.10,.55,.28),.05,.065),m['boy'])]),
      # sirtta balta
      (0,[(cap((-.22,1.0,-.30),(.26,1.74,-.27),.022),m['ahsap'])]),(0,[(eksi(eksi(ell((.36,1.60,-.27),(.19,.19,.03)),ell((.20,1.76,-.27),(.17,.17,.2))),ell((.20,1.50,-.27),(.09,.12,.2),(0,0,30))),m['demir'])]),(0,[(tor((.215,1.675,-.27),.035,.02,(0,0,-33)),m['altin'])])]
    kafa=bas_yuz()+[
      (.05,[(kab(eksi(ell((0,1.86,-.05),(.205,.245,.225)),ell((0,1.76,.12),(.135,.18,.2))),tuy(.04)),m['postk']),
        (kab(ell((0,2.035,.085),(.115,.085,.135),(12,0,0)),tuy(.02)),m['postk']),(kab(cap((0,2.02,.16),(0,1.985,.30),.07,.045),tuy(.012)),m['postk']),
        (kab(ayna(cap((.10,2.09,-.02),(.145,2.235,-.055),.052,.012)),tuy(.016)),m['postk'])]),
      (.0,[(ell((0,2.005,.342),(.03,.022,.022)),m['toynak']),(ayna(ell((.055,2.075,.165),(.02,.015,.02),(0,0,-20))),m['kirmizi'])]),
      (.0,[(ayna(cap((.038,1.955,.30),(.038,1.905,.305),.012,.002)),m['kemik']),(ayna(cap((.05,1.955,.24),(.05,1.92,.24),.011,.002)),m['kemik']),(ayna(cap((.06,1.96,.18),(.06,1.93,.18),.011,.002)),m['kemik'])])]
    kurk=[(.05,[(kab(tor((0,1.555,-.03),.225,.085,(6,0,0),1.2,.85),tuy(.055)),m['postk']),(kab(ayna(ell((.30,1.52,-.02),(.15,.11,.15))),tuy(.06)),m['postb'])]),
      (0,[(ayna(cap((.20,1.50,.13),(.12,1.36,.205),.055,.035)),m['postk'])]),(0,[(ayna(ell((.115,1.335,.215),(.04,.035,.03))),m['postk']),(ayna(cap((.10,1.32,.235),(.095,1.285,.245),.008,.002)),m['kemik']),(ayna(cap((.13,1.32,.232),(.135,1.285,.24),.008,.002)),m['kemik'])])]
    def pel(p):
        t=np.clip((1.56-p[:,1])/.95,0,1);x=p[:,0];w=.30+.02*np.sin(p[:,1]*20)-.08*t**3;z=-.20-.15*t**.9+np.sin(x*13)*.025*t+x*x*.8
        d=np.abs(p[:,2]-z)-.04;d=np.maximum(d,np.abs(x)-w);d=np.maximum(d,p[:,1]-1.57);return np.maximum(d,.60+.10*np.abs(np.sin(x*11))-p[:,1])*.6
    uk=[(.045,[(cap((.36,1.47,0),(.45,1.19,-.01),.10,.072),ten),(ell((.355,1.475,0),(.115,.11,.115)),ten),(ell((.405,1.33,.03),(.078,.10,.08)),ten)]),(0,[(tor((.41,1.32,.005),.092,.016,(0,0,17)),m['koyuderi']),(tor((.418,1.285,.005),.088,.010,(0,0,17)),m['altin'])])]
    ok=[(.03,[(cap((.45,1.18,-.01),(.49,.98,.03),.078,.062),ten)]),(0,[(kab(sil((.478,1.055,.015),.09,.095,(12,0,10),.014,1,.076),tuy(.004)),m['deri']),(tor((.492,.975,.032),.08,.012,(12,0,10)),m['koyuderi']),(tor((.48,1.05,.015),.092,.011,(12,0,10)),m['koyuderi'])]),(.01,[(kab(tor((.462,1.145,-.002),.082,.036,(12,0,10)),tuy(.03)),m['postk'])])]+el((.50,.90,.04))
    ub=[(.02,[(cap((.12,.98,0),(.15,.55,.005),.128,.102),m['boyk'])])]
    ab=[(.03,[(cap((.15,.5,0),(.15,.13,-.005),.10,.08),m['koyuderi']),(ell((.15,.085,.075),(.09,.075,.165)),m['koyuderi']),(cap((.15,.09,.19),(.15,.14,.25),.045,.016),m['koyuderi'])]),
        (.02,[(kab(sil((.15,.40,0),.115,.13,None,.03,1,.125),tuy(.045)),m['postk'])]),(0,[(tor((.15,.33,0),.118,.012,(8,0,0)),m['deri']),(tor((.15,.42,0),.124,.012,(-8,0,0)),m['deri']),(tor((.15,.19,0),.088,.012),m['deri'])])]
    def oz(p,n,mt,c,I):
        c=ozelA(p,n,mt,c,I);x,y,z=p.T;t=(mt==I['ten'])
        # mavi savas boyasi: yuzde cizgi, gogus ve kolda kivrim
        s=t&(z>.03)&(np.abs(np.abs(x)-.075+.1*(y-1.78))<.012)&(y>1.72)&(y<1.83)
        r=np.hypot(np.abs(x)-.13,y-1.42);k=t&(z>.05)&(y>1.3)&(y<1.53)&(np.abs(((r*24+np.arctan2(y-1.42,np.abs(x)-.13)/6.283)%1)-.5)<.17)&(r<.082)
        q=t&(x>.33)&(y>1.2)&(y<1.45)&(np.abs(((y*11+np.sin(np.arctan2(z,x-.4)*3)*.18)%1)-.5)<.12)
        a=(s|k|q)*np.clip(.55+ns(p,45)*.6,0,.9);return c*(1-a[:,None])+np.array([.10,.27,.50],F)*a[:,None]*(.7+.6*n[:,1:2].clip(0,1))
    return {'govde':g+kurk,'bas':kafa,'pelerin':[(0,[(kab(pel,tuy(.05)),m['postk'])])],'ustkolL':uk,'onkolL':ok,'ustbacakL':ub,'altbacakL':ab},oz,{'govde':2600,'bas':2800,'pelerin':900,'ustkolL':600,'onkolL':800,'ustbacakL':200,'altbacakL':900}

def B_():
    G=(.12,[(ell((0,1.10,.30),(.27,.32,.36)),m['at']),(ell((0,1.07,-.05),(.28,.29,.45)),m['at']),(ell((0,1.12,-.45),(.28,.31,.33)),m['at']),(cap((0,1.22,.48),(0,1.68,.84),.21,.12),m['at']),(cap((0,1.35,.42),(0,1.78,.78),.10,.07),m['at']),(ayna(ell((.14,1.0,.42),(.15,.26,.2))),m['at']),(ayna(ell((.14,1.08,-.5),(.16,.28,.25))),m['at'])])
    gv=lambda p:deger([G],p)[0]
    def kabuk(o,kal,*sin):
        def f(p):
            d=np.abs(gv(p)-o)-kal
            for a in sin:d=np.maximum(d,a(p))
            return d*.85
        return f
    Y=lambda p:p[:,1];Z=lambda p:p[:,2]
    ort=kabuk(.022,.014,lambda p:.80+.03*np.abs(np.sin(Z(p)*16))-Y(p),lambda p:Z(p)-.24,lambda p:-.42-Z(p))
    gog=kabuk(.034,.012,lambda p:.84+.05*np.cos(p[:,0]*8)-Y(p),lambda p:.30-Z(p),lambda p:Y(p)-1.30+(Z(p)-.5)*.35)
    sag=kabuk(.024,.014,lambda p:.93+.03*np.sin(Z(p)*20)-Y(p),lambda p:Z(p)+.46)
    at=[G,(0,[(ort,m['boy'])]),(0,[(kab(gog,lam((0,.35),5,13,.014)),m['demir'])]),(0,[(sag,m['boyk'])]),
      (0,[(kabuk(.04,.013,lambda p:np.abs(Y(p)-.835-.03*np.abs(np.sin(Z(p)*16)))-.018,lambda p:Z(p)-.24,lambda p:-.42-Z(p)),m['altin']),(kabuk(.05,.012,lambda p:np.abs(Y(p)-1.31+(Z(p)-.5)*.35)-.02,lambda p:.28-Z(p)),m['altin'])]),
      (0,[(kabuk(.045,.012,lambda p:np.abs(Z(p)-.27)-.022,lambda p:-Y(p)),m['koyuderi']),(kabuk(.045,.012,lambda p:np.abs(Z(p)+.44)-.022,lambda p:-Y(p)),m['koyuderi'])]),
      (.04,[(ell((0,1.40,-.07),(.20,.075,.27)),m['deri']),(cap((-.13,1.42,.20),(0,1.55,.215),.04),m['deri']),(cap((.13,1.42,.20),(0,1.55,.215),.04),m['deri']),(ell((0,1.47,-.33),(.19,.12,.045)),m['deri'])]),
      (.0,[(ell((0,1.575,.22),(.042,.04,.04)),m['altin'])]),
      (.02,[(kab(cap((0,1.52,.36),(0,1.95,.74),.062,.05),tuy(.05)),m['yele']),(kab(cap((-.09,1.42,.45),(-.10,1.78,.80),.07,.045),tuy(.06)),m['yele'])]),
      (0,[(kab(ayna(cap((.27,1.0,.50),(.27,.80,.50),.022,.034)),tuy(.03)),m['kirmizi']),(kab(cap((0,.98,.72),(0,.76,.74),.026,.045),tuy(.035)),m['kirmizi']),(ell((0,1.0,.735),(.045,.045,.03)),m['altin'])])]
    e=(137,0,0)
    bas=[(.05,[(ell((0,1.74,.94),(.105,.13,.14)),m['at']),(cap((0,1.72,.97),(0,1.49,1.19),.10,.066),m['at']),(ell((0,1.46,1.205),(.072,.062,.07)),m['at']),(ayna(ell((.05,1.65,.93),(.05,.10,.10))),m['at']),(cap((0,1.68,.82),(0,1.72,.92),.11),m['at'])]),
      (.015,[(ayna(cap((.06,1.84,.87),(.078,1.99,.88),.036,.007)),m['at'])]),(0,[(ayna(ell((.096,1.745,.995),(.020,.022,.026))),m['toynak']),(ayna(ell((.036,1.475,1.262),(.016,.02,.014))),m['koyuderi'])]),
      (.0,[(kes(kes(kab(cap((0,1.80,1.01),(0,1.50,1.27),.052,.034),lambda p:0),(0,-.74,-.68),-1.80),(1,0,0),.06),m['demir'])]),(0,[(ell((0,1.775,1.055),(.03,.03,.022)),m['kirmizi'])]),
      (0,[(tor((0,1.545,1.13),.098,.012,e),m['koyuderi']),(tor((0,1.76,.93),.125,.013,(100,0,0)),m['koyuderi']),(ayna(ell((.098,1.56,1.12),(.018,.026,.026))),m['altin'])]),
      (.02,[(kab(cap((0,1.92,.86),(0,1.80,1.03),.045,.02),tuy(.035)),m['yele'])]),
      (0,[(cap((0,1.90,.93),(0,2.02,.94),.018),m['altin']),(kab(cap((0,2.03,.94),(0,2.16,.86),.03,.045),tuy(.04)),m['kirmizi'])])]
    def on(z=.46):return [(.05,[(cap((.15,1.0,z-.02),(.15,.56,z+.01),.125,.068),m['at'])])]
    def bilek(x,y,z):return [(.02,[(cap((x,y,z),(x,.10,z+.045),.046,.055),m['at'])]),(.01,[(kab(ell((x,.135,z+.02),(.068,.06,.075)),tuy(.03)),m['yele'])]),(0,[(sil((x,.05,z+.055),.084,.05,None,.01,1,.062),m['toynak'])])]
    onA=[(.04,[(ell((.15,.55,.475),(.066,.08,.072)),m['at']),(cap((.15,.56,.47),(.15,.20,.455),.056,.045),m['at'])])]+bilek(.15,.21,.455)
    arU=[(.06,[(cap((.14,1.04,-.50),(.155,.64,-.61),.175,.085),m['at'])])]
    arA=[(.04,[(ell((.155,.61,-.645),(.062,.085,.08)),m['at']),(cap((.155,.60,-.645),(.155,.22,-.60),.062,.047),m['at'])])]+bilek(.155,.22,-.60)
    kuy=[(.05,[(kab(cap((0,1.24,-.73),(0,1.0,-.96),.05,.085),tuy(.05)),m['yele']),(kab(cap((0,1.0,-.96),(0,.42,-1.02),.095,.025),tuy(.07)),m['yele'])]),(0,[(tor((0,1.12,-.86),.075,.018,(45,0,0)),m['altin'])])]
    # binici
    gg=lambda p:deger([(.10,[(ell((0,1.38,0),(.255,.19,.19)),0),(ell((0,1.17,0),(.205,.19,.165)),0)])],p)[0]
    bg=[(.05,[(kab(gg,lambda p:0),m['boy']),(ell((0,1.02,0),(.215,.12,.185)),m['boy']),(cap((0,1.5,-.01),(0,1.66,0),.08,.07),m['ten'])]),
      (0,[(kab(lambda p:np.maximum(np.maximum(np.abs(gg(p)-.014)-.014,1.07-p[:,1]),p[:,1]-1.50),lam((0,0),4.4,12,.014)),m['deri'])]),
      (0,[(lambda p:np.maximum(np.abs(gg(p)-.042)-.012,np.abs(p[:,0]+.02)-.026)-0*(p[:,1]),m['altin'])]) if False else (0,[(sil((0,1.33,.215),.06,.014,(80,0,0),.01),m['altin']),(ell((0,1.33,.232),(.022,.022,.016)),m['tel'])]),
      (.012,[(kab(tor((0,1.555,-.01),.150,.058,(8,0,0),1.15,.95),tuy(.035)),m['kurkk'])]),
      (0,[(sil((0,1.03,0),.232,.042,None,.014,1.16),m['koyuderi']),(box((0,1.03,.225),(.055,.046,.02),None,.014),m['altin'])]),
      (.03,[(ayna(cap((.13,.97,.02),(.32,.76,.27),.135,.12)),m['boy'])]),(0,[(ayna(tor((.325,.755,.275),.115,.016,(55,0,-38))),m['altin'])]),
      (.02,[(ayna(cap((.33,.75,.28),(.36,.52,.20),.088,.08)),m['koyuderi'])]),
      (.02,[(ayna(cap((.36,.54,.20),(.36,.24,.16),.09,.075)),m['deri']),(ayna(ell((.36,.21,.23),(.075,.06,.14))),m['deri']),(ayna(cap((.36,.215,.33),(.36,.27,.39),.035,.012)),m['deri'])]),
      (.0,[(kab(ayna(tor((.36,.53,.20),.088,.034,(8,0,0))),tuy(.025)),m['kurkk']),(ayna(box((.36,.145,.22),(.075,.012,.05),None,.01)),m['altin']),(ayna(cap((.44,.16,.22),(.44,.42,.20),.012)),m['altin']),(ayna(cap((.44,.42,.20),(.36,.75,.10),.012)),m['koyuderi'])]),
      # sadak ve oklar
      (.0,[(cap((-.30,.98,-.10),(-.40,.60,-.20),.062,.075),m['koyuderi']),(tor((-.30,.98,-.10),.066,.014,(-12,0,-14)),m['altin'])]),
      (.0,[(cap((-.30+i*.028,1.0,-.10+j*.03),(-.262+i*.03,1.15,-.065+j*.03),.008),m['ahsap']) for i in(-1,0,1) for j in(-1,1)]+[(ell((-.262+i*.03,1.16,-.065+j*.03),(.018,.045,.018)),m['kemik']) for i in(-1,0,1) for j in(-1,1)]),
      # sirtta yay
      (.0,[(cap(a,b,.022),m['ahsap']) for a,b in zip([(-.30,.98,-.24),(-.21,1.12,-.29),(-.02,1.32,-.24),(.17,1.50,-.29)],[(-.21,1.12,-.29),(-.02,1.32,-.24),(.17,1.50,-.29),(.27,1.66,-.25)])]+[(cap((-.30,.98,-.24),(.27,1.66,-.25),.004),m['kemik'])])]
    bk=bas_yuz()+[(.03,[(kab(tor((0,1.905,-.012),.150,.062,None,1,1.08,1.15),tuy(.035)),m['kurkk'])]),(.02,[(ell((0,1.96,-.01),(.145,.15,.155)),m['boy']),(cap((0,2.04,-.01),(0,2.19,-.03),.08,.014),m['boy'])]),(0,[(ell((0,2.20,-.03),(.026,.026,.026)),m['altin'])]),
      (.02,[(kab(ayna(cap((.155,1.87,-.01),(.165,1.66,.0),.045,.028)),tuy(.03)),m['kurkk'])]),(0,[(sil((0,1.93,.165),.036,.012,(75,0,0),.006),m['altin'])])]
    uk=[(.02,[(cap((.34,1.46,0),(.45,1.17,-.01),.10,.08),m['boy'])]),(0,[(kab(kes(ell((.375,1.49,0),(.145,.115,.15),(0,0,-22)),(-.35,-1,0),-1.44),lam((.37,0),3.5,15,.012)),m['deri']),(tor((.395,1.435,0),.135,.014,(0,0,-22),1,1.08),m['altin'])])]
    ok=[(.02,[(cap((.45,1.17,-.01),(.495,.98,.03),.082,.072),m['boy'])]),(0,[(sil((.48,1.05,.015),.090,.075,(12,0,10),.014,1,.078),m['deri']),(tor((.495,.975,.034),.078,.013,(12,0,10)),m['altin']),(tor((.464,1.115,.0),.09,.013,(12,0,10)),m['altin'])])]+el((.50,.90,.04))
    return {'at':at,'atbas':bas,'onU':on(),'onA':onA,'arU':arU,'arA':arA,'kuyruk':kuy,'govde':bg,'bas':bk,'ustkolL':uk,'onkolL':ok},ozelB,{'at':3000,'atbas':1500,'onU':160,'onA':520,'arU':200,'arA':520,'kuyruk':600,'govde':2800,'bas':1800,'ustkolL':700,'onkolL':700}
def ozelB(p,n,mt,c,I):
    x,y,z=p.T;b=mt==I['boy'];a=mt==I['at']
    # at: altta koyu bacak, acik burun, benek
    k=np.clip((.62-y)/.35,0,1)*a;c=c*(1-k[:,None]*.72)
    u=np.clip((z-1.16)/.08,0,1)*a;c=c*(1-u[:,None]*.6);d=(np.clip(fbm(p,16,2)-.55,0,1)*1.1*a*(z<.1))[:,None];c=c+d*np.array([.45,.35,.22],F)
    return ozelA(p,n,mt,c,I)
AT={'at':((-.45,.7,-.95),(.45,2.1,1.05)),'atbas':((-.2,1.3,.68),(.2,2.3,1.36)),'onU':((-.02,.4,.25),(.35,1.2,.65)),'onA':((.02,-.05,.3),(.3,.7,.65)),'arU':((-.08,.5,-.75),(.38,1.3,-.25)),'arA':((.02,-.05,-.8),(.3,.75,-.4)),'kuyruk':((-.18,.3,-1.18),(.18,1.4,-.6)),'govde':((-.6,.05,-.45),(.6,1.8,.5))}
KUTU={'govde':((-.55,.5,-.5),(.55,1.8,.5)),'bas':((-.35,1.45,-.42),(.35,2.4,.42)),'pelerin':((-.5,.35,-.6),(.5,1.65,.15)),'ustkolL':((.12,1.05,-.3),(.75,1.8,.3)),'onkolL':((.3,.75,-.2),(.7,1.3,.25)),'ustbacakL':((-.08,.35,-.25),(.4,1.15,.25)),'altbacakL':((-.05,-.05,-.25),(.4,.75,.36))}
def _org(a):
    ad,kim,h=a;P,oz,N=FG[kim]();lo,hi=KT.get(kim,KUTU)[ad];return ad,orgu(P[ad],lo,hi,h,N[ad])
def _boya(a):
    kim,ad,p=a;P,oz,N=FG[kim]();T=sum(([v for k,v in P.items() if (k in AT and k!='govde')==(ad in AT and ad!='govde')] if kim=='B' else P.values()),[])
    for _ in range(2):d,_m=deger(P[ad],p);p=p-nrm(P[ad],p)*np.clip(d,-.03,.03)[:,None]
    n=nrm(P[ad],p);_,mt=deger(P[ad],p);return boya(p,n,mt,P[ad],T,oz)
FG={'A':A,'C':C_,'B':B_};KT={'B':{**KUTU,**AT}}
def uret(kim,S=1024,h=.0085):
    import time;t0=time.time();P,oz,N=FG[kim]()
    with Pool(4) as pl:
        O=dict(pl.map(_org,[(a,kim,h) for a in P],chunksize=1));print('orgu',time.time()-t0,{k:len(v[1]) for k,v in O.items()},flush=True)
        at=xatlas.Atlas()
        for k,(V,T) in O.items():
            nn=np.zeros_like(V);fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
            for j in range(3):np.add.at(nn,T[:,j],fn)
            at.add_mesh(V,T,nn/np.maximum(L(nn),1e-9)[:,None])
        po=xatlas.PackOptions();po.resolution=S;po.padding=3;po.bilinear=True;co=xatlas.ChartOptions();co.max_iterations=2;at.generate(co,po)
        print('atlas',at.width,at.height,at.utilization,time.time()-t0,flush=True)
        W=max(at.width,at.height);im=np.zeros((W,W,4),F);dolu=np.zeros((W,W),bool);cik={}
        isl=[];yer=[]
        for i,k in enumerate(O):
            vm,ix,uv=at[i];V=O[k][0][vm];n=nrm(P[k],V)
            cik[k]=dict(v=V,n=n,uv=uv*np.array([at.width,at.height])/W,i=ix)
            px=uv*np.array([at.width,at.height]);Tt=px[ix];X=[];Y=[];Q=[]
            for t,tri in zip(Tt,ix):
                x0,y0=np.floor(t.min(0)-1).astype(int);x1,y1=np.ceil(t.max(0)+1).astype(int);gx,gy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));q=np.stack([gx.ravel()+.5,gy.ravel()+.5],1)
                a,b,c=t;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
                if abs(d)<1e-9:continue
                w1=((q[:,0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(q[:,1]-a[1]))/d;w2=((b[0]-a[0])*(q[:,1]-a[1])-(q[:,0]-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2
                s=(w0>-.001)&(w1>-.001)&(w2>-.001);
                if not s.any():continue
                X.append(gx.ravel()[s]);Y.append(gy.ravel()[s]);Q.append(w0[s,None]*V[tri[0]]+w1[s,None]*V[tri[1]]+w2[s,None]*V[tri[2]])
            X=np.concatenate(X);Y=np.concatenate(Y);Q=np.concatenate(Q).astype(F);ok=(X>=0)&(Y>=0)&(X<W)&(Y<W);X,Y,Q=X[ok],Y[ok],Q[ok]
            for s in range(0,len(X),30000):isl.append((kim,k,Q[s:s+30000]));yer.append((X[s:s+30000],Y[s:s+30000]))
        for (X,Y),(c,mk) in zip(yer,pl.map(_boya,isl,chunksize=1)):
            im[Y,X,:3]=c;im[Y,X,3]=mk;dolu[Y,X]=1
    from scipy.ndimage import distance_transform_edt as edt
    ii=edt(~dolu,return_distances=False,return_indices=True);im=im[ii[0],ii[1]]
    from PIL import Image
    Image.fromarray((im[...,:3]*255).astype(np.uint8)).resize((S,S),3).save(f'{kim}.png');Image.fromarray((im[...,3]*255).astype(np.uint8)).resize((S//2,S//2)).save(f'{kim}_m.png')
    json.dump({k:{a:np.round(b,4).ravel().tolist() for a,b in d.items()} for k,d in cik.items()},open(f'{kim}.json','w'))
    print(kim,'bitti',time.time()-t0,sum(len(d['i']) for d in cik.values()))
if __name__=='__main__':
    for k in sys.argv[2:]:uret(k,int(sys.argv[1]),float(os.environ.get('H','.0085')))
