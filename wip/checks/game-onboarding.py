import re,sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H,sc,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4];touch=W<700
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H},color_scheme=sc,has_touch=touch,is_mobile=touch);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script("const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:G.call(this,k,...a)}")
    g.goto('http://localhost:3000/blog/unsucking-your-project-onboarding');g.wait_for_timeout(1300);ims=[]
    def snap(q=None):
        if q: g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();scrollBy({top:r.top-Math.max(20,(innerHeight-r.height)/2),behavior:'instant'})}",q);g.wait_for_timeout(200)
        g.screenshot(path='_s.png');ims.append(Image.open('_s.png').convert('RGB'))
    snap();wk=g.locator('[data-week]');n=0;path=[]
    while True:
        bs=wk.locator('.tools button');bs.first.wait_for(timeout=9000);t=bs.first.text_content()
        if 'again' in t: break
        path.append(wk.locator('.wk-t').text_content()+' '+' / '.join(bs.all_text_contents()));(bs.last if 'Ask on Slack' in t else bs.first).click();n+=1;g.wait_for_timeout(100)
        if n==5: g.wait_for_timeout(2600);snap('[data-week]')
    print(*path,wk.locator('.wk-t').text_content(),sep='\n  ');snap('[data-week]')
    for k in('server','lint'):
        g.locator(f'[data-rec={k}] .go').click();g.wait_for_timeout(9500);print(k,g.locator(f'[data-rec={k}] .go').text_content(),'|',g.locator(f'[data-rec={k}] .log').inner_text().strip().split('\n')[-1])
    snap('[data-rec=lint]');g.locator('[data-rec=setup] .go').click();g.wait_for_timeout(7000);snap('[data-rec=setup]');g.wait_for_timeout(6500);print('setup |',g.locator('[data-rec=setup] .hl').text_content(),'|',g.locator('[data-rec=setup] .note').text_content());snap('[data-rec=setup]')
    g.evaluate("[...document.querySelectorAll('main>section h2')].at(-2).scrollIntoView()");snap();print('overflow',g.evaluate('document.documentElement.scrollWidth-innerWidth'),'console-ish classes ok');b.close()
S=Image.new('RGB',(len(ims)*(W+10) if W<700 else 4*(W+10),H if W<700 else 2*(H+10)),'#888')
for i,m in enumerate(ims):S.paste(m,((i if W<700 else i%4)*(W+10),0 if W<700 else i//4*(H+10)))
S.save(out)
