from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1000,'height':640},color_scheme='light');g=c.new_page();er=[];bad=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:m.type in('error','warning') and er.append(m.text[:200]));g.on('response',lambda r:r.status>=400 and bad.append(r.url))
    ext=set();g.on('request',lambda r:not r.url.startswith(('http://localhost:3000','data:','blob:')) and ext.add(r.url[:80]))
    # make the simulation cheap for this slow machine
    g.route('**/_next/static/**/*.js',lambda r:(lambda x:r.fulfill(response=x,body=x.text().replace('Math.min(H,800)','Math.min(H,200)')))(r.fetch()))
    g.goto('http://localhost:3000/');g.wait_for_timeout(9000);g.screenshot(path='/tmp/w0.png');g.evaluate("window.__same=1")
    def at(): return g.evaluate("[location.pathname,document.title,document.querySelector('main>section h1').textContent,window.__same===1,document.querySelectorAll('#c').length,scrollY,document.querySelector('nav [aria-current]')?.textContent||'',document.querySelector('#c').style.opacity]")
    print(at());g.click('nav >> text=Writing');g.wait_for_url('**/blog');g.wait_for_timeout(1200);print(at());g.screenshot(path='/tmp/w1.png')
    for t in('Stop the overhead','A Look Into Bloom'):
        g.click(f'.ls >> text={t}');g.wait_for_timeout(1500);print(at());g.evaluate("scrollTo(0,1500)");g.wait_for_timeout(500);print('   scrolled',at()[-1],'now:',g.evaluate("document.querySelector('.toc .now')?.textContent"));g.go_back();g.wait_for_timeout(1200)
    print('back',at());g.click('.ls >> text=Jobs and Timers');g.wait_for_timeout(1500);g.click('.nv .go');g.wait_for_timeout(1500);print('rec',g.inner_text('.nv .log')[:40].replace('\n','|'));g.click('.next a');g.wait_for_timeout(1500);print(at())
    g.click('nav >> text=About');g.wait_for_timeout(800);d=lambda:g.evaluate("[document.documentElement.className.includes('dk'),document.documentElement.dataset.mode||'system',localStorage.getItem('theme'),document.querySelector('#theme').title]")
    print(d());g.click('#theme');g.wait_for_timeout(400);print(d());g.reload();g.wait_for_timeout(1200);print('reload',d());g.screenshot(path='/tmp/w2.png');g.click('#theme');print(d())
    g.goto('http://localhost:3000/blog/two-years-ago-i-did-a-screencast');g.wait_for_timeout(1000);g.click('.vid');g.wait_for_timeout(400);print('video',g.get_attribute('iframe.vid','src'))
    print('errors',er,'\n4xx',bad,'\noutside',ext);b.close()
