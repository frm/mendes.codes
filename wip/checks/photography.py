from playwright.sync_api import sync_playwright
from PIL import Image
NOINK="{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return this.id==='c'?null:o.call(this,t,...a)}}"
font='@font-face{font-family:"Libre Franklin";src:url(http://localhost:8123/_f.woff2);font-weight:100 900}'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h,mode,**k):
        c=b.new_context(viewport={'width':w,'height':h},**k);g=c.new_page();er=[];g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.on('console',lambda m:m.type=='error' and 'net::' not in m.text and print('CON',m.text[:300]));g.add_init_script(NOINK)
        g.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(path='../../src/fonts/libre-franklin-latin-wght-normal.woff2') if 'libre-franklin-latin-wght-normal' in r.request.url else r.abort())
        g.goto('http://localhost:8123/index.html#photography',wait_until='commit');g.wait_for_timeout(700);g.evaluate("m=>{document.documentElement.dataset.mode=m;document.documentElement.classList.toggle('dk',m==='dark')}",mode);return g
    S="()=>[location.hash,document.querySelector('#pv').open,document.querySelectorAll('.away').length,Math.round(scrollY)]"
    g=page(1280,800,'light');g.wait_for_timeout(2500);g.screenshot(path='/tmp/top.png')
    g.locator('.ph').nth(1).scroll_into_view_if_needed();g.wait_for_timeout(1500);g.locator('.ph').nth(1).click();g.wait_for_timeout(900);print('click',g.evaluate(S));g.screenshot(path='/tmp/o.png');g.go_back();g.wait_for_timeout(900);print('back button',g.evaluate(S))
    g.locator('.ph').nth(1).click();g.wait_for_timeout(800);[ (g.locator('#pv .nx').click(),g.wait_for_timeout(350)) for _ in range(4)];print('next x4',g.evaluate(S));g.locator('#pv .cl').click();g.wait_for_timeout(1000);print('close',g.evaluate(S))
    g.goto('about:blank');g.goto('http://localhost:8123/index.html#photography/yellow-line',wait_until='commit');g.wait_for_timeout(1500);print('direct link',g.evaluate(S));g.keyboard.press('Escape');g.wait_for_timeout(1000);print('esc',g.evaluate(S))
    m=page(390,800,'dark',device_scale_factor=2,is_mobile=True,has_touch=True);m.wait_for_timeout(1500);m.locator('.ph').first.tap();m.wait_for_timeout(900)
    cd=m.context.new_cdp_session(m)
    def sw(x0,y0,x1,y1):
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
        for k in range(1,6): cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*k/5,'y':y0+(y1-y0)*k/5}]})
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});m.wait_for_timeout(900)
    sw(300,400,120,405);print('swipe left',m.evaluate(S));sw(200,350,205,560);print('swipe down',m.evaluate(S))
    b.close()

def grid(fs,n,w,out):
    im=[Image.open(f).convert('RGB') for f in fs];im=[x.resize((w,x.height*w//x.width)) for x in im];h=max(x.height for x in im);o=Image.new('RGB',(n*(w+8),(len(im)+n-1)//n*(h+8)),'#888')
    for k,x in enumerate(im):o.paste(x,(k%n*(w+8),k//n*(h+8)))
    o.save(out)
grid(['/tmp/top.png','/tmp/o.png'],2,800,'/tmp/last.png')
