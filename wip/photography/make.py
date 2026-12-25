import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import json,os
from PIL import Image
P=[(187,'Three chimneys','full','80mm, f/8, 1/250s'),(180,'The tram coming up','','23mm, f/5.6, 1/250s'),(172,'Arches','','23mm, f/8, 1/320s'),(281,'Flags in the fog','alone','35mm, f/8, 1/250s'),
(236,'Still water','','35mm, f/4, 1/125s'),(109,'Yellow line','','35mm, f/5.6, 1/500s'),(283,'Between towers','','35mm, f/8, 1/500s'),(196,'Lamps','','35mm, f/4, 1/160s'),(365,'Two chairs','','23mm, f/2.8, 1/250s'),
(395,'Downhill at night','full','23mm, f/2, 1/60s'),(264,'Shadow of a building','','80mm, f/8, 1/500s'),(176,'Looking up','','16mm, f/8, 1/320s'),(371,'Morning','alone','35mm, f/2, 1/80s'),(251,'Under the bridge','','28mm, f/8, 1/500s'),(332,'Rush hour','','16mm, f/11, 8s'),
(83,'Parked','','23mm, f/2.8, 1/250s'),(309,'Net','','35mm, f/2, 1/500s'),(366,'Corner','full','23mm, f/5.6, 1/250s'),(103,'Window','','16mm, f/4, 1/60s'),(225,'Every window','','80mm, f/8, 1/250s')]
os.makedirs('../prototype/photos',exist_ok=True);out=[];tot={}
for id,t,s,x in P:
    im=Image.open(f'raw/{id}.jpg').convert('RGB');slug=t.lower().replace(' ','-')
    for w in(480,800,1280):
        # width that counts is the long side's share, so portraits stay sharp too
        W=min(w,im.width)
        if w==1280 and im.width<1000: W=im.width
        r=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS) if W<im.width else im
        f=f'../prototype/photos/{slug}-{w}.avif';r.save(f,quality=62,speed=5);tot[w]=tot.get(w,0)+os.path.getsize(f)
    out.append(dict(s=slug,t=t,w=im.width,h=im.height,l=s,x=x))
json.dump(out,open('photos.json','w'));print({k:round(v/len(P)/1024) for k,v in tot.items()},'KB average')
