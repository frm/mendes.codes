import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import json,html,shutil
shutil.copy('base.html','../prototype/index.html')
P=json.load(open('photos.json'))
f='../prototype/index.html';s=open(f).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a));s=s.replace(a,b)
# spreads: a photo set to "full" or "alone" gets its own; the rest fill a row until it is wide enough
rows=[];cur=[]
for p in P:
    r=p['w']/p['h']
    if p['l']:
        if cur:rows.append(('',cur));cur=[]
        rows.append((p['l'],[p]));continue
    cur.append(p)
    if sum(q['w']/q['h'] for q in cur)>=1.95:rows.append(('',cur));cur=[]
if cur:rows.append(('',cur))
g='';alone=0;i=0
for kind,ps in rows:
    tot=sum(q['w']/q['h'] for q in ps);cls='spr'+(' '+kind if kind else '')
    if kind=='alone':alone+=1;cls+=' r' if alone%2 else ''
    g+=f'<div class="{cls}">'
    for p in ps:
        r=p['w']/p['h'];share=(62 if r>1 else 40) if kind=='alone' else 91*r/tot
        src=lambda w:f"photos/{p['s']}-{w}.avif"
        big=min(1280,p['w']);t=html.escape(p['t'])
        g+=(f'<a class="ph" id="photography/{p["s"]}" href="#photography/{p["s"]}" style="--r:{r:.4f}" data-x="{p["x"]}"><img src="{src(800)}" srcset="{src(480)} 480w, {src(800)} 800w'
            +(f', {src(1280)} {big}w' if big>800 else '')+f'" sizes="(max-width:700px) 100vw, {share:.0f}vw" width="{p["w"]}" height="{p["h"]}" alt="{t}" '+('fetchpriority="high"' if i==0 else 'loading="lazy"')+' decoding="async"></a>');i+=1
    g+='</div>\n'
