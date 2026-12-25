import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import base64,io,json,sys,time
from playwright.sync_api import sync_playwright
from PIL import Image
C=[(3,[[.95,.2],[.6,.35],[.45,.6]],[[.5,.75],[.72,.5],[.9,.62]]),(41,[[.4,.3],[.65,.6],[.95,.4]],[[.9,.8],[.7,.35],[.5,.5]]),(97,[[.98,.7],[.75,.4],[.5,.45]],[[.6,.2],[.7,.6],[.88,.75]]),(160,[[.55,.15],[.6,.55],[.85,.65]],[[.95,.35],[.78,.5],[.55,.7]]),(233,[[.45,.7],[.6,.35],[.85,.3]],[[.8,.8],[.66,.55],[.45,.4]]),(310,[[.9,.15],[.75,.6],[.5,.65]],[[.42,.35],[.62,.45],[.8,.3]])]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1500,'height':900});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and print(m.text[:300]))
    g.goto('file://'+os.path.abspath('ban.html'))
    for n,(t,a,c) in enumerate(C):
        t0=time.time();g.evaluate("([t])=>start(t,330,400)",[t]);g.evaluate("warm_(420)");g.evaluate("([p])=>stroke(p,1.3)",[a]);g.evaluate("rest(.5)");g.evaluate("([p])=>stroke(p,1.2)",[c]);g.evaluate("rest(.25)")
        Image.open(io.BytesIO(base64.b64decode(g.evaluate("shot(1,1500)").split(',')[1]))).convert('RGB').save(f'c{n}.png');print(n,round(time.time()-t0,1),flush=True)
    b.close()
o=Image.new('RGB',(3*620,2*372),'#777')
for n in range(6):o.paste(Image.open(f'c{n}.png').resize((612,367)),(n%3*620,n//3*372))
o.save('sheet.png')
