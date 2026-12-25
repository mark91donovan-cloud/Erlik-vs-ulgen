# Run yazisina (runik.ttf) eksik harfleri cizer: Rusca, Ispanyolca (vurgulu, N tilda), Almanca (A noktali, SZ). Tekrar calistirilabilir.
#   python3 araclar/yazi/hazirla.py
import math,os
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
K=os.path.dirname(os.path.abspath(__file__))+'/../../'
f=TTFont(K+'runik.ttf');gs=f.getGlyphSet();C=f.getBestCmap()
S=132;T,B=766,-66
def poly(p,pts):
    a=sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(pts,pts[1:]+pts[:1]))
    if a>0:pts=pts[::-1]
    p.moveTo(pts[0]);[p.lineTo(q) for q in pts[1:]];p.closePath()
def st(p,x,a=B,b=T,w=S):poly(p,[(x-w/2,a),(x-w/2,b),(x+w/2,b),(x+w/2,a)])
def ln(p,*P,w=122):  # kose birlesimli kirik cizgi
    n=len(P);L=[];R=[]
    def nr(a,b):
        d=math.hypot(b[0]-a[0],b[1]-a[1]);return(-(b[1]-a[1])/d,(b[0]-a[0])/d)
    N=[nr(P[i],P[i+1]) for i in range(n-1)]
    for i,q in enumerate(P):
        if i in(0,n-1):m=N[0] if i==0 else N[-1];k=w/2
        else:
            m=(N[i-1][0]+N[i][0],N[i-1][1]+N[i][1]);h=math.hypot(*m);m=(m[0]/h,m[1]/h);k=min(w/2/max(.35,m[0]*N[i][0]+m[1]*N[i][1]),w*1.25)
        L.append((round(q[0]+m[0]*k),round(q[1]+m[1]*k)));R.append((round(q[0]-m[0]*k),round(q[1]-m[1]*k)))
    poly2(p,L+R[::-1])
def poly2(p,pts):poly(p,pts)
def halka(p,cx,cy,rx,ry):
    for a,b in(((cx-rx,cy),(cx,cy+ry)),((cx,cy+ry),(cx+rx,cy)),((cx+rx,cy),(cx,cy-ry)),((cx,cy-ry),(cx-rx,cy))):
        d=math.hypot(b[0]-a[0],b[1]-a[1]);u=((b[0]-a[0])/d*40,(b[1]-a[1])/d*40);ln(p,(a[0]-u[0],a[1]-u[1]),(b[0]+u[0],b[1]+u[1]),w=112)
def kase(p,x,t=400,g=400):  # sivri alt karin
    m=(t+0)/2;ln(p,(x,t+10),(x+g,m),(x,-10))
def al(p,ch,dx=0,ayna=False):
    g=gs[C[ord(ch)]];tp=TransformPen(p,(-1,0,0,1,g.width,0) if ayna else (1,0,0,1,dx,0))
    if ayna:
        from fontTools.pens.reverseContourPen import ReverseContourPen;g.draw(ReverseContourPen(tp))
    else:g.draw(tp)
Y={}
def H(ch,w):
    def d(fn):Y[ch]=(w,fn);return fn
    return d
