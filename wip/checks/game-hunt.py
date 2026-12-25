import re,sys
from playwright.sync_api import sync_playwright
from PIL import Image
SL='you-must-return-here-with-a-shrubbery';W,H,sc,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':W,'height':H},color_scheme=sc,has_touch=W<700,is_mobile=W<700);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script("const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:G.call(this,k,...a)}")
    g.goto('http://localhost:3000/blog/'+SL);g.wait_for_timeout(1300);ims=[]
    def snap(k=None):
        if k: g.evaluate("k=>{const r=document.querySelector(`.pz[data-p=${k}]`).getBoundingClientRect();scrollBy({top:r.top-Math.max(20,(innerHeight-r.height)/2),behavior:'instant'})}",k);g.wait_for_timeout(250)
        g.screenshot(path='_s.png');ims.append(Image.open('_s.png').convert('RGB'))
    B=lambda k:g.locator(f'.pz[data-p={k}]');sy=lambda k:B(k).locator('.sy').text_content()
    ov=lambda:g.evaluate('document.documentElement.scrollWidth-innerWidth')
    snap();snap('cipher')
    B('cipher').get_by_text('Frequency').click();print(sy('cipher'));B('cipher').get_by_text('weird alien').click()
    for l in 'TODIA':
        B('cipher').locator(f'.msg .gl[data-l={l}]').first.click();B('cipher').locator('.chart .gl').nth(ord(l)-65).click()
    print(sy('cipher'));snap('cipher')
    B('cipher').locator('.msg .gl[data-l=L]').first.click();g.keyboard.press('x');print(sy('cipher'));g.keyboard.press('l');g.wait_for_timeout(1900);print('cipher over',B('hash').is_visible())
    print(B('hash').locator('.n').text_content());B('hash').get_by_text('Fetch').click();print(sy('hash'))
    f=B('hash').locator('input');f.fill('Qm'+f.input_value());B('hash').get_by_text('Fetch').click();print(sy('hash'));snap('hash')
    f.fill(f.input_value()[:-1]);f.press('Enter');g.wait_for_timeout(200);print('hash over',B('rle').is_visible())
    for t in('Morse','Hebrew numerals','HTML entities','ASCII','Chess moves'): B('rle').get_by_text(t,exact=True).click();print(t,'|',sy('rle'))
    snap('rle');B('rle').get_by_text('Run-length').click();g.wait_for_timeout(1500);snap('rle');B('rle').locator('.swap').click();snap('rle')
    q=B('rle').locator('canvas').screenshot(path='qr2.png')
    B('rle').locator('.scan').click();print(sy('rle'));i=B('rle').locator('.f2 input');i.fill('bitly');i.press('Enter');print(sy('rle'));i.fill('tinyurl');i.press('Enter');g.wait_for_timeout(200);print('rle over',B('grail').is_visible())
    B('grail').locator('.go').click();print(sy('grail'));snap('grail');R=B('grail').locator('input');R.evaluate("e=>{e.value=8;e.dispatchEvent(new Event('input'))}");B('grail').get_by_text('+ is 0').click();print(B('grail').locator('.dec').text_content());B('grail').locator('.go').click();print(sy('grail'))
    B('grail').get_by_text('+ is 1').click();snap('grail');B('grail').locator('.go').click();g.wait_for_timeout(200);print('grail over',B('syn').is_visible())
    snap('syn');B('syn').locator('.lis').click();print(sy('syn'))
    for t in('Red','Green','Blue'): B('syn').get_by_text(t).click()
    print(sy('syn'));B('syn').locator('.lis').click();g.wait_for_timeout(9000);print(sy('syn'),'|',B('syn').locator('.tr').text_content(),'| over',B('bacon').is_visible());snap('syn')
    for t in('nmap','curl 35','Footloose','ping -c 1','bacon in hex','6261636f6e','Linux'): B('bacon').locator('.tools').get_by_text(t).first.click()
    snap('bacon');B('bacon').locator('.tm input').fill('ping -c 1 -p "6261636f6e" 35.205.111.108');g.keyboard.press('Enter');g.wait_for_timeout(200);print('bacon over',B('pdu').is_visible());snap('bacon')
    print(B('pdu').locator('.dec').text_content());snap('pdu');B('pdu').locator('input').evaluate("e=>{e.value=7;e.dispatchEvent(new Event('input'))}");g.wait_for_timeout(900);print(B('pdu').locator('.dec').text_content());snap('pdu')
    print(g.locator('.tally').inner_text().replace('\n',' / '),'overflow',ov());g.evaluate("document.querySelector('.tally').scrollIntoView({block:'center'})");snap()
    g.reload();g.wait_for_timeout(900);print('again: locked',not B('hash').is_visible())
    B('cipher').get_by_text('Give up').click();g.wait_for_timeout(200);print('gave up ->',B('hash').is_visible(),B('cipher').locator('.msg').inner_text().replace('\n','')[:60]);g.locator('.pr .mode button').click();print('read mode',B('pdu').is_visible());b.close()
import cv2
im=cv2.imread('qr2.png');print('QR scans as:',cv2.QRCodeDetector().detectAndDecode(im)[0])
cols=4 if W>700 else 9;rw=(len(ims)+cols-1)//cols;S=Image.new('RGB',(cols*(W+10),rw*(H+10)),'#888')
for i,m in enumerate(ims):S.paste(m,(i%cols*(W+10),i//cols*(H+10)))
S.save(out);print(len(ims))
