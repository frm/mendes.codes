import re,sys
from playwright.sync_api import sync_playwright
from PIL import Image
SL='a-look-into-bloom-filters-with-ruby';W,H,sc,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':W,'height':H},color_scheme=sc,has_touch=W<700,is_mobile=W<700);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print('LOG',m.text) if m.type=='error' else 0)
    g.add_init_script("const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:G.call(this,k,...a)}")
    g.goto('http://localhost:3000/blog/'+SL);g.wait_for_timeout(1300);ims=[]
    def snap(): g.screenshot(path='_s.png');ims.append(Image.open('_s.png').convert('RGB'))
    snap()
    def to(k): g.evaluate("([k,ph])=>{const e=document.querySelectorAll('.stp')[k],r=e.getBoundingClientRect();scrollBy({top:ph?r.top-innerHeight*.66:r.top+r.height/2-innerHeight/2,behavior:'instant'})}",[k,W<900])
    for k in range(7):
        to(k)
        if k==1: g.wait_for_timeout(560);snap()
        g.wait_for_timeout(1900);snap();print(k,g.evaluate("[document.querySelector('.stp.on')&&[...document.querySelectorAll('.stp')].indexOf(document.querySelector('.stp.on')),document.querySelector('.wd').textContent,document.querySelector('.vd').textContent,document.querySelector('.cp').textContent].join(' | ')"))
    st=lambda:g.evaluate("[document.querySelector('.bf input').value,document.querySelector('.vd').textContent,document.querySelector('.cp').textContent].join(' | ')")
    g.fill('.bf input','porto');g.keyboard.press('Enter');g.wait_for_timeout(1500);print('add',st())
    g.click('[data-do=test]');g.wait_for_timeout(1500);print('test',st());g.fill('.bf input','lisboa');g.click('[data-do=test]');g.wait_for_timeout(1500);print('test',st())
    g.click('[data-do=pour]');g.wait_for_timeout(3200);print('pour',st());g.click('[data-do=guess]');g.wait_for_timeout(5000);print('guess',st());snap()
    to(3);g.wait_for_timeout(1700);print('back',g.evaluate("document.querySelector('.wd').textContent"));to(6);g.wait_for_timeout(700);print('return',st())
    g.click('[data-do=wipe]');g.wait_for_timeout(500);print('wipe',st());print('overflow',g.evaluate('document.documentElement.scrollWidth-innerWidth'));b.close()
n=len(ims);cols=5 if W>700 else n;rw=(n+cols-1)//cols;S=Image.new('RGB',(cols*(W+10),rw*(H+10)),'#888')
for i,m in enumerate(ims):S.paste(m,(i%cols*(W+10),i//cols*(H+10)))
S.save(out)