@H('Б',590)
def _(p):st(p,66);ln(p,(66,690),(300,760),(490,650));kase(p,66,420,400)
@H('Г',585)
def _(p):st(p,66);ln(p,(40,716),(500,540))
@H('Д',760)
def _(p):ln(p,(120,60),(350,690),(580,60));ln(p,(0,48),(700,48),w=118);st(p,56,-190,60,112);st(p,644,-190,60,112)
@H('Ж',800)
def _(p):st(p,370);ln(p,(50,700),(690,0));ln(p,(690,700),(50,0))
@H('З',590)
def _(p):ln(p,(30,640),(280,730),(470,560),(180,385));ln(p,(180,395),(480,170),(270,-20),(10,80))
@H('И',670)
def _(p):st(p,66);st(p,526);ln(p,(66,90),(526,610))
@H('Й',670)
def _(p):st(p,66,B,640);st(p,526,B,640);ln(p,(66,60),(526,510));ln(p,(150,860),(296,760),(442,860),w=84)
@H('Л',680)
def _(p):ln(p,(60,-60),(300,650),(540,-60))
@H('П',670)
def _(p):st(p,66);st(p,526,B,610);ln(p,(30,715),(560,560))
@H('Ф',800)
def _(p):st(p,370);halka(p,370,370,300,230)
@H('Ц',720)
def _(p):st(p,66,40);st(p,506,40);ln(p,(30,110),(286,-10),(560,110));ln(p,(520,110),(640,-150),w=108)
@H('Ч',620)
def _(p):st(p,476);ln(p,(66,770),(66,430),(500,290))
@H('Ш',880)
def _(p):st(p,66,20);st(p,401,0);st(p,736,20);ln(p,(20,90),(401,-10),(782,90))
@H('Щ',930)
def _(p):st(p,66,20);st(p,401,0);st(p,736,20);ln(p,(20,90),(401,-10),(760,90));ln(p,(730,110),(850,-150),w=108)
@H('Ъ',720)
def _(p):st(p,210);ln(p,(0,610),(230,715));kase(p,210)
@H('Ы',800)
def _(p):st(p,66);kase(p,66,400,360);st(p,660)
@H('Ь',580)
def _(p):st(p,66);kase(p,66)
@H('Э',640)
def _(p):ln(p,(40,600),(250,720),(520,350),(250,-20),(40,100));ln(p,(170,350),(480,350),w=112)
@H('Ю',900)
def _(p):st(p,66);ln(p,(66,350),(260,350));halka(p,530,350,250,340)
AY=dict(А='A',В='B',Е='E',К='K',М='M',Н='H',О='O',Р='P',С='C',Т='T',Х='X')
from fontTools.ttLib.tables._c_m_a_p import table__c_m_a_p
def ekle(ch,w,fn):
    n='uni%04X'%ord(ch);p=TTGlyphPen(None);fn(p);g=p.glyph();f['glyf'][n]=g;g.recalcBounds(f['glyf']);f['hmtx'][n]=(w,getattr(g,'xMin',0))
    for t in f['cmap'].tables:
        if t.isUnicode():
            t.cmap[ord(ch)]=n
            if ch!='Ё' or 1:t.cmap[ord(ch.lower())]=n
for l,k in AY.items():
    for t in f['cmap'].tables:
        if t.isUnicode():t.cmap[ord(l)]=t.cmap[ord(l.lower())]=C[ord(k)]
for ch,(w,fn) in Y.items():ekle(ch,w,fn)
wy=gs[C[ord('R')]].width;ekle('Я',wy+45,lambda p:al(p,'R',0,True))
we=gs[C[ord('E')]].width
def yo(p):
    al(p,'E')
    for x in(170,390):poly(p,[(x-62,850),(x,912),(x+62,850),(x,788)])
ekle('Ё',we,yo)
@H('У',640)
def _(p):ln(p,(60,760),(300,360));ln(p,(540,760),(140,-60))
ekle('У',*Y['У'])
def ustlu(k,tur):  # taban harf + ustundeki isaret
    en=gs[C[ord(k)]].width;bp=f['glyf'][C[ord(k)]];m=(bp.xMin+bp.xMax)/2
    def d(p):
        al(p,k)
        if tur=='vurgu':ln(p,(m-70,812),(m+90,930),w=88)
        elif tur=='dalga':ln(p,(m-190,820),(m-70,905),(m+70,825),(m+190,910),w=80)
        else:
            for x in(m-115,m+115):poly(p,[(x-62,850),(x,912),(x+62,850),(x,788)])
    return en,d
for ch,k,t in(('Á','A','vurgu'),('É','E','vurgu'),('Í','I','vurgu'),('Ó','O','vurgu'),('Ú','U','vurgu'),('Ñ','N','dalga'),('Ä','A','nokta')):ekle(ch,*ustlu(k,t))
@H('ß',600)
def _(p):st(p,66);ln(p,(40,690),(250,770),(440,600),(230,430));ln(p,(230,440),(480,200),(230,-20))
ekle('ß',*Y['ß'])
f.save(K+'runik.ttf');print(os.path.getsize(K+'runik.ttf'),'bayt')
