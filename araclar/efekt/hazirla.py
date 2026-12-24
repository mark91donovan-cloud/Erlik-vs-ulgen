# Oyun efektlerini hazırlar: baş/son sessizliği keser, ses düzeyini eşitler, küçük mono mp3 yazar.
# Kullanım: python3 araclar/efekt/hazirla.py <ham mp3 klasörü>   → efekt/ses_*.mp3 (build.py /*EFEKT*/ olarak gömer)
# Düzey: 150 Hz üstünde (telefon hoparlörünün verdiği yer) en gür 0,1 saniyenin dB değeri.
import sys,os,subprocess,numpy as np
H=dict(kutlama=-18,kayip=-20,sifa=-21,belir=-24,yetenek_yeralti=-21,yetenek_gok=-21,kalkan_kur=-21,basarim=-21,kurt=-21,kartal=-23,kemik=-20,zehir=-23,kart=-29,
 kart_cevir=-30,kilic=-21,savusturma=-19,kirilma=-15,cekic=-16,zincir=-24,kapan=-16,yarasa=-25,bileme=-27,cingirak=-27,
 elo=-24,kalp=-21,karistir=-26,ok=-19,vurus=-16)
# kayıttaki uğultu/dip gürültüsü için ses başına süzgeç ve kırpma eşiği (tepeye oran; öbürlerinde .02)
SUZ=dict(karistir='highpass=f=150',ok='highpass=f=90')
ESIK=dict(karistir=.05,ok=.03,zincir=.2)
SR=44100
def oku(f,flt='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',flt,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def gur(a,w=4410):
    s=np.convolve(a*a,np.ones(w)/w,'full')[::441];return 10*np.log10(s.max()+1e-12)
if __name__=='__main__':
    top=0
    for f in sorted(os.listdir(sys.argv[1])):
        k=f[4:-4]
        if not(f.startswith('ses_') and f.endswith('.mp3')):continue
        if k not in H:print('düzeyi yok, atlandı:',f);continue
        p=os.path.join(sys.argv[1],f);a=oku(p,SUZ.get(k,'anull'));g=H[k]-gur(oku(p,'highpass=f=150'))
        m=np.flatnonzero(abs(a)>abs(a).max()*ESIK.get(k,.02));i=max(0,m[0]-int(.004*SR));j=min(len(a),m[-1]+int(.09*SR));a=a[i:j]*10**(g/20)
        n=int(.08*SR);a[-n:]*=np.linspace(1,0,n)
        subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','alimiter=limit=0.89:level=false','-codec:a','libmp3lame','-b:a','64k','-map_metadata','-1','efekt/'+f],input=a.astype(np.float32).tobytes(),check=True)
        b=os.path.getsize('efekt/'+f);top+=b;print(f'{k:16s} {len(a)/SR:.2f} sn  kazanç {g:+.1f} dB  {b} bayt')
    print('toplam',top)
