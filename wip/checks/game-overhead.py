import re,sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H,sc,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4];touch=W<700
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H},color_scheme=sc,has_touch=touch,is_mobile=touch);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script("const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:G.call(this,k,...a)}")
    g.goto('http://localhost:3000/blog/stop-the-overhead');g.wait_for_timeout(1300);ims=[]
    G=lambda k:g.locator(f'[data-game={k}]');sy=lambda k:G(k).locator('.sy').text_content()
    def snap(): g.screenshot(path='_s.png');ims.append(Image.open('_s.png').convert('RGB'))
    def see(k): g.evaluate("k=>{const r=document.querySelector(`[data-game=${k}]`).getBoundingClientRect();scrollBy({top:r.top-Math.max(20,(innerHeight-r.height)/2),behavior:'instant'})}",k)
    def tab(k):
        if touch: G(k).get_by_text('Switch window').click()
        else: g.keyboard.press('Tab')
    col=lambda k:g.evaluate("k=>{const s=document.querySelector(`[data-game=${k}] .pgb`).style.background;return({'rgb(47, 158, 107)':0,'rgb(61, 123, 224)':1,'rgb(233, 138, 42)':2,'rgb(233, 138, 43)':2})[s]}",k)
    see('dance');g.wait_for_timeout(300);snap();G('dance').locator('.veil button').click();g.wait_for_timeout(200);snap()
    tab('dance');g.wait_for_timeout(200);snap();g.wait_for_timeout(1200);print('one tab:',sy('dance'));snap()
    if not touch: g.keyboard.press('r');print(sy('dance'))
    tab('dance');g.wait_for_timeout(1400);print('second tab:',sy('dance'))
    if not touch: g.keyboard.press('r');print(sy('dance'));g.keyboard.press('1');print(sy('dance'))
    tab('dance');g.wait_for_timeout(120);tab('dance');g.wait_for_timeout(1400);print('double tab:',sy('dance'));snap()
    (G('dance').get_by_text('Refresh the browser').click() if touch else g.keyboard.press('r'));g.wait_for_timeout(700);print(sy('dance'));snap();n=col('dance')
    tab('dance');g.wait_for_timeout(1300);w=(n+1)%3
    A=lambda k,i:(G(k).locator('.ans button').nth(i).click() if touch else g.keyboard.press(str(i+1)))
    A('dance',w);print('wrong answer:',sy('dance'));A('dance',n);g.wait_for_timeout(300);print(G('dance').locator('.hl').text_content(),G('dance').locator('.rw').count());see('dance');snap()
    see('short');G('short').locator('.veil button').click();g.wait_for_timeout(300)
    if touch: G('short').get_by_text('Refresh from').click()
    else: g.keyboard.press(',');g.keyboard.press('r')
    g.wait_for_timeout(1100);print('shortcut:',sy('short'));n=col('short');tab('short');g.wait_for_timeout(1250);A('short',n);g.wait_for_timeout(300);print(G('short').locator('.hl').text_content(),'|',G('short').locator('.yr').text_content());see('short');snap()
    G('short').locator('.day input').evaluate("e=>{e.value=200;e.dispatchEvent(new Event('input'))}");print(G('short').locator('.yr').text_content())
    G('dance').locator('.veil button').click();g.keyboard.press('Escape');g.wait_for_timeout(200);print('escape:',G('dance').locator('.veil').is_visible(),'overflow',g.evaluate('document.documentElement.scrollWidth-innerWidth'));b.close()
cols=4 if W>700 else 9;rw=(len(ims)+cols-1)//cols;S=Image.new('RGB',(cols*(W+10),rw*(H+10)),'#888')
for i,m in enumerate(ims):S.paste(m,(i%cols*(W+10),i//cols*(H+10)))
S.save(out)
