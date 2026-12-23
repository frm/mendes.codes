/* The treasure hunt: seven small puzzles rebuilt from the original data. The story opens up as they are solved. */
import { mono, watchTheme } from "./kit"

export function mount(sec, signal) {
  const MONO = mono()

  const $ = (q, r = sec) => r.querySelector(q),
    $$ = (q, r = sec) => [...r.querySelectorAll(q)],
    E = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    }
  const ORDER = ["cipher", "hash", "rle", "grail", "syn", "bacon", "pdu"]
  /* nothing is remembered: every visit is a fresh hunt */
  const st = { ok: {}, gave: {}, ms: 0, read: false }
  try {
    localStorage.removeItem("shrubbery-hunt")
  } catch {}
  const P = {},
    box = (k) => $(`.pz[data-p=${k}]`),
    say = (k, t) => {
      $(".sy", box(k)).textContent = t
    }
  const btn = (t, f, c) => {
    const b = E("button", c, t)
    b.type = "button"
    b.onclick = f
    return b
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)")

  /* ---- progress */
  const open = (k) => st.ok[k] || st.gave[k]
  function sync(fresh) {
    for (const r of $$(".rv")) {
      const show = st.read || !!open(r.dataset.after)
      if (show && r.hidden && fresh) r.classList.add("new")
      r.hidden = !show
    }
    for (const a of $$(".toc a")) {
      const k = a.dataset.after,
        on = !k || st.read || open(k)
      on ? (a.href = a.dataset.to) : a.removeAttribute("href")
    }
    for (const k of ORDER) {
      const b = box(k),
        d = open(k)
      b.classList.toggle("over", !!d)
      $(".ft", b).hidden = !!d
    }
    const n = Object.keys(st.gave).length,
      all = ORDER.every(open)
    $(".clk").hidden = st.read
    $(".tally").hidden = !all
    $(".tally .you").textContent = span(st.ms)
    $(".tally .gv").textContent = n
      ? `You gave up on ${n === 1 ? "one of them" : n + " of them"}. No shame, I had help too.`
      : "And you didn’t give up on a single one."
    for (const b of $$(".mode button")) b.textContent = st.read ? "I want to play instead" : "Just let me read"
    $(".rl .mode").hidden = !st.read
    clock()
    dispatchEvent(new Event("scroll"))
  }
  const win = (k) => {
    const i = ORDER.indexOf(k)
    if (open(k) || (i && !st.read && !open(ORDER[i - 1]))) return
    st.ok[k] = 1
    sync(1)
  }
  const giveUp = (k) => {
    if (open(k)) return
    st.gave[k] = 1
    P[k].solve()
    sync(1)
  }
  /* ---- the clock: starts with the first move, stops while you're away */
  const two = (n) => String(n).padStart(2, "0"),
    span = (ms) => {
      const s = Math.round(ms / 1000),
        h = (s / 3600) | 0,
        m = ((s / 60) | 0) % 60
      return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`
    }
  let going = false
  const clock = () => {
    const s = (st.ms / 1000) | 0
    $(".clk b").textContent = `${two((s / 3600) | 0)}:${two(((s / 60) | 0) % 60)}:${two(s % 60)}`
  }
  sec.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".pz")) going = true
  })
  sec.addEventListener("keydown", (e) => {
    if (e.target.closest(".pz")) going = true
  })
  const timer = setInterval(() => {
    if (going && !document.hidden && !signal.aborted && !ORDER.every(open)) {
      st.ms += 1000
      clock()
    }
  }, 1000)
  signal.addEventListener("abort", () => clearInterval(timer))
  for (const k of ORDER) {
    const f = $(".ft", box(k))
    let h = 0
    const H = JSON.parse(box(k).dataset.hints)
    const hb = btn("Hint", () => {
      say(k, H[h])
      h = (h + 1) % H.length
      hb.textContent = h ? "Another hint" : "Hint"
    })
    f.append(
      hb,
      btn("Give up on this one", () => giveUp(k)),
    )
  }
  for (const b of $$(".mode button"))
    b.onclick = () => {
      st.read = !st.read
      sync(1)
      if (!st.read) {
        const k = ORDER.find((k) => !open(k))
        if (k) box(k).scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" })
      }
    }
  $(".again").onclick = () => {
    scrollTo(0, 0)
    location.reload()
  }

  /* ---- 1. the cipher. A stand-in alphabet, drawn for this page */
  {
    const G = {
      A: "M3 4h14M10 4v8a4.500 4.500 0 1 0 4.500 4.500",
      B: "M4 4v16h12M10 11a3 3 0 1 1 .1 0",
      C: "M16 4 4 12l12 8M4 4v16",
      D: "M4 20V9a6 6 0 0 1 12 0M10 14v6",
      E: "M4 12a6 6 0 0 1 12 0M4 19h12",
      F: "M10 3v18M4 8l6 5 6-5",
      G: "M4 4h12v8H4zM10 12v8",
      H: "M4 5l12 14M4 19h6",
      I: "M10 4a3.500 3.500 0 1 1-.1 0M10 11v9",
      J: "M4 4v8h12V4M10 12v8M6 20h8",
      K: "M3 12h14M6 5v14M14 5v14",
      L: "M16 4a8 8 0 1 0 0 16",
      M: "M3 20 10 5l7 15zM10 15v.1",
      N: "M4 4c0 10 12 6 12 16",
      O: "M10 5l7 7-7 7-7-7z",
      P: "M4 4h12L4 20h12M10 12v.1",
      Q: "M3 12a7 7 0 1 0 14 0a7 7 0 1 0-14 0M10 12v.1",
      R: "M4 20V4l12 8-6 4",
      S: "M16 4H8a4 4 0 0 0 0 8h8v8H5",
      T: "M10 21V9M4 9a6 5 0 0 1 12 0",
      U: "M4 6h12M4 12h8M4 18h12",
      V: "M4 4l6 8 6-8M4 12l6 8 6-8",
      W: "M4 4v16M10 8v12M16 4v16",
      X: "M4 12h12M10 5v.1M10 19v.1",
      Y: "M16 20C6 20 4 14 4 4M10 10h6V4",
      Z: "M4 4h12v16M4 10v10",
    }
    const svg = (l) => `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="${G[l]}"/></svg>`,
      MSG = "TO DIAL ANOTHER PLANET, USE THE QM PREFIX. OVER",
      need = [...new Set(MSG.replace(/[^A-Z]/g, ""))]
    const B = box("cipher"),
      m = $(".msg", B),
      ch = $(".chart", B),
      known = {}
    let sel = null,
      tiles = []
    for (const w of MSG.split(" ")) {
      const g = E("span", "w")
      for (const c of w) {
        if (/[A-Z]/.test(c)) {
          const b = E("button", "gl")
          b.type = "button"
          b.dataset.l = c
          b.innerHTML = svg(c) + "<u></u><s></s>"
          b.onclick = () => pick(c)
          b.setAttribute("aria-label", "unknown symbol " + (need.indexOf(c) + 1))
          g.append(b)
          tiles.push(b)
        } else g.append(E("span", "pt", c))
      }
      m.append(g)
    }
    const pick = (c) => {
      if (open("cipher")) return
      sel = c
      tiles.forEach((t) => t.classList.toggle("sel", t.dataset.l === c))
      say(
        "cipher",
        known[c]
          ? "You have that one."
          : ch.hidden
            ? "Type the letter you think it is."
            : "Now find it in the chart, or type the letter.",
      )
    }
    const guess = (l) => {
      if (!sel || open("cipher")) return
      if (l !== sel) {
        say("cipher", `Not ${l}.`)
        return
      }
      known[l] = 1
      paint()
      const n = Object.keys(known).length
      if (n >= 6) finish()
      else {
        say("cipher", `${l}. ${6 - n} more and the rest falls into place.`)
        sel = null
        tiles.forEach((t) => t.classList.remove("sel"))
      }
    }
    const paint = () =>
      tiles.forEach((t) => {
        const l = t.dataset.l
        if (known[l]) {
          $("u", t).textContent = l
          t.classList.add("ok")
          t.setAttribute("aria-label", l)
        }
      })
    const finish = (now) => {
      const rest = need.filter((l) => !known[l])
      tiles.forEach((t) => t.classList.remove("sel"))
      sel = null
      rest.forEach((l, i) =>
        setTimeout(
          () => {
            known[l] = 1
            paint()
          },
          now ? 0 : i * 90,
        ),
      )
      say("cipher", "")
      if (!now) setTimeout(() => win("cipher"), rest.length * 90 + 300)
    }
    for (const l of Object.keys(G)) {
      const b = btn("", () => (sel ? guess(l) : say("cipher", "Pick a symbol in the message first.")), "gl")
      b.innerHTML = svg(l) + `<u>${l}</u>`
      b.setAttribute("aria-label", l)
      ch.append(b)
    }
    window.addEventListener(
      "keydown",
      (e) => {
        if (!sel || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input")) return
        const l = e.key.toUpperCase()
        if (/^[A-Z]$/.test(l)) {
          e.preventDefault()
          guess(l)
        }
      },
      { signal },
    )
    $(".tools", B).append(
      btn("Reverse image search", () => say("cipher", "No results. Great start.")),
      btn("Frequency analysis", () => {
        const n = {}
        tiles.forEach((t) => (n[t.dataset.l] = (n[t.dataset.l] || 0) + 1))
        tiles.forEach((t) => ($("s", t).textContent = n[t.dataset.l]))
        say("cipher", "Every symbol counted. Now you can ignore that and google something.")
      }),
      btn("Google “weird alien fonts”", () => {
        ch.hidden = false
        say("cipher", "Found a chart. Click on a symbol above and type the letter you think it is.")
      }),
    )
    P.cipher = {
      solve() {
        finish(1)
      },
    }
  }

  /* ---- 1b. the hash */
  {
    const B = box("hash"),
      i = $("input", B),
      n = $(".n", B),
      RAW = "QmfXPu3fBiPt6x6F8bsoXyuur1KPbJRqxqC72whtJRuxG",
      YES = "QmQmfXPu3fBiPt6x6F8bsoXyuur1KPbJRqxqC72whtJRux"
    i.value = RAW
    const cnt = () => (n.textContent = `${i.value.trim().length} of 46 characters`)
    i.oninput = cnt
    cnt()
    $("form", B).onsubmit = (e) => {
      e.preventDefault()
      const v = i.value.trim()
      if (v === YES) {
        i.blur()
        say("hash", "")
        win("hash")
      } else
        say(
          "hash",
          v === RAW
            ? "Nothing there. It’s one character short."
            : v === "Qm" + RAW
              ? "Nothing there. Now it’s one too long."
              : v === RAW.slice(0, -1)
                ? "Nothing there. Even shorter."
                : v.length !== 46
                  ? `Nothing there. ${v.length} characters.`
                  : "Right length, but nothing there.",
        )
    }
    P.hash = {
      solve() {
        i.value = YES
        cnt()
      },
    }
  }

  /* ---- 2. the numbers */
  {
    const B = box("rle"),
      RLE = $(".raw", B)
        .textContent.trim()
        .split("\n")
        .map((l) => l.trim()),
      out = $(".out", B),
      qr = $("canvas", B),
      two = $(".two", B),
      tk = RLE.flatMap((l) => l.split(/[ #]/)).map(Number)
    let tries = new Set(),
      anim = 0
    const rows = RLE.map((l) => l.replace(/1$/, "").replace(/(\d+)(\D)/g, (_, a, c) => c.repeat(a)))
    const show = (t) => {
      clearInterval(anim)
      qr.hidden = two.hidden = true
      out.hidden = false
      out.classList.toggle("tx", !!t)
      out.textContent = t
    }
    const W = 66
    const T = {
      Morse: () => [tk.map((n) => (n % 4 ? (n % 3 ? "." : "-") : "/")).join(""), "E, T, and a lot of nothing."],
      "Hebrew numerals": () => [
        tk
          .map((n) =>
            n >= 60
              ? "סו"
              : n >= 20
                ? "כ"
                : n === 16
                  ? "טז"
                  : n >= 10
                    ? "י" + (" אבגדהוזחט"[n - 10] || "")
                    : " אבגדהוזחט"[n],
          )
          .join(" "),
        "Beautiful. Means nothing.",
      ],
      "HTML entities": () => [
        RLE.map((l) => l.replace(/ /g, " &").replace(/#/g, "&#") + ";").join("\n"),
        "Your browser has no idea either.",
      ],
      ASCII: () => [
        tk
          .map((n) =>
            n < 32
              ? [
                  "␀",
                  "␁",
                  "␂",
                  "␃",
                  "␄",
                  "␅",
                  "␆",
                  "␇",
                  "␈",
                  "␉",
                  "␊",
                  "␋",
                  "␌",
                  "␍",
                  "␎",
                  "␏",
                  "␐",
                  "␑",
                  "␒",
                  "␓",
                  "␔",
                ][n] || "·"
              : String.fromCharCode(n),
          )
          .join(" "),
        "Start of text, end of transmission, enquiry. Same, honestly.",
      ],
      "Chess moves": () => [
        tk
          .slice(0, 60)
          .map((n, i) => (i % 2 ? "" : i / 2 + 1 + ". ") + "♞" + "abcdefgh"[n % 8] + ((n % 8) + 1))
          .join(" "),
        "That was a real suggestion.",
      ],
      "Run-length encoding": () => {
        const L = ["", ...rows]
        let k = 0
        show("")
        say("rle", "")
        const step = () => {
          out.textContent = rows.slice(0, ++k).join("\n")
          if (k >= rows.length) {
            clearInterval(anim)
            say("rle", "That’s not text at all. But a phone won’t read # signs.")
            if (!$(".swap", B)) $(".tools", B).append(btn("Swap every # for a solid block", code, "swap"))
          }
        }
        if (calm.matches) {
          k = rows.length - 1
          step()
        } else anim = setInterval(step, 34)
        return null
      },
    }
    const pressed = (b) => $$(".tools button", B).forEach((x) => x.setAttribute("aria-pressed", x === b))
    for (const k in T) {
      const b = btn(k, () => {
        pressed(b)
        const r = T[k]()
        if (r) {
          show(r[0])
          tries.add(k)
          say("rle", r[1])
        }
      })
      $(".tools", B).append(b)
    }
    function code() {
      clearInterval(anim)
      const n = 33,
        q = 10,
        g = qr.getContext("2d")
      qr.width = qr.height = n * q
      g.fillStyle = "#fff"
      g.fillRect(0, 0, n * q, n * q)
      g.fillStyle = "#0b0b0b"
      rows.forEach((r, y) => {
        for (let x = 0; x < n; x++) if (r[x * 2] === "#") g.fillRect(x * q, y * q, q, q)
      })
      out.hidden = true
      qr.hidden = two.hidden = false
      say("rle", "It’s a real one. Point your phone at it.")
    }
    const a = $(".scan", B),
      f1 = $(".f1", B),
      f2 = $(".f2", B),
      got = () => {
        f1.hidden = true
        f2.hidden = false
        say("rle", "“Looks like a hash, but it’s so tiny… 96f493f1”")
      }
    a.onclick = got
    f1.onsubmit = (e) => {
      e.preventDefault()
      ;/96f493f1/i.test($("input", f1).value) ? got() : say("rle", "Not what mine says.")
    }
    f2.onsubmit = (e) => {
      e.preventDefault()
      const v = $("input", f2)
        .value.toLowerCase()
        .replace(/[^a-z.]/g, "")
      if (/^(www\.)?tinyurl(\.com)?$/.test(v)) {
        $("input", f2).blur()
        say("rle", "")
        win("rle")
      } else
        say(
          "rle",
          /bit/.test(v) ? "Close. It’s a hash, but it’s tiny." : "It’s a hash, but it’s tiny. What do you do with it?",
        )
    }
    P.rle = {
      solve() {
        code()
        f1.hidden = true
        f2.hidden = false
        $("input", f2).value = "tinyurl"
        say("rle", "")
      },
    }
  }

  /* ---- 3. the scream */
  {
    const B = box("grail"),
      LET = "aaaaaaaaaarrrrrrrrrrggggggghhhhh",
      SG = "--+---++++--++-+-++-++++-++-++--",
      cv = $("canvas", B),
      g = cv.getContext("2d"),
      r = $("input", B),
      o = $(".dec", B),
      lab = $(".n", B)
    let plus = 1,
      n = 1
    const F = {
      a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####", ".....", "....."],
      r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#....", ".....", "....."],
      g: [".....", ".....", ".####", "#...#", "#...#", "#...#", ".####", "....#", ".###."],
      h: ["#....", "#....", "#.##.", "##..#", "#...#", "#...#", "#...#", ".....", "....."],
    }
    const draw = () => {
      const w = cv.clientWidth
      if (!w) return
      const d = Math.min(devicePixelRatio || 1, 2.5),
        per = w > 620 ? 32 : n > 2 && n < 17 ? Math.max(8, Math.floor(12 / n) * n) : 11,
        rowsN = Math.ceil(32 / per),
        cs = getComputedStyle(document.documentElement),
        ink = cs.getPropertyValue("--ink"),
        ac = cs.getPropertyValue("--ac")
      const gapN = n > 1 && n < 32 ? 1 : 0,
        cols = per,
        gaps = gapN ? Math.ceil(cols / n) - 1 : 0,
        L = w / (cols + gaps * 0.7),
        c = L / 6.4,
        h = c * 9 + 16
      cv.style.height = h * rowsN + "px"
      cv.width = w * d
      cv.height = h * rowsN * d
      g.setTransform(d, 0, 0, d, 0, 0)
      g.lineCap = "round"
      g.lineWidth = Math.max(1, c * 0.2)
      for (let i = 0; i < 32; i++) {
        const y = Math.floor(i / per) * h,
          k = i % per,
          x = k * L + (gapN ? Math.floor(k / n) * L * 0.7 : 0),
          p = SG[i] === "+"
        g.strokeStyle = (p ? plus : !plus) && n > 1 ? ac : ink
        F[LET[i]].forEach((s, a) =>
          [...s].forEach((q, b) => {
            if (q !== "#") return
            const X = x + b * c * 1.12 + c * 0.6,
              Y = y + a * c + c * 0.6,
              z = c * 0.34
            g.beginPath()
            g.moveTo(X - z, Y)
            g.lineTo(X + z, Y)
            if (p) {
              g.moveTo(X, Y - z)
              g.lineTo(X, Y + z)
            }
            g.stroke()
          }),
        )
      }
    }
    const val = () => {
      const b = [...SG].map((c) => ((c === "+") === !!plus ? 1 : 0)).join(""),
        v = []
      for (let i = 0; i < 32; i += n) v.push(parseInt(b.slice(i, i + n), 2))
      return v
    }
    const upd = () => {
      n = +r.value
      lab.textContent = n === 1 ? "one letter at a time" : `${n} letters at a time`
      o.textContent = val().join("  ")
      draw()
    }
    r.oninput = () => {
      upd()
      say("grail", "")
    }
    const a = btn("+ is 1", () => set(1)),
      b = btn("+ is 0", () => set(0))
    const set = (v) => {
      plus = v
      say("grail", "")
      a.setAttribute("aria-pressed", !!v)
      b.setAttribute("aria-pressed", !v)
      upd()
    }
    $(".tools", B).append(
      a,
      b,
      btn("Morse?", () => say("grail", "Tried it. Nothing.")),
      btn("Tap code?", () => say("grail", "Tried that too. Also nothing.")),
    )
    $(".go", B).onclick = () => {
      const v = val()
      if (n === 8 && plus) {
        say("grail", "")
        win("grail")
      } else
        say(
          "grail",
          v.length !== 4
            ? `${v.length === 1 ? "One number" : v.length + " numbers"}. An address has four.`
            : plus
              ? "Hmm."
              : `${v.join(".")} doesn’t answer. The other way round?`,
        )
    }
    new ResizeObserver(draw).observe(cv)
    watchTheme(draw, signal)
    set(1)
    P.grail = {
      solve() {
        r.value = 8
        set(1)
      },
    }
  }

  /* ---- 4. the image. Its transparency really is a sound file, byte by byte */
  let hush = () => {}
  {
    const B = box("syn"),
      cv = $("canvas", B),
      g = cv.getContext("2d"),
      bar = $(".scan-l", B),
      tx = $(".tr", B),
      MSG = "TO AVOID CREW SUSPICION REQUEST INFO WITH SMALL BACON. ONE BACON ONLY.",
      SR = 8000,
      DOT = 360
    const M = {
      A: ".-",
      B: "-...",
      C: "-.-.",
      D: "-..",
      E: ".",
      F: "..-.",
      G: "--.",
      H: "....",
      I: "..",
      J: ".---",
      K: "-.-",
      L: ".-..",
      M: "--",
      N: "-.",
      O: "---",
      P: ".--.",
      Q: "--.-",
      R: ".-.",
      S: "...",
      T: "-",
      U: "..-",
      V: "...-",
      W: ".--",
      X: "-..-",
      Y: "-.--",
      Z: "--..",
      ".": ".-.-.-",
    }
    let N = 0,
      A,
      R,
      ev = [],
      on = { R: 1, G: 1, B: 1, A: 1 },
      ac = null,
      src = null,
      raf = 0
    const make = () => {
      if (N) return
      const s = []
      let t = (SR * 0.25) | 0
      for (const c of MSG) {
        if (c === " ") {
          ev.push([t, " "])
          t += DOT * 4
          continue
        }
        for (const e of M[c]) {
          const l = e === "-" ? 3 : 1
          s.push([t, l * DOT])
          t += (l + 1) * DOT
        }
        ev.push([t, c])
        t += DOT * 2
      }
      t += (SR * 0.3) | 0
      N = Math.ceil(Math.sqrt(t))
      const n = N * N
      A = new Uint8Array(n).fill(128)
      for (const [b, l] of s)
        for (let i = 0; i < l; i++) {
          const f = Math.min(1, i / 40, (l - i) / 40)
          A[b + i] = 128 + Math.round(Math.sin((i * 2 * Math.PI * 620) / SR) * 104 * f)
        }
      R = [0, 1, 2].map(() => new Uint8Array(n))
      const P = new Float32Array(4096).map(() => Math.random()),
        ns = (x, y) => {
          const i = Math.floor(x),
            j = Math.floor(y),
            u = x - i,
            v = y - j,
            a = u * u * (3 - 2 * u),
            b = v * v * (3 - 2 * v),
            q = (p, r) => P[(p & 63) + (r & 63) * 64]
          return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
        }
      const pal = [
        [24, 38, 74],
        [38, 96, 138],
        [116, 178, 190],
        [226, 214, 196],
        [176, 92, 98],
        [70, 48, 104],
      ]
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const u = x / N,
            v = y / N,
            w = ns(u * 3, v * 5) * 1.6,
            z =
              ns(u * 2.2 + w, v * 13 + w * 2.4) * 0.62 + ns(u * 9 + w * 3, v * 46) * 0.26 + ns(u * 40, v * 120) * 0.12,
            f = Math.max(0, Math.min(4.999, z * 7 - 0.8)),
            k = f | 0,
            e = f - k,
            i = y * N + x
          for (let c = 0; c < 3; c++) R[c][i] = pal[k][c] * (1 - e) + pal[k + 1][c] * e
        }
      cv.width = cv.height = N
    }
    const paint = () => {
      make()
      const im = g.createImageData(N, N),
        D = im.data,
        ch = ["R", "G", "B"].filter((c) => on[c]),
        bg = document.documentElement.classList.contains("dk") ? 20 : 240
      for (let i = 0, n = N * N; i < n; i++) {
        let r, q, b
        if (!ch.length) {
          r = q = b = on.A ? A[i] : bg
        } else {
          if (ch.length === 1) r = q = b = R["RGB".indexOf(ch[0])][i]
          else {
            r = on.R ? R[0][i] : 0
            q = on.G ? R[1][i] : 0
            b = on.B ? R[2][i] : 0
          }
          if (on.A) {
            const a = A[i] / 255
            r = r * a + bg * (1 - a)
            q = q * a + bg * (1 - a)
            b = b * a + bg * (1 - a)
          }
        }
        D[i * 4] = r
        D[i * 4 + 1] = q
        D[i * 4 + 2] = b
        D[i * 4 + 3] = 255
      }
      g.putImageData(im, 0, 0)
    }
    const names = { R: "Red", G: "Green", B: "Blue", A: "Alpha" },
      bs = {}
    for (const k in names) {
      bs[k] = btn(names[k], () => {
        on[k] = on[k] ? 0 : 1
        bs[k].setAttribute("aria-pressed", !!on[k])
        stop()
        paint()
        const l = Object.keys(on).filter((c) => on[c])
        say(
          "syn",
          l.length === 1 && l[0] === "A"
            ? "Lines. It looks like noise, but it isn’t."
            : l.length
              ? ""
              : "Well, now there’s nothing.",
        )
      })
      bs[k].setAttribute("aria-pressed", true)
      $(".tools", B).append(bs[k])
    }
    const lb = $(".lis", B)
    function stop() {
      cancelAnimationFrame(raf)
      try {
        src?.stop()
      } catch {}
      src = null
      bar.hidden = true
      lb.textContent = "Listen to it"
    }
    hush = stop
    const play = () => {
      if (src || !bar.hidden) {
        stop()
        return
      }
      const l = Object.keys(on).filter((c) => on[c])
      if (l.length !== 1) {
        say(
          "syn",
          l.length ? "That’s several things at once. Leave only one channel on." : "There’s nothing to listen to.",
        )
        return
      }
      make()
      const d = l[0] === "A" ? A : R["RGB".indexOf(l[0])],
        T = (N * N) / SR
      try {
        ac ??= new (window.AudioContext || window.webkitAudioContext)()
        ac.resume()
        const b = ac.createBuffer(1, N * N, SR),
          q = b.getChannelData(0)
        let hp = 0,
          pr = 0
        for (let i = 0; i < q.length; i++) {
          const v = (d[i] - 128) / 128
          hp = v - pr + 0.98 * hp
          pr = v
          q[i] = hp
        }
        src = ac.createBufferSource()
        src.buffer = b
        const v = ac.createGain()
        v.gain.value = l[0] === "A" ? 0.16 : 0.3
        src.connect(v).connect(ac.destination)
        src.start()
      } catch {
        src = null
      }
      bar.hidden = false
      lb.textContent = "Stop"
      const t0 = performance.now(),
        a = l[0] === "A"
      if (a) {
        tx.hidden = false
        tx.textContent = ""
      }
      say("syn", a ? "That’s not noise. That’s Morse." : "Just a hum. Nothing in there.")
      const f = () => {
        const s = (performance.now() - t0) / 1000
        if (s > T || (!a && s > 5) || signal.aborted) {
          stop()
          return
        }
        bar.style.top = (s / T) * 100 + "%"
        if (a) {
          tx.textContent = ev
            .filter((e) => e[0] <= s * SR)
            .map((e) => e[1])
            .join("")
          if (s > 3) win("syn")
        }
        raf = requestAnimationFrame(f)
      }
      f()
    }
    lb.onclick = play
    new IntersectionObserver((e) => {
      if (e[0].isIntersecting) paint()
    }).observe(cv)
    watchTheme(() => N && paint(), signal)
    signal.addEventListener("abort", () => stop())
    P.syn = {
      solve() {
        Object.assign(on, { R: 0, G: 0, B: 0, A: 1 })
        for (const k in bs) bs[k].setAttribute("aria-pressed", !!on[k])
        paint()
        tx.hidden = false
        tx.textContent = MSG
        say("syn", "")
      },
      text: () => {
        tx.hidden = false
        tx.textContent = MSG
      },
    }
  }

  /* ---- 5. bacon */
  {
    const B = box("bacon"),
      log = $(".log", B),
      f = $("form", B),
      i = $("input", B),
      ch = $(".tools", B),
      IP = "35.205.111.108"
    let os = "mac",
      seen = new Set()
    const put = (t, c) => {
      const l = E("div", c, t)
      log.append(l)
      log.scrollTop = 1e6
    }
    const chips = () => {
      ch.textContent = ""
      const add = (t, c) => ch.append(btn(t, () => run(c || t)))
      if (open("bacon")) return
      add(`nmap ${IP}`)
      add(`curl ${IP}/bacon`)
      add(`curl -H "Footloose: Kevin Bacon" ${IP}`)
      if (seen.size > 1) add(`ping -c 1 ${IP}`)
      if (seen.has("ping")) add("bacon in hex?", "echo -n bacon | xxd -p")
      if (seen.has("hex")) add(`ping -c 1 -p 6261636f6e ${IP}`)
      if (seen.has("mac"))
        add(os === "mac" ? "Try it on Linux" : "Back to the Mac", os === "mac" ? "ssh linux" : "exit")
    }
    const run = (c) => {
      c = c.trim()
      if (!c) return
      put("$ " + c, "cmd")
      const p = c.match(/-p\s*["']?([^\s"']+)/),
        a = c.split(/\s+/)[0]
      if (a === "nmap") {
        put("PORT      STATE   SERVICE\n22/tcp    open    ssh\n80/tcp    open    http\n3389/tcp  closed  ms-wbt-server")
        seen.add("nmap")
      } else if (a === "curl") {
        put(/-H|-I/.test(c) ? "HTTP/1.1 200 OK\nServer: nginx\n# nothing in the headers" : "404 Not Found\nnginx")
        seen.add(/-H/.test(c) ? "head" : "curl")
      } else if (a === "ping") {
        const x = p && p[1].replace(/^0x/, "").toLowerCase()
        if (p && !/^[0-9a-f]+$/.test(x)) {
          put("ping: the payload has to be in hex")
          seen.add("ping")
        } else if (os === "linux" && x === "6261636f6e") {
          put(`PATTERN: 0x6261636f6e\n1 packets transmitted, 1 received, 0% packet loss`)
          put("I.have.leaked.a.data.breach.in.the.usual.place:.DYS4VbmB", "hit")
          chips()
          win("bacon")
          chips()
          return
        } else {
          put(
            `${p ? "PATTERN: 0x" + x + "\n" : ""}PING ${IP}: 56 data bytes\n1 packets transmitted, 0 packets received, 100.0% packet loss`,
          )
          seen.add("ping")
          if (x === "6261636f6e") {
            seen.add("mac")
            put("$ flip\n(ノಠ益ಠ)ノ彡┻━┻", "cmd")
          } else if (x === "4241434f4e") put("# small bacon")
        }
      } else if (/xxd|hex/.test(c)) {
        put("6261636f6e")
        seen.add("hex")
      } else if (/linux/i.test(c)) {
        os = "linux"
        put("pfac@linux:~")
      } else if (a === "exit") {
        os = "mac"
        put("mendes@mac:~")
      } else put(`${a}: command not found`)
      chips()
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      run(i.value)
      i.value = ""
    }
    chips()
    P.bacon = {
      solve() {
        log.textContent = ""
        os = "linux"
        put("pfac@linux:~")
        put(`$ ping -c 1 -p 6261636f6e ${IP}`, "cmd")
        put("PATTERN: 0x6261636f6e\n1 packets transmitted, 1 received, 0% packet loss")
        put("I.have.leaked.a.data.breach.in.the.usual.place:.DYS4VbmB", "hit")
        ch.textContent = ""
      },
    }
  }

  /* ---- 6. the last message: phones pack seven bits per letter */
  {
    const B = box("pdu"),
      HEX = "437498CD2EBBCF6510F9ED2E8740C332BB2C9687E96590380F0ABBE7F7B23CED3E83EE693A1A4447A7E7A0F9DB7DD629",
      by = HEX.match(/../g).map((h) => parseInt(h, 16)),
      bits = by.flatMap((b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (b >> k) & 1)).slice(0, 54 * 7),
      cv = $("canvas", B),
      g = cv.getContext("2d"),
      r = $("input", B),
      lab = $(".n", B),
      o = $(".dec", B)
    let n = 8,
      to = 0
    const word = () => {
      let s = ""
      for (let i = 0; i + n <= bits.length; i += n) {
        let v = 0
        for (let k = 0; k < n; k++) v |= bits[i + k] << k
        s +=
          n === 7
            ? String.fromCharCode(v)
            : n < 7
              ? String.fromCharCode(48 + (v % 75))
              : String.fromCharCode((v % 94) + (v % 3 ? 33 : 161))
      }
      return s
    }
    const draw = () => {
      const w = cv.clientWidth
      if (!w) return
      const d = Math.min(devicePixelRatio || 1, 2.5),
        s = word(),
        L = s.length,
        per = w > 620 ? Math.max(L, 40) : 27,
        rowsN = Math.ceil(L / per),
        c = Math.min(w / per, 17),
        H = c * n + 26,
        cs = getComputedStyle(document.documentElement),
        ink = cs.getPropertyValue("--ink"),
        ac = cs.getPropertyValue("--ac")
      cv.style.height = H * rowsN + "px"
      cv.width = w * d
      cv.height = H * rowsN * d
      g.setTransform(d, 0, 0, d, 0, 0)
      g.font = `500 ${Math.min(14, c * 1.05)}px ${MONO}`
      g.textAlign = "center"
      g.textBaseline = "middle"
      for (let q = 0; q < L; q++) {
        const x = (q % per) * c,
          y = Math.floor(q / per) * H
        for (let k = 0; k < n; k++) {
          const b = bits[q * n + k]
          g.globalAlpha = b ? 1 : 0.13
          g.fillStyle = n === 7 && b ? ac : ink
          g.beginPath()
          g.arc(x + c / 2, y + k * c + c / 2, c * (b ? 0.36 : 0.12) + (b ? 0 : 0.4), 0, 7)
          g.fill()
        }
        g.globalAlpha = 1
        g.fillStyle = ink
        g.fillText(s[q], x + c / 2, y + n * c + 11)
      }
    }
    const upd = () => {
      n = +r.value
      lab.textContent = `${n} bits per letter`
      o.textContent = word()
      draw()
      clearTimeout(to)
      if (n === 7 && !open("pdu"))
        to = setTimeout(() => {
          if (+r.value === 7) {
            say("pdu", "")
            win("pdu")
          }
        }, 500)
    }
    r.oninput = () => {
      upd()
      if (n !== 7) say("pdu", n === 8 ? "That’s how a computer would read it. A phone in the nineties wouldn’t." : "")
    }
    new ResizeObserver(draw).observe(cv)
    watchTheme(draw, signal)
    P.pdu = {
      solve() {
        r.value = 7
        upd()
      },
    }
    upd()
  }

  for (const i of $$("input[type=range]")) ((i.value = i.defaultValue), i.oninput()) /* browsers like to refill these */
  sync()
  document.fonts?.ready.then(() => dispatchEvent(new Event("resize")))
}
