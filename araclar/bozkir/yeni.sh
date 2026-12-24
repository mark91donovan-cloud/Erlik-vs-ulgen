A1="akin:{a:'Hotan',b:'Oş',f:'B',k:2,t:.5,e:2.3,sure:'6:24'},koruma:['Turfan']"
A2="akin:{a:'Hotan',b:'Kuça',f:'B',k:2,t:.5,e:2.3,sure:'6:24'},koruma:['Çaç','Turfan']"
K="tarz:'masa',yaw:.10,kam:[0,5,262,.10,.86]"
timeout 100 python3 cek.py n1.png "kur({$K,hafta:1,sahip:{Balasagun:0,Turfan:1,Hotan:2,'Oş':3,Semerkant:4,Buhara:5,Cabgukent:6,'Ak-Tağ':7},$A1,w:2400,h:1350,ek:1.5,dk:3072})" 2400 1350 har.html & 
timeout 100 python3 cek.py n3.png "kur({$K,hafta:3,sahip:{Balasagun:0,Turfan:1,Hotan:2,'Oş':3,Semerkant:4,Buhara:5,Cabgukent:6,'Ak-Tağ':7,'Beşbalık':0,'Kuça':null,'Kaşgar':4,'Çaç':7,'Taraz':5},$A2,w:2400,h:1350,ek:1.5,dk:3072})" 2400 1350 har.html & wait
