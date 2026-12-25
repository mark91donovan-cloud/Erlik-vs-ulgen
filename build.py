import base64,json,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d='art/';A={}
M={'.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'}
for f in sorted(os.listdir(d)):
    n,e=os.path.splitext(f)
    A[n]=f'data:{M.get(e,"image/jpeg")};base64,'+base64.b64encode(open(d+f,'rb').read()).decode()
t=open('template.html',encoding='utf-8',newline='').read().replace('\r\n','\n')
# Dil: oyun kodu sayfada duz metin olarak durur; yukleyici (dil/yukle.js) dili secer, Ingilizce ise yamalari (araclar/dil/uret.js, sozluk dil/en.json) uygulayip calistirir.
# Buyuk veriler (resim, ses) ayri bir betikte window.EVU_V olarak gelir ki yama yalniz oyun kodunda yapilsin.
YER=(('/*ART*/','A'),('/*VOICE*/{}','V'),('/*EXTV*/[]','X'),('/*EFEKT*/{}','E'),('/*VIDAUDIO*/[]','S'))
def dil_sar(t,veri):
    import subprocess,tempfile,zlib
    for y,k in YER:
        assert t.count(y)==1,y;t=t.replace(y,'window.EVU_V.'+k)
    i=t.index('<script>\n',t.index('id="boyut3d"'));j=t.rindex('</script>');bas,js,son=t[:i],t[i+8:j],t[j+9:]
    # HTML ayristirici betigin basindaki satir sonunu korur; konumlar bu metne goredir
    with tempfile.TemporaryDirectory() as T:
        g=bas[bas.index('<body>'):bas.index('<script type="text/plain" id="three3d"')]
        open(T+'/a.js','w',encoding='utf-8',newline='').write(js);open(T+'/g.html','w',encoding='utf-8',newline='').write(g)
        r=subprocess.run(['node','araclar/dil/uret.js',T+'/a.js','dil',T+'/y.json',T+'/g.html'],capture_output=True,text=True)
        if r.returncode:sys.exit('HATA: dil yamasi\n'+r.stderr)
        print(r.stdout.strip());Y=json.load(open(T+'/y.json',encoding='utf-8'))
    def sik(o):  # {dil:[acik boy, deflate+base64]}
        b=json.dumps(o,ensure_ascii=False,separators=(',',':')).encode();z=zlib.compressobj(9,zlib.DEFLATED,-15);return [len(b),base64.b64encode(z.compress(b)+z.flush()).decode()]
    dil='<script type="application/json" id="oyun_dil">'+json.dumps({k:sik(v) for k,v in Y.items()},separators=(',',':'))+'</script>\n'
    yk=open('dil/yukle.js',encoding='utf-8').read();a,b=yk.index('/*BAS*/'),yk.index('/*GOVDE*/');c=yk.index('/*SON*/')
    bas=bas.replace('<head>','<head>\n<script>'+yk[a+7:b]+'</script>',1)
    bas=bas.replace('<script type="text/plain" id="three3d"',dil+'<script>'+yk[b+9:c]+'</script>\n<script type="text/plain" id="three3d"',1)
    return (bas+'<script>window.EVU_V='+json.dumps(veri)+'</script>\n<script type="text/plain" id="oyun">'+js+'</script>\n<script>'+yk[c+7:]+'</script>'+son)
THREE=open('kutuphane/three.min.js',encoding='utf-8').read()  # Ak Kayin 3B agaci, 3B efektler
BOYUT=open('kutuphane/boyut.js',encoding='utf-8').read().replace('/*CAGLAR*/',open('kutuphane/dunyalar.js',encoding='utf-8').read()+open('kutuphane/olaylar.js',encoding='utf-8').read()+open('kutuphane/caglar.js',encoding='utf-8').read()).replace('/*OTAG*/',open('kutuphane/isik.js',encoding='utf-8').read()+open('kutuphane/otag.js',encoding='utf-8').read().replace('/*ESYALAR*/',open('kutuphane/esyalar.js',encoding='utf-8').read())).replace('/*BOZKIR*/',open('kutuphane/bozkir.js',encoding='utf-8').read().replace('/*BOZVERI*/null',open('kutuphane/bozveri.json',encoding='utf-8').read())).replace('/*KARTLAR*/',open('kutuphane/kartlar.js',encoding='utf-8').read().replace('/*KONTUR*/{}',open('kutuphane/kontur.json').read()))
EFEKT=({f[4:-4]:base64.b64encode(open('efekt/'+f,'rb').read()).decode() for f in sorted(os.listdir('efekt')) if f.endswith('.mp3')})  # oyun efektleri (kart, kilic...): her surumde gomulu
t=t.replace('/*THREE*/',THREE).replace('/*BOYUT*/',BOYUT)
# video/ icindeki hangi videolarda ses kaydi var (oyunda bunlar oynarken fon muzigi susar)
def vid_audio(d='video'):
    out=[]
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            if f.endswith('.mp4'):
                b=open(os.path.join(d,f),'rb').read();i=b.find(b'hdlr')
                while i>=0:
                    if b[i+12:i+16]==b'soun':out.append(f[:-4]);break
                    i=b.find(b'hdlr',i+4)
    return out
