# Boy kart arkaları: araclar/boy/arka/4|5|6.jpg (832x1248, kırmızı zemin + turkuaz maden, ortası boş daire) -> art/boy_arka4|5|6.webp
# Kırmızı boyun zemin rengine, turkuaz çerçeve rengine çevrilir; gri kalır (template.html > boyArka). Ortadaki daireyi oyun çizer.
# Çalıştır: python3 araclar/boy/arka.py   (Pillow)
import os
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for i in '456':
    m=Image.open(f'arka/{i}.jpg').convert('RGB');ImageDraw.Draw(m).ellipse((200,406,632,838),fill=(70,70,68))
    f=f'../../art/boy_arka{i}.webp';m.resize((400,600),Image.LANCZOS).save(f,quality=72,method=6);print(f,os.path.getsize(f))
