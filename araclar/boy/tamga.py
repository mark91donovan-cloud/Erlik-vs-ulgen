# Oğuz boy tamgalarından sancak simgeleri: uçları keski gibi açılan kalın çizgiler -> simge/<ad>.png (sonra hazirla.py kabartır).
# Çalıştır: python3 araclar/boy/tamga.py   (Pillow, shapely). Sıra hazirla.py SIM ve template.html BOY_SIM ile aynı olmalı.
import os,math;os.chdir(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
from shapely.affinity import affine_transform
def bez(a,b,c,d,n=22):return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)) for t in(j/n for j in range(n+1))]
# (kalınlık, [çizgiler], {gx,gy: esnetme}); birimler kabaca verilen çizimin pikselleri
T=dict(
 alkaevli=(17,[[(100,30),(272,30)],[(272,132),(100,72),(272,72)],[(168,98),(100,168),(256,168)],[(108,168)]+bez((108,214),(112,240),(150,238),(148,214))+bez((148,214),(146,196),(124,198),(108,214))[1:]]),
 alayuntlu=(19,[[(462,60),(462,140)],[(396,140),(612,140)],[(396,182),(612,182)],[(396,224),(612,224)]]),
 avsar=(20,[[(772,96),(830,50),(830,225)],[(830,150),(888,225)]]),
 bayat=(17,[[(1066,54),(1066,226)],[(1112,54),(1112,226)],[(1112,136),(1166,54)],[(1206,226),(1206,116)],'uc']),
 bayindir=(20,[[(257,560),(257,519),(109,519),(109,394),(257,394),(257,457),(109,457)]]),
 begdili=(22,[[(446,398),(402,448),(486,448)]+bez((486,448),(524,448),(524,540),(478,540))[1:]+[(384,540)],[(546,384),(656,540),(546,540)],[(652,384),(574,540)]]),
 bugduz=(18,[[(912,384),(768,384),(768,452)],[(716,452),(932,452),(832,548),(932,548)]]),
 cavuldur=(20,[bez((1024,540),(1088,440),(1110,400),(1152,400))+bez((1152,400),(1194,400),(1216,440),(1280,540))[1:],bez((1086,540),(1120,486),(1134,464),(1152,464))+bez((1152,464),(1170,464),(1184,486),(1218,540))[1:]]),
 cepni=(23,[[(78,868),(238,716)],[(72,780),(266,826),(266,890)]]),
 dodurga=(19,[[(410,744),(462,872),(514,744)],[(502,872),(554,744),(606,872)]]),
 doger=(19,[[(738,736),(738,880)],[(784,736)]+bez((862,836),(894,876),(866,888),(842,888))+bez((842,888),(816,888),(792,874),(826,836))[1:]+[(906,736)]]),
 eymur=(19,[[(1152,794),(1152,912)],[(1070,822),(1234,822)],'elmas']),
 igdir=(22,[[(250,26),(112,110),(256,110),(118,194)]]),
 karaevli=(21,['kutu',bez((484,158),(520,84),(534,56),(562,56))+bez((562,56),(590,56),(604,84),(640,158))[1:],bez((527,158),(542,128),(550,114),(562,114))+bez((562,114),(574,114),(582,128),(597,158))[1:]]),
 kayi=(20,[[(752,40),(752,180)],[(786,40),(828,180),(870,40)],[(904,40),(904,180)]]),
 kinik=(20,[[(1087,30),(1087,190)],[(1087,146),(1184,78),(1236,78)],bez((1192,78),(1226,92),(1222,128),(1180,126))]),
 pecenek=(18,[[(256,384),(256,514)],[(104,502)]+bez((182,450),(222,424),(228,440),(228,449))+bez((228,449),(228,458),(222,474),(182,448))[1:]+[(104,396)]]),
 salur=(20,[[(440,372),(440,492),(517,376),(576,492)],[(517,376),(517,526)]]),
 yazir=(18,[[(838,346),(712,472)],[(866,374),(740,500)],[(894,402),(768,528)],[(934,418),(800,552),(940,552)]]),
 yiva=(22,[[(1088,398),(1128,466)],[(1102,508),(1166,394),(1220,508)]]),
 yuregir=(18,[[(62,838),(142,838),(142,738),(236,738)],[(182,780),(302,780)],[(182,822),(302,822)],[(182,864),(302,864)]]))
def uc(p,q,w):# p ucunda açılan keski ucu
  dx,dy=p[0]-q[0],p[1]-q[1];L=math.hypot(dx,dy) or 1;ux,uy=dx/L,dy/L;nx,ny=-uy,ux;g=w*.5;G=w*.78;b=min(L,w*1.5);a=lambda s,o:(p[0]+ux*s+nx*o,p[1]+uy*s+ny*o)
  return Polygon([a(-b,-g),a(w*.22,-G),a(w*.5,0),a(w*.22,G),a(-b,g)])
def ciz(k):
  w,L=T[k];P=[];gy=1.28 if k in('begdili','karaevli') else 1.12 if k in('yuregir','cepni','cavuldur') else 1
  L=[l if isinstance(l,str) else [(x,y*gy) for x,y in l] for l in L]
  for l in L:
    if l=='uc':P.append(Polygon([(1206,38),(1246,128),(1166,128)]).difference(Polygon([(1206,80),(1221,114),(1191,114)])));continue
    if l=='elmas':P+=[Polygon([(1152,688),(1210,746),(1152,804),(1094,746)]).difference(Polygon([(1152,718),(1180,746),(1152,774),(1124,746)]))];continue
    if l=='kutu':P+=[Polygon([(376,56*gy),(462,56*gy),(462,166*gy),(376,166*gy)]).difference(Polygon([(397,56*gy+21),(441,56*gy+21),(441,166*gy-21),(397,166*gy-21)]))];continue
    P.append(LineString(l).buffer(w/2,join_style=2,cap_style=2,mitre_limit=2.6))
    govde=[LineString(m).buffer(w/2-.5) for m in L if m is not l and not isinstance(m,str)]
    Z=LineString(l);son=lambda z:Z.interpolate(z).coords[0];e=min(w*1.6,Z.length*.45)
    for p,q in((l[0],l[1] if Point(l[0]).distance(Point(l[1]))>w else son(e)),(l[-1],l[-2] if Point(l[-1]).distance(Point(l[-2]))>w else son(Z.length-e))):
      if p==(1206,116):continue
      if not any(g.contains(Point(p)) for g in govde) and Point(p).distance(LineString(l[1:-1] if len(l)>3 else [(1e6,1e6),(1e6,1e6+1)]))>w*.6:P.append(uc(p,q,w))
  g=unary_union(P);a,b,c,d=g.bounds;cx,cy=(a+c)/2,(b+d)/2
  V=[p for q in(g.geoms if g.geom_type=='MultiPolygon' else [g]) for p in q.exterior.coords]
  s=min(96/max(c-a,d-b),56/max(math.hypot(x-cx,y-cy) for x,y in V));g=affine_transform(g,[s*8,0,0,s*8,400-cx*s*8,400-cy*s*8])
  z=3;im=Image.new('L',(800*z,800*z),0);dr=ImageDraw.Draw(im)
  for q in(g.geoms if g.geom_type=='MultiPolygon' else [g]):
    dr.polygon([(x*z,y*z) for x,y in q.exterior.coords],fill=255)
    for h in q.interiors:dr.polygon([(x*z,y*z) for x,y in h.coords],fill=0)
  im.resize((800,800),Image.LANCZOS).save(f'simge/{k}.png')
if __name__=='__main__':
  for k in T:ciz(k)
  print(' '.join(T))
