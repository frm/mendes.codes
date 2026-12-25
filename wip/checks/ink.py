import re,sys
from playwright.sync_api import sync_playwright
from PIL import Image
n=[0]
def patch(r):
    x=r.fetch();t=x.text()
    if 'Math.min' in t and '800' in t and 'webgl2' in t:
        t2=re.sub(r'Math\.min\((\w+),800\)',r'Math.min(\1,300)',t);t2=re.sub(r'<22;',r'<4;',t2);t2=re.sub(r'=480\b',r'=60',t2);n[0]+=t2!=t;t=t2
    r.fulfill(response=x,body=t)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);ims=[]
    for sc,path in(('light',''),('dark',''),('light','writing')):
        g=b.new_page(viewport={'width':1280,'height':800},color_scheme=sc);g.on('console',lambda m:m.type=='error' and print(m.text[:300]));g.route('**/_next/static/**/*.js',patch)
        g.goto('http://localhost:3000/'+path);g.wait_for_timeout(9000)
        if sc=='dark':
            for i in range(14): g.mouse.move(800+i*22,300+(i%5)*30);g.wait_for_timeout(120)
        g.screenshot(path='/tmp/i.png',timeout=90000);ims.append(Image.open('/tmp/i.png').convert('RGB'));g.close()
    b.close()
o=Image.new('RGB',(3880,800),'#888')
for i,m in enumerate(ims):o.paste(m,(i*1300,0))
o.save('/tmp/ink.png');print('patched',n)
