from playwright.sync_api import sync_playwright
J="()=>Object.fromEntries([['sbar',innerWidth-document.documentElement.clientWidth]].concat([['ink','#c'],['name','nav a'],['about','nav a:last-child'],['drop','#theme'],['main','main']].map(([n,q])=>{const r=[...document.querySelectorAll(q)].at(-1).getBoundingClientRect();return [n,[r.left,r.right].map(x=>+x.toFixed(1))]})))"
T="()=>[document.documentElement.classList.contains('dk'),JSON.stringify(localStorage)]"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-gpu'],ignore_default_args=['--hide-scrollbars'])
    for w in(1280,820,390):
        c=b.new_context(viewport={'width':w,'height':800});g=c.new_page();g.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null');er=[];g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
        g.goto('http://localhost:3000/');g.wait_for_timeout(900);print(w,'home ',g.evaluate(J));g.evaluate('q=>document.querySelector(q).click()','nav a[href="/talks"]');g.wait_for_url('**/talks');g.wait_for_timeout(700);print(w,'talks',g.evaluate(J),er)
        if w==1280:
            print('start',g.evaluate(T));g.evaluate('q=>document.querySelector(q).click()','#theme');print('click',g.evaluate(T));g.evaluate('q=>document.querySelector(q).click()','nav a[href="/about"]');g.wait_for_url('**/about');g.wait_for_timeout(500);print('next page',g.evaluate(T));g.reload();g.wait_for_timeout(800);print('reload',g.evaluate(T));g.evaluate("window.scrollTo(200,0)");print('scrollX',g.evaluate('scrollX'))
        c.close()
    b.close()
