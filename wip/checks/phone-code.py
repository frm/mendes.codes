import sys
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-gpu']);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,color_scheme='dark');g=c.new_page();g.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    ims=[]
    for u,idx in(('jobs-and-timers-in-neovim',(2,4,6)),('a-look-into-bloom-filters-with-ruby',(0,2)),('stop-the-overhead',(0,))):
        g.goto('http://localhost:3000/blog/'+u);g.wait_for_timeout(900)
        info=g.evaluate("()=>[...document.querySelectorAll('.pr figure')].map(f=>{const p=f.querySelector('pre');if(!p)return null;const c=getComputedStyle(p);return [p.scrollWidth,p.clientWidth,c.fontSize,c.lineHeight,c.padding,c.whiteSpace,Math.round(f.getBoundingClientRect().left),Math.round(f.getBoundingClientRect().width)]})");print(u,info)
        for i in idx:
            g.evaluate("i=>{const f=[...document.querySelectorAll('.pr figure')].filter(x=>x.querySelector('pre'))[i];scrollTo(0,f.getBoundingClientRect().top+scrollY-170)}",i);g.wait_for_timeout(300);g.screenshot(path='/tmp/m.png');ims.append(Image.open('/tmp/m.png').convert('RGB'))
    b.close()
w=ims[0].width;o=Image.new('RGB',((w+20)*3,(ims[0].height+20)*2),'#888')
for i,m in enumerate(ims):o.paste(m,((i%3)*(w+20),(i//3)*(m.height+20)))
o.save(out)
