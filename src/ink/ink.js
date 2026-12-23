/* Black ink in water behind every page: a small fluid simulation in WebGL. It pours along the top, sinks,
   moves gently with the pointer, and shows the accent colour where the pointer pulls it apart. */
export const isDark = () => document.documentElement.classList.contains("dk")

export function startInk(cv) {
  const root = document.documentElement,
    still = matchMedia("(prefers-reduced-motion: reduce)"),
    dark = isDark
  let sweep = 0,
    calm = 0
  /* ink: a small fluid simulation. Dye is heavier than the water, so it sinks, folds and thins out */
  const gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true })
  let ok = !!(gl && (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")))
  const VS = `#version 300 es
in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}`
  const HD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform float A,dt,T;uniform vec2 px;uniform sampler2D v,d;
float inside(vec2 p){vec2 q=step(vec2(0.),p)*step(p,vec2(1.));return q.x*q.y;}`
  const FS = {
    adv:
      HD +
      `void main(){vec2 p=u-dt*texture(v,u).xy*vec2(1./A,1.);o=vec4(texture(v,p).xy*inside(p)*exp(-dt*1.05),0.,1.);}`,
    /* dye: x black, y the accent folded inside it, z how far the ink has been pulled apart here */
    dye:
      HD +
      `uniform vec4 E[6];uniform vec3 Z,N;uniform vec2 wide;
vec2 cr(vec2 p){vec2 z=1./px,s=p*z,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,g=(c+w2/w)*px,h=(c-1.)*px,k=(c+2.)*px;
 return texture(d,vec2(g.x,h.y)).xy*w.x*w0.y+texture(d,vec2(h.x,g.y)).xy*w0.x*w.y+texture(d,g).xy*w.x*w.y+texture(d,vec2(k.x,g.y)).xy*w3.x*w.y+texture(d,vec2(g.x,k.y)).xy*w.x*w3.y;}
void main(){vec2 p=u-dt*texture(v,u).xy*vec2(1./A,1.);vec2 q=max(cr(p),0.)*inside(p);
 float sink=0.012+.3*smoothstep(.07,0.,u.y)+wide.x*.7*smoothstep(wide.y+.06,wide.y-.1,u.x);
 q*=exp(-dt*sink);for(int i=0;i<6;i++){float fi=float(i);vec2 r=(u-E[i].xy)*vec2(A,1.);float a=fi*1.9+T*.05,
  vein=.5+.5*sin(dot(r,vec2(cos(a),sin(a)))*Z.z+sin(r.y*31.+T*.6+fi)*1.3+T*.9);
  q+=vec2(1.-vein,vein)*dt*E[i].w*exp(-dot(r,r)/(E[i].z*E[i].z))*max(1.-(q.x+q.y)*0.5,0.);}
 vec2 e=vec2(1./(144.*A),1./144.);vec2 a=texture(v,u+vec2(e.x,0.)).xy-texture(v,u-vec2(e.x,0.)).xy,b=texture(v,u+vec2(0.,e.y)).xy-texture(v,u-vec2(0.,e.y)).xy;
 float pull=length(vec2(a.x-b.y,a.y+b.x))*72.;
 vec2 n=(u-N.xy)*vec2(A,1.);float open=texture(d,p).z*exp(-dt/Z.y);open+=(1.-open)*(1.-exp(-dt*Z.x*N.z*smoothstep(0.15,0.9,pull)*exp(-dot(n,n)/0.02250)));
 o=vec4(min(q,3.),open,1.);}`,
    force:
      HD +
      `uniform vec4 M;uniform vec2 G,wide,W;uniform vec3 Y;uniform float B;
float n(vec2 p){return sin(p.x*3.1+T*.23+sin(p.y*2.3-T*.17)*1.4)*cos(p.y*2.7-T*.19+sin(p.x*1.9+T*.13)*1.6);}
void main(){vec2 w=texture(v,u).xy,p=u*vec2(A,1.);vec2 qq=texture(d,u).xy;float q=qq.x+qq.y,e=.02;
 vec2 c=vec2(n(p+vec2(0.,e))-n(p-vec2(0.,e)),n(p-vec2(e,0.))-n(p+vec2(e,0.)))/(2.*e);
 vec2 c2=vec2(n(p*2.7+vec2(3.,e))-n(p*2.7+vec2(3.,-e)),n(p*2.7+vec2(3.-e,0.))-n(p*2.7+vec2(3.+e,0.)))/(2.*e);
 w+=dt*(c*.036+c2*.026+vec2(0.,-B*min(q,1.))+G);
 vec2 r=p-M.xy*vec2(A,1.);w+=dt*M.zw*exp(-dot(r,r)/W.x);w+=(Y.xy-w)*clamp(dt*Y.z,0.,1.)*exp(-dot(r,r)/W.y);
 w.x-=dt*.22*min(q,1.)*smoothstep(.84,1.,u.x)*smoothstep(.9,.75,u.y);
 float L=mix(-.1,wide.y+.02,wide.x);w.x=mix(max(w.x,0.),w.x,smoothstep(L-.02,L+.12,u.x));
 o=vec4(w,0.,1.);}`,
    div:
      HD +
      `uniform float O;void main(){float l=texture(v,u-vec2(px.x,0.)).x,r=texture(v,u+vec2(px.x,0.)).x,b=texture(v,u-vec2(0.,px.y)).y,t=texture(v,u+vec2(0.,px.y)).y;vec3 q=texture(d,u).xyz;o=vec4(.5*(r-l+t-b)-O*q.z*smoothstep(.45,.7,q.y/max(q.x+q.y,1e-3))*min(q.x+q.y,1.)*px.y,0.,0.,1.);}`,
    prs:
      HD +
      `void main(){float l=texture(v,u-vec2(px.x,0.)).x,r=texture(v,u+vec2(px.x,0.)).x,b=texture(v,u-vec2(0.,px.y)).x,t=texture(v,u+vec2(0.,px.y)).x;o=vec4((l+r+b+t-texture(d,u).x)*.25,0.,0.,1.);}`,
    grad:
      HD +
      `void main(){float l=texture(d,u-vec2(px.x,0.)).x,r=texture(d,u+vec2(px.x,0.)).x,b=texture(d,u-vec2(0.,px.y)).x,t=texture(d,u+vec2(0.,px.y)).x;o=vec4(texture(v,u).xy-.5*vec2(r-l,t-b),0.,1.);}`,
    show:
      HD +
      `uniform vec4 X;uniform vec2 V;uniform float N,C;uniform vec3 I,J;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 s=vec2(u.x,1.-u.y)*V;vec3 dd=texture(d,u*vec2(.95,.84)).xyz;float q=dd.x+dd.y;
 float k=1.-exp(-pow(q*2.9,1.3));k=mix(k,pow(k,.78),N);
 float big=step(900.,V.x),e=mix(X.y-s.y,s.x-X.z,big);
 k*=smoothstep(mix(6.,10.,big),mix(120.,.2*V.x,big),e)*mix(.2,1.,smoothstep(30.,mix(150.,260.,big),s.y))*C;
 k*=1.+(h(gl_FragCoord.xy)-.5)*.16*(1.-k*.7);
 k=clamp(k,0.,1.);float m=0.;if(dd.z>.01){float f=dd.y/max(q,1e-4),mean=0.;for(int i=0;i<10;i++){float an=float(i)*2.4,rd=i<5?0.0135:0.0300;vec2 z=textureLod(d,u*vec2(.95,.84)+rd*vec2(cos(an)*V.y/V.x,sin(an)),0.).xy;mean+=z.y/max(z.x+z.y,1e-3);}
 /* only a real strand in the folds can open; an even mix stays black */
 float ridge=(f-mean*.1)*2.6+(f-.5)*0.5,th=mix(.75,0.035,dd.z);m=smoothstep(th,th+.085,ridge)*smoothstep(0.,.15,dd.z);}k=mix(k,pow(k,.72),m*.8);o=vec4(mix(I,J,m),1.)*k;}`,
  }
  const P = {}
  let quad
  if (ok) {
    const sh = (t, x) => {
      const z = gl.createShader(t)
      gl.shaderSource(z, x)
      gl.compileShader(z)
      if (!gl.getShaderParameter(z, gl.COMPILE_STATUS)) {
        ok = false
        console.error(gl.getShaderInfoLog(z))
      }
      return z
    }
    for (const k in FS) {
      const p = gl.createProgram()
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS))
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS[k]))
      gl.bindAttribLocation(p, 0, "a")
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        ok = false
        console.error(k, gl.getProgramInfoLog(p))
        continue
      }
      const u = {}
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const q = gl.getActiveUniform(p, i).name
        u[q.replace("[0]", "")] = gl.getUniformLocation(p, q)
      }
      P[k] = { p, u }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  }
  const buf = (w, h) => {
    const mk = () => {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v)
      const f = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, f)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) ok = false
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      return { t, f }
    }
    return {
      w,
      h,
      a: mk(),
      b: mk(),
      swap() {
        ;[this.a, this.b] = [this.b, this.a]
      },
      free() {
        for (const x of [this.a, this.b]) {
          gl.deleteTexture(x.t)
          gl.deleteFramebuffer(x.f)
        }
      },
    }
  }
  let W = 0,
    H = 0,
    S = 1,
    A = 1,
    vel,
    dye,
    prs,
    dv,
    bw = 0,
    T = 0
  function run(k, to, w, h, tv, td, set) {
    const { p, u } = P[k]
    gl.useProgram(p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, to)
    gl.viewport(0, 0, w, h)
    if (tv) {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tv.t)
      gl.uniform1i(u.v, 0)
    }
    if (td) {
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, td.t)
      gl.uniform1i(u.d, 1)
    }
    if (u.A) gl.uniform1f(u.A, A)
    if (u.px) gl.uniform2f(u.px, 1 / w, 1 / h)
    if (set) set(u)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const X = [0, 0, 0, 0],
    M = [0, 0, 0, 0]
  let gust = 0,
    ca = calm,
    how = "light",
    hold = 0,
    pv = [0, 0],
    pen = 0,
    gain = 1
  const FOLLOW = { light: [3.5, 0.014], medium: [7, 0.02], strong: [13, 0.028] }
  function step(dt) {
    T += dt
    const sm = (k, to, tv, td, set) =>
      run(k, to, vel.w, vel.h, tv, td, (u) => {
        if (u.dt) gl.uniform1f(u.dt, dt)
        if (u.T) gl.uniform1f(u.T, T)
        set && set(u)
      })
    sm("adv", vel.b.f, vel.a)
    vel.swap()
    sm("force", vel.b.f, vel.a, dye.a, (u) => {
      gl.uniform4fv(u.M, M)
      gl.uniform1f(u.B, 0.085 * (1 - 0.65 * Math.min(Math.max(gain - 1, 0), 1)))
      const f = FOLLOW[how]
      gl.uniform2f(u.W, 0.012, f[1])
      gl.uniform3f(u.Y, pv[0], pv[1], Math.min(Math.hypot(...pv) * 40, 1) * f[0])
      gl.uniform2f(u.G, gust, gust * 0.35)
      gl.uniform2f(u.wide, W > 900 ? 1 : 0, (X[2] / W) * 0.95)
    })
    vel.swap()
    sm("div", dv.a.f, vel.a, dye.a, (u) => gl.uniform1f(u.O, 4))
    for (let i = 0; i < 22; i++) {
      sm("prs", prs.b.f, prs.a, dv.a)
      prs.swap()
    }
    sm("grad", vel.b.f, vel.a, prs.a)
    vel.swap()
    const big = W > 900,
      l = big ? Math.min(X[2] / W + 0.1, 0.78) * 0.95 : 0.1,
      r = 0.9,
      w = r - l,
      e = new Float32Array(24)
    for (let i = 0; i < 6; i++) {
      const side = i > 3,
        sw = Math.sin(T * (0.07 + i * 0.017) + i * 2.1),
        pulse = 0.5 + 0.5 * Math.sin(T * (0.19 + i * 0.043) + i * 2.4)
      e.set(
        side
          ? [
              0.985,
              (big ? 0.52 : 0.72) + (big ? 0.22 : 0.1) * sw + (i - 4) * 0.12,
              0.05,
              6.4 * gain * (0.45 + 0.55 * pulse),
            ]
          : [
              l + w * (0.12 + 0.25 * i + 0.1 * sw),
              0.945,
              (0.046 + 0.014 * (i % 3)) * (big ? 1.15 : 0.8),
              8 * gain * (0.5 + 0.5 * pulse),
            ],
        i * 4,
      )
    }
    run("dye", dye.b.f, dye.w, dye.h, vel.a, dye.a, (u) => {
      gl.uniform1f(u.dt, dt)
      gl.uniform4fv(u.E, e)
      gl.uniform2f(u.wide, big ? 1 : 0, (X[2] / W) * 0.95)
      gl.uniform3f(u.Z, root.dataset.ink === "black" ? 0 : 20, 1.8, 95)
      gl.uniform3f(u.N, M[0], M[1], pen)
    })
    dye.swap()
  }
  /* keep the amount of ink steady: look at a tiny copy of the page now and then, and pour a little more or less */
  let eye = null
  const EW = 24,
    EH = 16,
    px8 = new Uint8Array(EW * EH * 4)
  function level() {
    if (!eye) {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, EW, EH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      eye = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, eye)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    }
    run("show", eye, EW, EH, null, dye.a, (u) => {
      gl.uniform4fv(u.X, X)
      gl.uniform2f(u.V, W, H)
      gl.uniform1f(u.N, 0)
      gl.uniform1f(u.C, 1)
      gl.uniform3f(u.I, 0, 0, 0)
      gl.uniform3f(u.J, 0, 0, 0)
    })
    gl.readPixels(0, 0, EW, EH, gl.RGBA, gl.UNSIGNED_BYTE, px8)
    const big = W > 900,
      x0 = big ? Math.ceil((X[2] / W + 0.08) * EW) : 0,
      y0 = big ? 0 : Math.floor((1 - X[1] / H) * EH) + 1
    let c = 0,
      t = 0
    for (let y = y0; y < EH - 1; y++)
      for (let x = x0; x < EW; x++) {
        t++
        c += px8[(y * EW + x) * 4 + 3] > 60
      }
    if (t > 8) {
      cover = c / t
      gain = Math.min(Math.max(gain + (0.52 - cover) * 0.9, 0.45), 3)
    }
  }
  let cover = 0,
    seen = 0
  const target = () => {
    const view = document.querySelector("main > section")
    if (!view?.querySelector(".t")) return [...X]
    const b = view.querySelector(".t").getBoundingClientRect(),
      h = view.querySelector("h1")?.getBoundingClientRect(),
      e = (view.querySelector(".bf .pr,.hu .pr") || view.querySelector(".t")).getBoundingClientRect().right
    return [b.left, b.top, h && h.bottom > 0 && !view.matches(".bf,.hu") ? Math.max(e, h.right) : e, b.bottom]
  }
  function size() {
    if (!ok) return
    W = innerWidth
    H = cv.clientHeight || innerHeight
    S = Math.min(devicePixelRatio || 1, 1.5)
    cv.width = (W * S) | 0
    cv.height = (H * S) | 0
    dirty = true
    const k = Math.round(W / 40) * 100 + Math.round(H / 160)
    if (k === bw) return
    bw = k
    A = ((W / H) * 0.84) / 0.95
    for (const x of [vel, dye, prs, dv]) x && x.free()
    const n = 144,
      m = Math.min(H, 800)
    vel = buf(Math.round(n * A), n)
    prs = buf(vel.w, n)
    dv = buf(vel.w, n)
    dye = buf(Math.round(m * A), Math.round(m))
    target().forEach((q, i) => (X[i] = q))
    warm = 480
    gain = 1
    vis = 0
    dirty = true
  }
  let warm = 0,
    vis = 0,
    dirty = true,
    on = true,
    mx = 0,
    my = 0,
    fx = 0,
    fy = 0
  addEventListener("resize", size)
  addEventListener("scroll", () => (dirty = true), { passive: true })
  let lx = null,
    ly = 0,
    lt = 0,
    here = 0,
    had = 0,
    sx = null,
    sy = 0
  root.addEventListener("pointerleave", () => (here = 0))
  addEventListener("pointerup", (e) => {
    if (e.pointerType === "touch") here = 0
  })
  addEventListener("pointermove", (e) => {
    const n = performance.now(),
      d = Math.max((n - lt) / 1000, 0.008)
    if (lx !== null && d < 0.2) {
      const c = (v) => Math.max(-1.4, Math.min(1.4, v))
      fx += (c((e.clientX - lx) / H / d) - fx) * 0.3
      fy += (c(-(e.clientY - ly) / H / d) - fy) * 0.3
    }
    lx = e.clientX
    ly = e.clientY
    lt = n
    here = here || had ? 1 : 0
    had = 1
    mx = (e.clientX / W) * 0.95
    my = (1 - e.clientY / H) * 0.84
  })
  let last = 0,
    n = dark() ? 1 : 0,
    acc = 0
  const near = (a, b, k) => a + (b - a) * k
  function frame(now) {
    requestAnimationFrame(frame)
    if (!ok) return
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05)
    last = now
    const mv = !still.matches,
      nt = dark() ? 1 : 0
    if (warm > 0) {
      const t0 = performance.now()
      for (let i = 0; i < 12 && warm > 0 && performance.now() - t0 < 14; i++, warm--) {
        step(1 / 30)
        if (warm % 40 === 0) level()
      }
      dirty = true
      return
    }
    if (!mv && !dirty && n === nt && !sweep) return
    dirty = false
    n = mv ? near(n, nt, Math.min(dt * 6, 1)) : nt
    if (Math.abs(n - nt) < 0.004) n = nt
    vis = mv ? near(vis, on ? 1 : 0, Math.min(dt * 5, 1)) : on ? 1 : 0
    if (sweep) {
      gust = mv ? 0.5 : 0
      sweep = 0
    }
    gust *= Math.exp(-dt * 2.5)
    const k = mv ? Math.min(dt * 4, 1) : 1
    ca = near(ca, calm, k)
    const t = target()
    for (let i = 0; i < 4; i++) X[i] = i % 2 ? t[i] : near(X[i], t[i], k)
    fx *= Math.exp(-dt * 5)
    fy *= Math.exp(-dt * 5)
    /* the ink follows a softened copy of the pointer, so nothing jumps */
    if (sx === null || (hold < 0.02 && here)) {
      sx = mx
      sy = my
    }
    const f = 1 - Math.exp(-dt * 22),
      ox = sx,
      oy = sy
    sx += (mx - sx) * f
    sy += (my - sy) * f
    {
      const c =
        Math.min(1, 1.5 / Math.max(Math.hypot((sx - ox) * A, sy - oy) / Math.max(dt, 0.001), 1e-6)) /
        Math.max(dt, 0.001)
      pv[0] += ((sx - ox) * A * c - pv[0]) * Math.min(dt * 26, 1)
      pv[1] += ((sy - oy) * c - pv[1]) * Math.min(dt * 26, 1)
    }
    hold += ((here ? 1 : 0) - hold) * Math.min(dt * 2.5, 1)
    if (hold < 0.002 && !here) hold = 0
    {
      const v = Math.hypot((sx - ox) * A, sy - oy) / Math.max(dt, 0.001)
      pen += ((here ? Math.min(v * 3, 1) : 0) - pen) * Math.min(dt * 14, 1)
    }
    M[0] = sx
    M[1] = sy
    M[2] = fx * 1.5
    M[3] = fy * 1.5
    if (mv && vis > 0.01 && (W > 900 || X[1] > 0)) {
      acc = Math.min(acc + dt, 0.034)
      while (acc >= 1 / 60) {
        step((1 / 60) * (1 - ca * 0.45))
        acc -= 1 / 60
      }
    }
    if (mv && (seen += dt) > 1.2) {
      seen = 0
      if (W > 900 || X[1] > 90) level()
    }
    run("show", null, cv.width, cv.height, null, dye.a, (u) => {
      gl.uniform4fv(u.X, X)
      gl.uniform2f(u.V, W, H)
      gl.uniform1f(u.N, n)
      gl.uniform1f(u.C, vis * (1 - ca * 0.35))
      const c = 0.035 + (0.945 - 0.035) * n
      gl.uniform3f(u.I, c, c, c * 0.985)
      gl.uniform3fv(u.J, tint())
    })
  }
  const INK = {
    oxblood: ["701a2a", "8e2a3e"],
    emerald: ["0a6a4e", "1f9470"],
    plum: ["6a2c76", "96509f"],
    persimmon: ["cf4a10", "e0662a"],
    red: ["d3190f", "de3126"],
  }
  const tint = () => {
    const [a, b] = (INK[root.dataset.ac] || INK.oxblood).map((h) =>
      [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255),
    )
    return a.map((v, i) => v + (b[i] - v) * n)
  }
  size()
  requestAnimationFrame(frame)

  new MutationObserver(() => {
    dirty = true
  }).observe(root, { attributes: true, attributeFilter: ["class", "data-ac", "data-ink"] })
  /* a new page: a small gust, and calmer ink while someone reads */
  return {
    visit(c, first) {
      calm = c
      if (!first) sweep = 1
      dirty = true
    },
  }
}
