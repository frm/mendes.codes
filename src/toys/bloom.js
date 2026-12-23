/* A real bloom filter: 32 bits, MurmurHash3 with three saved seeds, drawn as a ring of wells that fill with ink */
import { mono, watchTheme } from "./kit"

export function mount(sec, signal) {
  const MONO = mono()

  const N = 32,
    SEEDS = [12167346, 9790885, 14943251],
    $ = (q) => sec.querySelector(q)
  const murmur = (s, h) => {
    const d = new TextEncoder().encode(s),
      n = d.length,
      m = Math.imul,
      mix = (k) => {
        k = m(k, 0xcc9e2d51)
        k = (k << 15) | (k >>> 17)
        return m(k, 0x1b873593)
      }
    let i = 0,
      k = 0
    for (; i + 4 <= n; i += 4) {
      h ^= mix(d[i] | (d[i + 1] << 8) | (d[i + 2] << 16) | (d[i + 3] << 24))
      h = (h << 13) | (h >>> 19)
      h = (m(h, 5) + 0xe6546b64) | 0
    }
    for (let j = n - 1; j >= i; j--) k = (k << 8) | d[j]
    if (n & 3) h ^= mix(k)
    h ^= n
    h ^= h >>> 16
    h = m(h, 0x85ebca6b)
    h ^= h >>> 13
    h = m(h, 0xc2b2ae35)
    return (h ^ (h >>> 16)) >>> 0
  }
  const slots = (w) => [...new Set(SEEDS.map((s) => murmur(w, s) % N))]
  const cv = $("canvas"),
    g = cv.getContext("2d"),
    mid = $(".mid"),
    vb = $(".vb"),
    wd = $(".wd"),
    vd = $(".vd"),
    cp = $(".cp"),
    form = $("form"),
    inp = $("input"),
    ct = $(".ct"),
    steps = [...sec.querySelectorAll(".stp")]
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  let S = 0,
    col = {},
    raf = 0,
    last = 0
  const bit = Array.from({ length: N }, (_, i) => ({
    f: 0,
    to: 0,
    h: 0,
    hto: 0,
    at: 0,
    seed: i * 7.13,
  })) /* f: how full, h: how lit */
  let run = null /* the word being hashed: {mode,idx,t0} */
  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]),
    is = (a) => (a.length > 1 ? "are" : "is"),
    num = (a) => [...a].sort((x, y) => x - y)
  const colours = () => {
    const c = getComputedStyle(document.documentElement),
      v = (n) => c.getPropertyValue(n).trim()
    col = { ink: v("--ink"), ac: v("--ac"), soft: v("--soft") }
    wake()
  }
  watchTheme(colours, signal)
  const size = () => {
    const w = cv.clientWidth,
      d = Math.min(devicePixelRatio || 1, 2.5)
    if (!w) return
    S = w
    if (cv.width !== Math.round(w * d)) {
      cv.width = cv.height = Math.round(w * d)
    }
    g.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0)
    wake()
  }
  new ResizeObserver(size).observe(cv)
  const wake = () => {
    if (!raf && S && !signal.aborted) {
      last = performance.now()
      raf = requestAnimationFrame(draw)
    }
  }

  /* ---- drawing */
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
    cl = (t) => Math.max(0, Math.min(1, t)),
    GAP = 150,
    FLY = 760
  const place = (i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2,
      R = S * 0.405
    return [S / 2 + Math.cos(a) * R, S / 2 + Math.sin(a) * R, a]
  }
  const path = (i, k) => {
    const [x, y, a] = place(i),
      c = S / 2,
      e = 1 / Math.hypot(Math.cos(a) / 0.24, Math.sin(a) / (step === 6 ? 0.17 : 0.13)),
      x0 = c + Math.cos(a) * e * S,
      y0 = c + Math.sin(a) * e * S,
      b = (k % 2 ? -1 : 1) * 0.16,
      mx = (x0 + x) / 2 - (y - y0) * b,
      my = (y0 + y) / 2 + (x - x0) * b
    return (t) => {
      const u = 1 - t
      return [u * u * x0 + 2 * u * t * mx + t * t * x, u * u * y0 + 2 * u * t * my + t * t * y]
    }
  }
  /* a well of ink: slightly uneven while it spreads, round once it settles */
  const pool = (x, y, r, f, sd) => {
    g.beginPath()
    const w = 0.16 * (1 - f) + 0.012
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI * 2,
        q = r * (1 + w * (Math.sin(a * 3 + sd) * 0.6 + Math.sin(a * 5 - sd * 2) * 0.4))
      g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q)
    }
    g.fill()
  }
  /* a drop in flight: a stretched tail that catches up with its head */
  const drop = (p, t, w) => {
    const h = ease(t),
      q = ease(cl(t * 1.05 - 0.16)),
      n = 22
    if (h - q < 0.002) return
    const L = [],
      Rr = []
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        z = q + (h - q) * u,
        [x, y] = p(z),
        [x2, y2] = p(Math.min(1, z + 0.01)),
        [x1, y1] = p(Math.max(0, z - 0.01)),
        d = Math.hypot(x2 - x1, y2 - y1) || 1,
        r = w * (0.1 + 0.9 * u ** 2.2) * (1 - 0.45 * t * 0),
        nx = (-(y2 - y1) / d) * r,
        ny = ((x2 - x1) / d) * r
      L.push([x + nx, y + ny])
      Rr.push([x - nx, y - ny])
    }
    g.beginPath()
    L.forEach((c, i) => g[i ? "lineTo" : "moveTo"](...c))
    Rr.reverse().forEach((c) => g.lineTo(...c))
    g.fill()
    const [x, y] = p(h)
    g.beginPath()
    g.arc(x, y, w, 0, 7)
    g.fill()
  }
  function draw(now) {
    raf = 0
    if (signal.aborted) return
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    let busy = false
    g.clearRect(0, 0, S, S)
    const b = ((S * 0.405 * Math.PI * 2) / N) * 0.33
    if (run) {
      const t = now - run.t0,
        q = run.quick ? 0.35 : 1
      run.idx.forEach((i, k) => {
        const u = cl((t / q - k * GAP) / FLY),
          p = path(i, k)
        if (u < 1) busy = true
        if (run.mode === "add") {
          if (u > 0 && u < 1) {
            g.fillStyle = col.ink
            drop(p, u, b * 0.62)
          }
          if (u > 0.94 && !bit[i].to) {
            bit[i].to = 1
          }
          bit[i].hto = u > 0.94 ? 0.001 : 0
          if (u > 0.94) bit[i].lab = 1
        } else {
          const e = ease(u)
          if (e > 0) {
            g.strokeStyle = col.ac
            g.lineWidth = 1.25
            g.beginPath()
            for (let z = 0; z <= 24; z++) {
              const [x, y] = p(((e * z) / 24) * (1 - ((b * 1.25) / (S * 0.2)) * 0.8))
              g[z ? "lineTo" : "moveTo"](x, y)
            }
            g.stroke()
          }
          if (u > 0.9) bit[i].hto = 1
        }
      })
      if (!busy && !run.done) {
        run.done = 1
        run.then?.()
      }
    }
    for (let i = 0; i < N; i++) {
      const o = bit[i],
        mv = (v, to, r) => (calm.matches ? to : v + (to - v) * (1 - Math.exp(-dt * r)))
      o.f = mv(o.f, o.to, o.to ? 7 : 9)
      o.h = mv(o.h, o.hto >= 1 ? 1 : 0, 10)
      if (Math.abs(o.f - o.to) > 0.002 || Math.abs(o.h - (o.hto >= 1 ? 1 : 0)) > 0.004) busy = true
      else {
        o.f = o.to
        o.h = o.hto >= 1 ? 1 : 0
      }
      const [x, y, a] = place(i)
      g.globalAlpha = 0.34
      g.strokeStyle = col.ink
      g.lineWidth = 1
      g.beginPath()
      g.arc(x, y, b, 0, 7)
      g.stroke()
      g.globalAlpha = 1
      if (o.f > 0.004) {
        g.fillStyle = col.ink
        pool(x, y, b * Math.sqrt(o.f) * 1.02, o.f, o.seed)
        if (o.h > 0.01) {
          g.globalAlpha = o.h
          g.fillStyle = col.ac
          pool(x, y, b * 1.02, 1, o.seed)
          g.globalAlpha = 1
        }
      }
      if (o.h > 0.01) {
        g.globalAlpha = o.h
        g.strokeStyle = col.ac
        g.lineWidth = 1.5
        g.beginPath()
        g.arc(x, y, b * (o.to ? 1.42 : 1), 0, 7)
        g.stroke()
        g.globalAlpha = 1
      }
      o.la = mv(o.la || 0, o.h > 0.1 || o.lab ? 1 : 0, 8)
      if (Math.abs(o.la - (o.hto >= 1 || o.lab ? 1 : 0)) > 0.01) busy = true
      if (o.la > 0.02) {
        const d = S * 0.405 + b * 1.42 + Math.max(11, S * 0.026)
        g.globalAlpha = o.la
        g.fillStyle = o.hto >= 1 ? col.ac : col.soft
        g.font = `500 ${S > 400 ? 13 : 11}px ${MONO}`
        g.textAlign = "center"
        g.textBaseline = "middle"
        g.fillText(i, S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d)
        g.globalAlpha = 1
      }
    }
    if (busy) raf = requestAnimationFrame(draw)
  }

  /* ---- the filter itself */
  const setBits = (a) =>
    bit.forEach((o, i) => {
      o.to = a.includes(i) ? 1 : 0
      o.hto = 0
      o.lab = 0
    })
  const go = (mode, w, o = {}) => {
    bit.forEach((x) => {
      x.hto = 0
      x.lab = 0
    })
    run = { mode, idx: slots(w), t0: calm.matches ? -1e6 : performance.now(), then: o.then, quick: o.quick }
    wake()
    return run.idx
  }
  const say = (b, w, v, c) => {
    vb.textContent = b
    wd.textContent = w
    vd.textContent = v
    cp.textContent = c
  }
  const SUB = slots("subvisual"),
    RUB = slots("rubyconfpt"),
    MIR = slots("mirrorconf")
  const report = (w, have) => {
    const I = num(slots(w)),
      y = I.filter((i) => have.includes(i)),
      n = I.filter((i) => !have.includes(i))
    return [
      n.length ? "Definitely not" : "Probably",
      n.length
        ? y.length
          ? `${list(y)} ${is(y)} filled, but ${list(n)} ${is(n)} empty.`
          : `${list(n)} ${is(n)} empty.`
        : I.length > 2
          ? `${list(I)} are all filled.`
          : I.length > 1
            ? `${list(I)} are both filled.`
            : `${I[0]} is filled.`,
    ]
  }
  const added = (w, have) => {
    const I = num(slots(w)),
      n = I.filter((i) => !have.includes(i)),
      y = I.filter((i) => have.includes(i))
    return (
      (n.length ? `Fills ${list(n)}.` : "Nothing new to fill.") +
      (y.length ? ` ${list(y)} ${y.length > 1 ? "were" : "was"} already filled.` : "")
    )
  }
  const both = [...new Set([...SUB, ...RUB])]
  let step = -1,
    mine = null /* mine: the reader's own filter, kept when they scroll away and back */
  const script = [
    () => {
      setBits([])
      run = null
      say("", "", "", "32 empty slots.")
    },
    () => {
      setBits([])
      say("add", "subvisual", "", added("subvisual", []))
      go("add", "subvisual")
    },
    () => {
      setBits(SUB)
      const [v, c] = report("rubyconfpt", SUB)
      say("test", "rubyconfpt", "", "")
      go("test", "rubyconfpt", {
        then: () => {
          vd.textContent = v
          cp.textContent = c
        },
      })
    },
    () => {
      setBits(SUB)
      say("add", "rubyconfpt", "", added("rubyconfpt", SUB))
      go("add", "rubyconfpt")
    },
    () => {
      setBits(both)
      const [v, c] = report("mirrorconf", both)
      say("test", "mirrorconf", "", "")
      go("test", "mirrorconf", {
        then: () => {
          vd.textContent = v
          cp.textContent = c
        },
      })
    },
    () => {
      setBits(both)
      const a = num(MIR.filter((i) => SUB.includes(i))),
        b = num(MIR.filter((i) => !SUB.includes(i)))
      say(
        "test",
        "mirrorconf",
        "Probably",
        `Nobody added it. ${list(a)} came from subvisual and ${list(b)} from rubyconfpt.`,
      )
      go("test", "mirrorconf", { quick: 1 })
    },
    () => {
      mine ??= { bits: [...both], words: new Set(["subvisual", "rubyconfpt"]) }
      run = null
      setBits(mine.bits)
      say("", "", "", stats())
    },
  ]
  const stats = () => {
    const n = mine.bits.length,
      p = (n / N) ** 3 * 100
    return `${mine.words.size} word${mine.words.size === 1 ? "" : "s"} in, ${n} of ${N} slots filled. A word you never added has ${p ? (p < 1 ? "less than a 1" : "a " + Math.round(p)) : "no"}${p ? "%" : ""} chance of fooling it.`
  }
  const enter = (k) => {
    if (k === step) return
    step = k
    stop()
    steps.forEach((e, i) => e.classList.toggle("on", i === k))
    const p = k === 6
    form.hidden = ct.hidden = !p
    wd.hidden = p
    script[k]()
    wake()
  }
  const track = () => {
    if (signal.aborted) return
    const phone = innerWidth < 900,
      y = innerHeight * (phone ? 0.78 : 0.52)
    let k = 0
    steps.forEach((e, i) => {
      if (e.getBoundingClientRect().top < y) k = i
    })
    enter(k)
  }
  window.addEventListener("scroll", track, { passive: true, signal })
  window.addEventListener("resize", track, { signal })

  /* ---- your turn */
  const clean = () => inp.value.trim().toLowerCase()
  const add = (w, q) => {
    const c = added(w, mine.bits)
    mine.words.add(w)
    go("add", w, { quick: q })
    mine.bits = [...new Set([...mine.bits, ...slots(w)])]
    return c
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    stop()
    const w = clean()
    if (!w) return inp.focus()
    settle()
    vd.textContent = ""
    const c = add(w)
    cp.textContent = c + " " + stats()
    inp.select()
  }
  const settle = () => {
    bit.forEach((o, i) => (o.to = mine.bits.includes(i) ? 1 : 0))
    run = null
  }
  const test = (w, q) => {
    settle()
    const [v, c] = report(w, mine.bits),
      lie = v === "Probably" && !mine.words.has(w)
    vd.textContent = cp.textContent = ""
    go("test", w, {
      quick: q,
      then: () => {
        vd.textContent = lie ? "Fooled!" : v
        cp.textContent = lie
          ? `It says “probably”, but you never added ${w}. ${c}`
          : v === "Probably"
            ? `${c} And you did add it.`
            : c
      },
    })
    return lie
  }
  const WORDS =
    "coffee ocean guitar chess tram lemon castle window bridge saudade pixel gossip banana cobalt marble pepper violin turtle rocket candle forest pencil orange whisky garden mirror sardine lantern planet button copper kettle magnet walnut ribbon saddle anchor basket canyon dragon ember falcon ginger harbor island jungle kitten ladder meadow needle oyster parrot quartz raisin salmon tunnel umbrella velvet wizard yogurt zipper acorn biscuit cactus domino engine feather goblin hammer iceberg jacket koala lobster muffin noodle onion pirate quiver rabbit sailor teapot unicorn vulcan waffle xylophone yellow zebra almond bamboo cinema dagger eclipse fossil galaxy helmet insect jigsaw karate legend mango nectar origami puzzle quokka robot sunset tomato uranus volcano wombat yonder zenith apricot butter carbon doodle elbow funnel glacier hazard ivory jester kayak lizard mosaic nugget olive piano quilt radar spiral thunder urchin vinyl whistle azulejo bacalhau francesinha elixir erlang phoenix plumtree gnutella minho neovim ruby kernel packet socket cipher vector lambda monad actor mutex daemon".split(
      " ",
    )
  let timer = 0
  function stop() {
    clearTimeout(timer)
    timer = 0
  }
  const act = {
    test() {
      stop()
      const w = clean()
      if (!w) return inp.focus()
      test(w)
      if (document.activeElement === inp) inp.select()
    },
    pour() {
      stop()
      settle()
      vd.textContent = ""
      let n = 0
      const free = WORDS.filter((w) => !mine.words.has(w)).sort(() => Math.random() - 0.5)
      const one = () => {
        const w = free[n++]
        if (!w) return
        settle()
        inp.value = w
        add(w, 1)
        cp.textContent = stats()
        timer = n < 5 ? setTimeout(one, 430) : 0
      }
      one()
    },
    wipe() {
      stop()
      mine = { bits: [], words: new Set() }
      inp.value = ""
      settle()
      setBits([])
      vd.textContent = ""
      cp.textContent = stats()
      wake()
    },
    guess() {
      stop()
      const free = WORDS.filter((w) => !mine.words.has(w)).sort(() => Math.random() - 0.5)
      let n = 0
      const one = () => {
        const w = free[n++]
        if (!w) {
          vd.textContent = ""
          cp.textContent = `${free.length} words and not one fooled it. Fill it up a bit more.`
          bit.forEach((o) => (o.hto = 0))
          run = null
          wake()
          return
        }
        inp.value = w
        if (slots(w).every((i) => mine.bits.includes(i))) {
          test(w, 1)
          const f = run.then
          run.then = () => {
            f()
            cp.textContent = `Fooled on guess ${n}: ${w} was never added. ${report(w, mine.bits)[1]}`
          }
          return
        }
        vd.textContent = "Definitely not"
        cp.textContent = `Guess ${n}…`
        run = null
        const I = slots(w)
        bit.forEach((o, i) => {
          o.to = mine.bits.includes(i) ? 1 : 0
          o.hto = I.includes(i) ? 1 : 0
        })
        wake()
        timer = setTimeout(one, Math.max(45, 240 - n * 9))
      }
      one()
    },
  }
  for (const b of sec.querySelectorAll("[data-do]")) b.onclick = () => act[b.dataset.do]()
  colours()
  setTimeout(() => {
    size()
    track()
  })
  document.fonts?.ready.then(wake)
}
