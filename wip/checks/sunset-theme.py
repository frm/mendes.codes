from playwright.sync_api import sync_playwright
S="()=>[document.documentElement.classList.contains('dk')?'dark':'light',(()=>{try{return localStorage.getItem('theme')}catch{return 'n/a'}})(),document.querySelector('#theme').title]"
def fake(t): return "{const D0=Date,off=D0.parse('%s')-D0.now();const n=D0.now.bind(D0);D0.now=()=>n()+off}"%t
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,u in(('SITE','http://localhost:3000/about'),('PROTO','http://localhost:8123/index.html')):
        print('==',name)
        for t,s in(('2026-12-23T12:00:00Z','dark'),('2026-12-23T20:00:00Z','light'),('2027-06-21T19:30:00Z','dark')):
            c=b.new_context(color_scheme=s);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:160]));g.on('console',lambda m:m.type=='error' and 'net::' not in m.text and er.append(m.text[:160]));g.add_init_script(fake(t)+"HTMLCanvasElement.prototype.getContext=()=>null;" if name=='SITE' else fake(t))
            g.goto(u,wait_until='commit');g.wait_for_timeout(2500);print(t,'system',s,'->',g.evaluate(S),er[:2])
            if 'T20' in t:
                g.evaluate("document.querySelector('#theme').click()");g.wait_for_timeout(200);print('  clicked',g.evaluate(S));g.reload(wait_until='commit');g.wait_for_timeout(2000);print('  reloaded',g.evaluate(S));g.evaluate("document.querySelector('#theme').click()");g.wait_for_timeout(200);print('  clicked back',g.evaluate(S))
            c.close()
    b.close()
