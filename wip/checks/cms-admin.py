import json,io
from playwright.sync_api import sync_playwright
from PIL import Image
P=open('/tmp/cred').read()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':1360,'height':900},color_scheme='light');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:3000/admin');g.wait_for_selector('#field-email');g.fill('#field-email','test@example.test');g.fill('#field-password',P);g.click('button[type=submit]');g.wait_for_url('**/admin');g.wait_for_timeout(2500);g.screenshot(path='/tmp/a0.png')
    A=c.request
    H={'Origin':'http://localhost:3000'}
    ds=A.get('http://localhost:3000/api/posts?limit=50&depth=0').json()['docs']
    for d in ds:
        r=A.patch(f"http://localhost:3000/api/posts/{d['id']}?depth=0",data={'body':d['body'],'_status':'published'},headers=H);j=r.json()
        print(d['slug'][:30],r.status,'same',j.get('doc',{}).get('body')==d['body'],json.dumps(j)[:200] if r.status!=200 else '')
    im=io.BytesIO();Image.effect_noise((2200,1300),90).convert('RGB').save(im,'JPEG');r=A.post('http://localhost:3000/api/media',multipart={'file':{'name':'test pic.jpg','mimeType':'image/jpeg','buffer':im.getvalue()},'_payload':json.dumps({'alt':'Noise'})},headers=H);m=r.json()['doc'];print('upload',r.status,m['url'],{k:(v['width'],v['url']) for k,v in m['sizes'].items()})
    i=[d for d in ds if d['slug']=='mix-format-from-anywhere'][0]
    body=json.loads(json.dumps(i['body']));body['root']['children'].insert(2,{'type':'block','version':2,'format':'','fields':{'id':'676a0000aaaaaaaaaaaaaaaa','blockName':'','blockType':'picture','image':m['id'],'caption':'A caption','wide':True}})
    print('picture in post',A.patch(f"http://localhost:3000/api/posts/{i['id']}",data={'body':body,'_status':'published'},headers=H).status)
    v=c.new_page();v.goto('http://localhost:3000/blog/mix-format-from-anywhere');v.wait_for_timeout(1500);v.screenshot(path='/tmp/a2.png');print('img',v.evaluate("(()=>{const i=document.querySelector('.pic img');return[i.currentSrc,i.naturalWidth,i.getBoundingClientRect().width,document.documentElement.scrollWidth]})()"))
    g.goto(f"http://localhost:3000/admin/collections/posts/{i['id']}");g.wait_for_selector('.ContentEditable__root');g.wait_for_timeout(3500);g.screenshot(path='/tmp/a1.png')
    e=g.locator('.ContentEditable__root p').first;e.click();g.keyboard.press('End');g.keyboard.type(' Typed in the CMS.');g.wait_for_timeout(3500);g.click('#action-save');g.wait_for_timeout(2500);v.reload();print('typed text live','Typed in the CMS.' in v.inner_text('main'))
    A.patch(f"http://localhost:3000/api/posts/{i['id']}",data={'body':i['body'],'_status':'published'},headers=H);print('del',A.delete(f"http://localhost:3000/api/media/{m['id']}",headers=H).status);v.reload();print('restored','Typed' not in v.inner_text('main'),v.locator('.pic').count())
    print('errors',er);b.close()
