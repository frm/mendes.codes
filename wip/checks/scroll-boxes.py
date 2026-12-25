from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-gpu'],ignore_default_args=['--hide-scrollbars']);ims=[]
    def shot(g,sel,i=0):
        e=g.locator(sel).nth(i);e.evaluate("e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-60)");g.wait_for_timeout(500);e.screenshot(path='/tmp/x.png');ims.append(Image.open('/tmp/x.png').convert('RGB'))
    g=b.new_page(viewport={'width':1280,'height':900},device_scale_factor=1.5);g.add_init_script('''{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==="2d"?o.call(this,t,...a):null}}''')
    g.goto('http://localhost:3000/blog/jobs-and-timers-in-neovim');g.wait_for_timeout(2500);shot(g,'.nv')
    print(g.evaluate("()=>{const e=document.querySelector('.nv .ed'),l=e.children[1].getBoundingClientRect().height;return [e.clientHeight,l,e.clientHeight/l,e.offsetWidth-e.clientWidth,e.offsetHeight-e.clientHeight]}"))
    g.goto('http://localhost:3000/blog/you-must-return-here-with-a-shrubbery');g.wait_for_timeout(1500);g.evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Just let me read')).click()");g.wait_for_timeout(1500)
    n=g.evaluate("()=>[...document.querySelectorAll('.raw,.out,.log')].map((e,i)=>[i,e.className,e.scrollHeight,e.clientHeight,e.scrollWidth,e.clientWidth,!!e.offsetParent])");print(n)
    t=[r for r in n if r[6] and r[2]>r[3]+2]
    if t: shot(g,'.raw,.out,.log',t[0][0])
    b.close()
w=max(i.width for i in ims);o=Image.new('RGB',(w,sum(i.height+15 for i in ims)),'#888');y=0
for i in ims:o.paste(i,(0,y));y+=i.height+15
o.save('/tmp/nv.png')