page=f'''<section id="v-photography" class="page pho" hidden><div class="t"><h1 tabindex="-1">Photography</h1>
<p class="in">I dabble in street photography. These are the ones I’d print.</p></div>
<div class="gal">
{g}</div></section>
'''
sub('<section id="v-about" class="page" hidden>',page+'<section id="v-about" class="page" hidden>')
sub('<a href="#talks">Talks</a><a href="#about">About</a></div></nav>','<a href="#talks">Talks</a><a href="#photography">Photos</a><a href="#about">About</a></div></nav>')
sub('I dabble in street photography, play guitar and lose at chess.','I dabble in <a href="#photography">street photography</a>, play guitar and lose at chess.')
css='''/* photography: spreads like a photobook, nothing cropped */
.gal{width:min(100%,max(156svh,640px));margin-top:clamp(44px,9vh,96px);display:grid;gap:clamp(24px,7vw,112px)}
.spr{display:flex;align-items:flex-start;gap:12px}
.ph{flex:var(--r) 1 0;position:relative;display:block;aspect-ratio:var(--r);background:color-mix(in srgb,var(--ink) 5%,transparent);cursor:zoom-in}
.ph img,.ph canvas{position:absolute;inset:0;display:block;width:100%;height:100%}.ph canvas{transition:opacity .3s}.ph.wait img{opacity:0}.ph.away{visibility:hidden}
.alone .ph{flex:none;width:min(62%,82svh*var(--r))}.alone.r{justify-content:flex-end}
#pv{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:none;color:var(--ink);overflow:hidden;touch-action:pinch-zoom;overscroll-behavior:contain}#pv::backdrop{background:none}
#pv .bk{position:absolute;inset:0;background:var(--bg)}#pv img{position:absolute;display:block;background-size:100% 100%;cursor:zoom-out;user-select:none;-webkit-user-drag:none}
#pv .ba{position:absolute;inset:auto 0 0;min-height:76px;padding:0 max(4.5vw,20px);display:flex;align-items:center;justify-content:space-between;gap:20px;font-size:15px;line-height:21px}
#pv .ba b{display:block;font-weight:var(--w)}#pv .ba span{color:var(--soft)}#pv .ba div{display:flex;gap:clamp(14px,2.2vw,30px)}
#pv button{font:inherit;font-weight:var(--w);color:inherit;background:none;border:0;padding:10px 0;cursor:pointer}#pv button:hover{color:var(--ah)}#pv button:disabled{color:var(--soft);opacity:.45;cursor:default}
#v-photography:not([hidden]) ~ *{}body:has(#v-photography:not([hidden])) #bg{display:none}
@media(max-width:700px){.gal{width:auto;gap:10px;margin-inline:calc(-1*max(4.5vw,20px))}.spr{flex-direction:column;gap:10px}.spr .ph,.alone .ph,.full .ph{flex:none;width:100%}#pv .ba{font-size:14px;line-height:20px;min-height:84px;padding-bottom:env(safe-area-inset-bottom)}}
@media(max-width:480px){nav{flex-wrap:wrap;font-size:14px}nav div{gap:10px}}
'''.replace('#v-photography:not([hidden]) ~ *{}','')
sub('/* preview panel only: leave the corner free */',css+'/* preview panel only: leave the corner free */')
# the ink belongs to the top of this page, and rests once it has faded out
sub("const p=view.classList.contains('post'),y=scrollY,","const p=view.classList.contains('post'),y=scrollY,ph=view.id==='v-photography',")
sub("1-y/420,1-end/420):1;","1-y/420,1-end/420):ph?Math.max(0,1-y/320):1;")
sub("function frame(now){requestAnimationFrame(frame);if(!ok)return;","function frame(now){requestAnimationFrame(frame);if(!ok||cv.style.opacity==='0'||document.querySelector('#pv[open]'))return;")
sub('<button type="button" id="theme">','''<dialog id="pv" aria-label="Photo" tabindex="-1"><div class="bk"></div><img alt=""><div class="ba"><p><b></b><span></span></p><div><button type="button" class="pr">Previous</button><button type="button" class="nx">Next</button><button type="button" class="cl">Close</button></div></div></dialog>
<button type="button" id="theme">'''.replace('class="pr"','class="pv-p"'))
js=r'''
/* ---- photography */
{
const root=document.documentElement,sec=document.querySelector('.pho'),all=[...sec.querySelectorAll('.ph')],still=matchMedia('(prefers-reduced-motion: reduce)');
const slug=a=>a.hash.split('/')[1],night=()=>root.classList.contains('dk');

/* each photo soaks in like a print in the tray: blacks first on light paper, highlights first in the dark, colour last.
   One WebGL canvas draws them all and copies the result over the photo, only while it is appearing. */
const G=document.createElement('canvas');G.width=G.height=1000;
const gl=still.matches?null:G.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});let U,live=[],raf=0;
if(gl){const sh=(t,c)=>{const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);return s},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`));
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D f;uniform float t,dk,r,sd;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 c=texture(f,u).rgb;float L=dot(c,vec3(.3,.59,.11)),k=mix(L,1.-L,dk);vec2 p=u*vec2(r,1.)*3.+sd;
 vec2 w=vec2(n(p*1.3),n(p*1.3+9.));float b=n(p+w*1.6)*.6+n(p*2.7+w)*.28+n(p*7.)*.12;
 float g=t*2.35-k*.95-b*.85,a=smoothstep(0.,.3,g);o=vec4(mix(vec3(L),c,smoothstep(.12,.55,g))*a,a);}`));
 gl.linkProgram(p);gl.useProgram(p);U=Object.fromEntries(['t','dk','r','sd'].map(k=>[k,gl.getUniformLocation(p,k)]))}
function soak(){raf=0;const now=performance.now();gl.clearColor(0,0,0,0);
 live=live.filter(d=>{const t=(now-d.t0)/1500;if(t<0)return true;const e=Math.min(1,t);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,d.tx);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(U.t,1-(1-e)**1.6);gl.uniform1f(U.dk,d.dk);gl.uniform1f(U.r,d.w/d.h);gl.uniform1f(U.sd,d.sd);gl.drawArrays(gl.TRIANGLES,0,3);
  d.x.clearRect(0,0,d.w,d.h);d.x.drawImage(G,0,G.height-d.h,d.w,d.h,0,0,d.w,d.h);
  if(e<1)return true;gl.deleteTexture(d.tx);d.a.classList.remove('wait');d.c.style.opacity=0;setTimeout(()=>d.c.remove(),320);return false});
 if(live.length)raf=requestAnimationFrame(soak)}
async function appear(a,wait){const im=a.firstElementChild;im.loading='eager';try{await im.decode()}catch{}
 try{const k=Math.min(1,1000/Math.max(im.clientWidth,im.clientHeight)/devicePixelRatio)*devicePixelRatio,w=Math.round(im.clientWidth*k),h=Math.round(im.clientHeight*k);if(!w||!h)throw 0;
  const c=document.createElement('canvas');c.width=w;c.height=h;const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  a.append(c);live.push({a,c,x:c.getContext('2d'),tx,w,h,dk:night()?1:0,sd:Math.random()*50,t0:performance.now()+wait});raf||=requestAnimationFrame(soak)
 }catch{a.classList.remove('wait')}}
if(gl){for(const a of all)a.classList.add('wait');
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);appear(e.target,[...e.target.parentNode.children].indexOf(e.target)*140)}},{rootMargin:'0px 0px -8% 0px',threshold:.12});
 for(const a of all)io.observe(a)}

/* the viewer: the photo grows out of its place on the page, and goes back to it */
const pv=document.getElementById('pv'),im=pv.querySelector('img'),bk=pv.querySelector('.bk'),ba=pv.querySelector('.ba'),$=q=>pv.querySelector(q),ease='cubic-bezier(.2,.75,.2,1)';
let at=-1,came=false,busy=false;
const fit=a=>{const r=+a.style.getPropertyValue('--r'),m=innerWidth>700?Math.max(innerWidth*.045,20):0,W=innerWidth-2*m,H=innerHeight-ba.offsetHeight-(innerWidth>700?28:20),w=Math.min(W,H*r);return{w,h:w/r,x:(innerWidth-w)/2,y:(innerWidth>700?28:20)+(H-w/r)/2}};
const place=()=>{const f=fit(all[at]);Object.assign(im.style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'});im.sizes=Math.round(f.w)+'px';return f};
function fill(i){at=i;const a=all[i],t=a.firstElementChild;im.style.backgroundImage=`url("${t.complete&&t.currentSrc||t.srcset.split(' ')[0]}")`;place();im.srcset=t.srcset;im.src=t.src;im.alt=t.alt;$('b').textContent=t.alt;$('span').textContent=a.dataset.x;$('.pv-p').disabled=!i;$('.nx').disabled=i===all.length-1;
 for(const n of[i+1,i-1])if(all[n]){const p=new Image;p.sizes=im.sizes;p.srcset=all[n].firstElementChild.srcset}}
const from=a=>{const r=a.getBoundingClientRect(),f=fit(a);return`translate(${r.left-f.x}px,${r.top-f.y}px) scale(${r.width/f.w})`};
const ms=n=>still.matches?0:n;
function open(i){pv.showModal();pv.focus({preventScroll:true});fill(i);const a=all[i];a.classList.add('away');im.style.transformOrigin='0 0';
 im.animate([{transform:from(a)},{transform:'none'}],{duration:ms(460),easing:ease});bk.animate([{opacity:0},{opacity:1}],{duration:ms(300)});ba.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],{duration:ms(460)})}
async function shut(){if(busy)return;busy=true;const a=all[at],r=a.getBoundingClientRect();if(r.bottom<60||r.top>innerHeight-60)a.scrollIntoView({block:'center',behavior:'instant'});
 for(const x of all)x.classList.toggle('away',x===a);const o={easing:ease,fill:'forwards'};bk.animate([{opacity:0}],{...o,duration:ms(340)});ba.animate([{opacity:0}],{...o,duration:ms(140)});
 await im.animate([{transform:im.style.transform||'none'},{transform:from(a)}],{...o,duration:ms(360)}).finished;a.classList.remove('away');a.classList.remove('wait');pv.close();for(const e of[im,bk,ba])for(const n of e.getAnimations())n.cancel();im.style.transform='';a.focus({preventScroll:true});at=-1;busy=false;history.scrollRestoration='auto'}
function step(d){const n=at+d;if(!all[n]||busy)return;all[at].classList.remove('away');fill(n);all[n].classList.add('away');im.style.transform='';im.animate([{opacity:0,transform:`translateX(${d*18}px)`},{opacity:1,transform:'none'}],{duration:ms(260),easing:'ease-out'});history.replaceState(null,'','#photography/'+slug(all[n]))}
const leave=()=>{if(came){came=false;history.scrollRestoration='manual';history.back();setTimeout(()=>{if(pv.open&&!busy){history.replaceState(null,'','#photography');shut()}},200)}else{history.replaceState(null,'','#photography');shut()}};
const sync=first=>{const[id,s]=location.hash.slice(1).split('/'),i=id==='photography'?all.findIndex(a=>slug(a)===s):-1;if(i>=0){if(!pv.open){came=first!==true;open(i)}}else if(pv.open){if(id==='photography')shut();else{pv.close();for(const a of all)a.classList.remove('away')}}};
addEventListener('hashchange',sync);setTimeout(()=>sync(true),60);
pv.addEventListener('cancel',e=>{e.preventDefault();leave()});$('.cl').onclick=leave;$('.pv-p').onclick=()=>step(-1);$('.nx').onclick=()=>step(1);bk.onclick=leave;
pv.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();step(d)}});addEventListener('resize',()=>{if(pv.open)place()});
/* fingers: sideways for the next one, down to put it back */
let p0=null;const mv=e=>e.touches.length===1&&(visualViewport?.scale||1)<1.05;
pv.addEventListener('touchstart',e=>{p0=mv(e)&&e.target===im?[e.touches[0].clientX,e.touches[0].clientY,0,0]:null},{passive:true});
pv.addEventListener('touchmove',e=>{if(!p0||!mv(e))return p0=null;p0[2]=e.touches[0].clientX-p0[0];p0[3]=e.touches[0].clientY-p0[1];const s=Math.abs(p0[2])>Math.abs(p0[3]);im.style.transform=s?`translateX(${p0[2]}px)`:`translateY(${Math.max(0,p0[3])}px)`},{passive:true});
pv.addEventListener('touchend',()=>{if(!p0)return;const[,,x,y]=p0;p0=null;if(Math.abs(x)>Math.abs(y)){if(Math.abs(x)>50&&all[at-Math.sign(x)])return step(-Math.sign(x))}else if(y>80)return leave();if(x||y){im.animate([{transform:im.style.transform},{transform:'none'}],{duration:ms(220),easing:ease});im.style.transform='';}else if(!y)return});
im.addEventListener('click',leave);
}
</script></body></html>'''
i=s.rindex('</script></body></html>');s=s[:i]+js.lstrip('\n');open(f,'w').write(s)
print(len(rows),[ (k,len(p)) for k,p in rows])
