import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../prototype/index.html').read()
i=s.index('/* ink: a small fluid simulation');j=s.index('size();requestAnimationFrame(frame);',i);ink=s[i:j]
def r(a,b,n=1):
    global ink
    assert ink.count(a)==n,(a[:60],ink.count(a));ink=ink.replace(a,b)
r("k*=smoothstep(mix(6.,10.,big),mix(120.,.2*V.x,big),e)*mix(.2,1.,smoothstep(30.,mix(150.,260.,big),s.y))*C;","k*=smoothstep(0.,.24*V.x,e)*C;")  # no menu to keep clear of
r("m=Math.min(H,800);","m=DYE;")
html='''<!DOCTYPE html><body style="margin:0"><canvas id="c" style="width:1500px;height:900px"></canvas><script>
let DYE=400;const root=document.documentElement,$=q=>document.querySelector(q),view=null,still={matches:false},dark=()=>true,isNight=dark;let calm=0,sweep=0;root.dataset.ac='oxblood';
'''+ink.replace("const target=()=>{","const target=()=>{return[60,300,LEFT,600];")+'''
let LEFT=330;
window.start=(t,left,dyeh)=>{LEFT=left;DYE=dyeh;bw=0;T=t;size();W=1500;H=900;how='light';pen=0;pv=[0,0];M.fill(0)};
window.warm_=n=>{for(let i=0;i<n;i++){step(1/30);if(i%40===39)level()}gl.finish()};
/* one stroke of the hand: points in page fractions, over sec seconds */
window.stroke=(pts,sec)=>{const N=Math.round(sec*60),at=u=>{const f=u*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),k=f-i,g=q=>pts[Math.max(0,Math.min(pts.length-1,q))],c=d=>{const a=g(i-1)[d],b=g(i)[d],e=g(i+1)[d],h=g(i+2)[d];return b+.5*k*(e-a+k*(2*a-5*b+4*e-h+k*(3*(b-e)+h-a)))};return[c(0)*.95,(1-c(1))*.84]};let p=at(0);
 for(let i=1;i<=N;i++){const e=i/N,q=at(e*e*(3-2*e)),vx=(q[0]-p[0])*A*60,vy=(q[1]-p[1])*60;p=q;pv[0]+=(vx-pv[0])*.4;pv[1]+=(vy-pv[1])*.4;M[0]=q[0];M[1]=q[1];M[2]=vx*.5;M[3]=vy*.5;pen+=(Math.min(Math.hypot(vx,vy)*3,1)-pen)*.21;step(1/60)}gl.finish()};
window.rest=sec=>{for(let i=0;i<sec*60;i++){pen*=.8;pv[0]*=.8;pv[1]*=.8;M[2]*=.8;M[3]*=.8;step(1/60)}gl.finish()};
window.shot=(d,w)=>{cv.width=w;cv.height=w*.6;run('show',null,cv.width,cv.height,null,dye.a,u=>{target().forEach((q,i)=>X[i]=q);gl.uniform4fv(u.X,X);gl.uniform2f(u.V,W,H);gl.uniform1f(u.N,d);gl.uniform1f(u.C,1);const c=d?.945:.035;gl.uniform3f(u.I,c,c,c*.985);const h=INK.oxblood[d];gl.uniform3fv(u.J,[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255))});
 const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const g=o.getContext('2d');g.fillStyle=d?'#090909':'#f6f6f4';g.fillRect(0,0,o.width,o.height);g.drawImage(cv,0,0);return o.toDataURL('image/png')};
</script>'''
open('ban.html','w').write(html)