VA_LIST=vid_audio();print(len(VA_LIST),'sesli video')
import shutil
EXT_SUF=('_yetenek1','_yetenek2','_ozel','_sifa','_kurtulus','_tel')
isext=lambda n:n.startswith('bitig_') or n.endswith(EXT_SUF) or '_ifade_' in n
V={};VA={};EXT=[]
os.makedirs('ses',exist_ok=True)
for f in sorted(os.listdir('ses')):os.remove('ses/'+f)
for f in sorted(os.listdir('voice')):
    n,e=os.path.splitext(f)
    if e!='.mp3':continue
    VA[n]='data:audio/mpeg;base64,'+base64.b64encode(open('voice/'+f,'rb').read()).decode()
    if isext(n):EXT.append(n);shutil.copy('voice/'+f,'ses/'+f)
    else:V[n]=VA[n]
print(len(V),'gömülü ses,',len(EXT),'klasörde (ses/)')
t=t.replace('/*FONT*/','data:font/ttf;base64,'+base64.b64encode(open('runik.ttf','rb').read()).decode())
CAV='data:font/woff2;base64,'+base64.b64encode(open('caveat.woff2','rb').read()).decode()  # Caveat 500, Latin + Kiril
t=t.replace('/*CAVEAT*/',CAV)
tA=t.replace('/*UNLOCK*/false','true').replace('/*FULLSCN*/false','true').replace('evu_','evut_')   # test sürümü: sesler hepsi gömülü
t=dil_sar(t,dict(A=A,V=V,X=EXT,E=EFEKT,S=VA_LIST))
open('Erlik vs Ulgen.html','w',encoding='utf-8',newline='').write(t)
print(len(t)//1024,'KB')
u=dil_sar(tA,dict(A=A,V=VA,X=[],E=EFEKT,S=VA_LIST)).replace("'evu_opt'","'evut_opt'")
open('Erlik vs Ulgen - Test (her sey acik).html','w',encoding='utf-8',newline='').write(u)
print('test ok')

# ---------------- python build.py --exe : tek dosyalik Windows uygulamasi ----------------
# Gerekenler: Go 1.24+ (https://go.dev/dl) ve videolarla muzikler. Onlar su yerlerden birinde aranir:
#   video/ ve muzik/ klasorleri, masaustu klasoru (.../oyun/video) ya da *Masaustu*.zip (bu klasorde veya bir ustunde)
def medya_bul(hedef):
    import glob,zipfile
    say={'video':0,'muzik':0}
    for k in ('.','..'):
        for kok in [k]+glob.glob(k+'/oyun')+glob.glob(k+'/*/oyun'):
            if all(os.path.isdir(os.path.join(kok,a)) for a in say):
                for a in say:
                    shutil.copytree(os.path.join(kok,a),os.path.join(hedef,a));say[a]=len(os.listdir(os.path.join(hedef,a)))
                return kok,say
        for z in sorted(glob.glob(k+'/*Masaustu*.zip')):
            with zipfile.ZipFile(z) as Z:
                for n in Z.namelist():
                    p=n.replace('\\','/').split('/')
                    if len(p)>=2 and p[-2] in say and p[-1]:
                        os.makedirs(os.path.join(hedef,p[-2]),exist_ok=True)
                        with Z.open(n) as g,open(os.path.join(hedef,p[-2],p[-1]),'wb') as c:shutil.copyfileobj(g,c)
                        say[p[-2]]+=1
            if all(say.values()):return z,say
    sys.exit('HATA: video/ ve muzik/ bulunamadi. Masaustu zip dosyasini bu klasorun yanina koy.')

if '--exe' in sys.argv:
    import re,subprocess
    X='masaustu_exe';O=X+'/oyun'
    surum=re.search(r"const VERSION='([^']+)'",t).group(1)
    ortam=dict(os.environ,GOFLAGS='-mod=mod',GOPROXY='off',GOWORK='off',GOTOOLCHAIN='local',CGO_ENABLED='0')
    shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
    try:
        yer,say=medya_bul(O);print('medya:',yer,say)
        shutil.copy('Erlik vs Ulgen.html',O+'/index.html');shutil.copytree('ses',O+'/ses')
        subprocess.run(['go','run','./kaynakuret',surum,'../masaustu_iskelet/simge.ico'],cwd=X,env=ortam,check=True)
        test=['-tags','evutest'] if '--exe-test' in sys.argv else []
        cikti='Erlik vs Ulgen.exe' if not test else 'evutest.exe'
        subprocess.run(['go','build','-trimpath','-ldflags','-s -w -H windowsgui']+test+['-o','../'+cikti,'.'],cwd=X,
            env=dict(ortam,GOOS='windows',GOARCH='amd64'),check=True)
        print(cikti,'v'+surum,os.path.getsize(cikti)//1048576,'MB')
    finally:
        if '--oyunu-birak' not in sys.argv:shutil.rmtree(O,ignore_errors=True)

# ---------------- python build.py --apk : Android telefon surumu (APK); --aab : ayni oyun, Google Play paketi (AAB) ----------------
# Ikisi birlikte verilebilir (--apk --aab). AAB telefona dogrudan yuklenmez, yalniz Play Console'a yuklenir.
# Gerekenler: Java (JDK 17+) ve Android SDK'dan iki parca: build-tools 36 (aapt2, d8, zipalign, apksigner) ve platform 36 (android.jar);
#   AAB icin ayrica bundletool. Eksikse araclar/android/hazirla.sh kendiliginden indirir.
#   SDK klasoru ANDROID_SDK ortam degiskeniyle ya da bu klasorun yanindaki/ustundeki asdk/ klasorunde aranir.
# Imza: mobil_apk/imza.jks. ILK derlemede olusur; KAYBETME. Telefondaki oyunu guncellemek icin hep ayni imza gerekir,
#   baska imzayla derlenen APK eski kurulumun uzerine yuklenmez (once kaldirmak gerekir ve ilerleme silinir).
HDF='36' # hedef Android surumu (Google Play her yil yukseltir)
if '--apk' in sys.argv or '--aab' in sys.argv:
    import re,subprocess,glob,zipfile
    surum=re.search(r"const VERSION='([^']+)'",t).group(1)
    s=[int(x) for x in re.findall(r'\d+',surum)[:3]]+[0,0,0];kod=s[0]*10000+s[1]*100+s[2]
    if os.path.isdir('/opt/asdk') and not os.path.exists('/opt/asdk/bundletool/tamam') or not glob.glob('/opt/asdk/android-'+HDF+'/android.jar') and not os.environ.get('ANDROID_SDK'):
        subprocess.run(['bash','araclar/android/hazirla.sh'],check=True)
    sdk=[p for p in [os.environ.get('ANDROID_SDK',''),'asdk','../asdk','/opt/asdk'] if p and os.path.isdir(p)]
    if not sdk:sys.exit('HATA: Android SDK (asdk/) bulunamadi.')
    bul=lambda ad:(sorted(glob.glob(sdk[0]+'/**/'+ad,recursive=True)) or [None])[-1] # en yeni surum
    aapt2,d8,zipalign,apksigner,ajar=[bul(x) for x in ('aapt2','d8','zipalign','apksigner','android.jar')]
    if None in (aapt2,d8,zipalign,apksigner,ajar):sys.exit('HATA: SDK eksik (build-tools ve platform gerekli).')
    M='mobil_apk';B=M+'/yapi';shutil.rmtree(B,ignore_errors=True);O=B+'/assets/oyun';os.makedirs(O)
    try:
        yer,say=medya_bul(O);print('medya:',yer,say)
        kopru=open(M+'/kopru_mobil.js',encoding='utf-8').read()
        # Telefon surumu: resimler ve TUM sesler sayfaya gomulmez, APK icinde ayri dosya olarak durur (acilis hizlanir, bellek azalir)
        tm=open('template.html',encoding='utf-8',newline='').read().replace('\r\n','\n').replace('/*THREE*/',THREE).replace('/*BOYUT*/',BOYUT)
        tv=[os.path.splitext(f)[0] for f in sorted(os.listdir('voice')) if f.endswith('.mp3')]
        tm=tm.replace('/*FONT*/','data:font/ttf;base64,'+base64.b64encode(open('runik.ttf','rb').read()).decode()).replace('/*CAVEAT*/',CAV)
        tm=dil_sar(tm,dict(A={os.path.splitext(f)[0]:'art/'+f for f in sorted(os.listdir('art'))},V={},X=tv,E=EFEKT,S=vid_audio(O+'/video')))
        h=tm.replace('<head>','<head>\n<script>'+kopru+'</script>',1)
        open(O+'/index.html','w',encoding='utf-8',newline='').write(h);print('APK sayfasi',len(h)//1024,'KB')
        shutil.copytree('art',O+'/art');os.makedirs(O+'/ses')
        for f in os.listdir('voice'):
            if f.endswith('.mp3'):shutil.copy('voice/'+f,O+'/ses/'+f)
        run=lambda *a,**k:subprocess.run([str(x) for x in a],check=True,**k)
        run(aapt2,'compile','--dir',M+'/res','-o',B+'/res.zip')
        run(aapt2,'link','-o',B+'/ham.apk','-I',ajar,'--manifest',M+'/AndroidManifest.xml',B+'/res.zip','-A',B+'/assets',
            '--min-sdk-version','24','--target-sdk-version',HDF,'--version-code',kod,'--version-name',surum,'-0','mp4','-0','mp3','-0','webp','-0','png','-0','jpg','--java',B+'/gen')
        os.makedirs(B+'/cls')
        run('javac','-nowarn','-encoding','UTF-8','-source','8','-target','8','-bootclasspath',ajar,'-d',B+'/cls',
            *glob.glob(M+'/src/**/*.java',recursive=True),*glob.glob(B+'/gen/**/*.java',recursive=True))
        run(d8,'--release','--min-api','24','--lib',ajar,'--output',B,*glob.glob(B+'/cls/**/*.class',recursive=True))
        with zipfile.ZipFile(B+'/ham.apk','a',zipfile.ZIP_DEFLATED) as z:z.write(B+'/classes.dex','classes.dex')
        ks=M+'/imza.jks'
        if not os.path.exists(ks) and os.environ.get('EVU_IMZA_B64'):  # bulut ortaminda imza, ortam degiskeninden gelir
            open(ks,'wb').write(base64.b64decode(os.environ['EVU_IMZA_B64']));print('imza ortam degiskeninden alindi')
        if not os.path.exists(ks):
            if '--yeni-imza' not in sys.argv:
                sys.exit('HATA: mobil_apk/imza.jks yok (EVU_IMZA_B64 de tanimli degil). Yeni imzayla derlenen APK telefondaki oyunun uzerine YUKLENMEZ. '
                         'Bilerek yeni imza olusturmak icin: python3 build.py --apk --yeni-imza')
            run('keytool','-genkeypair','-keystore',ks,'-alias','evu','-keyalg','RSA','-keysize','2048','-validity','36500',
                '-storepass','erlikulgen','-keypass','erlikulgen','-dname','CN=Erlik vs Ulgen, O=Ozan Yilmaz, C=TR')
            print('YENI IMZA OLUSTU:',ks,'(bunu sakla)')
        if '--aab' in sys.argv: # APK'nin icerigi AAB modulune cevrilir, bundletool paketler, ayni anahtarla imzalanir
            run(aapt2,'convert','--output-format','proto','-o',B+'/proto.apk',B+'/ham.apk')
            with zipfile.ZipFile(B+'/proto.apk') as g,zipfile.ZipFile(B+'/base.zip','w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
                for n in g.namelist():
                    z.writestr({'AndroidManifest.xml':'manifest/AndroidManifest.xml','classes.dex':'dex/classes.dex'}.get(n,n),g.read(n))
            open(B+'/bt.json','w').write('{"compression":{"uncompressedGlob":["assets/**.mp4","assets/**.mp3","assets/**.webp","assets/**.png","assets/**.jpg","res/raw/**"]}}')
            aab='Erlik vs Ulgen.aab';os.path.exists(aab) and os.remove(aab)
            run('java','-cp',sdk[0]+'/bundletool/*','com.android.tools.build.bundletool.BundleToolMain','build-bundle','--modules='+B+'/base.zip','--config='+B+'/bt.json','--output='+aab)
            run('jarsigner','-sigalg','SHA256withRSA','-digestalg','SHA-256','-keystore',ks,'-storepass','erlikulgen','-keypass','erlikulgen',aab,'evu',stdout=subprocess.DEVNULL)
            print(aab,'v'+surum,'(kod',kod,')',os.path.getsize(aab)//1048576,'MB')
        if '--apk' not in sys.argv:sys.exit()
        run(zipalign,'-p','-f','4',B+'/ham.apk',B+'/hizali.apk')
        cikti='Erlik vs Ulgen.apk'
        run(apksigner,'sign','--ks',ks,'--ks-key-alias','evu','--ks-pass','pass:erlikulgen','--key-pass','pass:erlikulgen','--out',cikti,B+'/hizali.apk')
        print(cikti,'v'+surum,'(kod',kod,')',os.path.getsize(cikti)//1048576,'MB')
    finally:
        if '--oyunu-birak' not in sys.argv:shutil.rmtree(B,ignore_errors=True)
