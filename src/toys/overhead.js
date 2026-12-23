/* Stop the overhead: a tiny desktop where you do the cmd+tab dance, then the shortcut, and see where the time went */

export function mount(sec, signal) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    E = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    }
  const COL = [
      ["green", "#2f9e6b"],
      ["blue", "#3d7be0"],
      ["orange", "#e98a2b"],
    ],
    SLIDE = 620,
    LOAD = 480,
    HOLD = 420,
    done = {}
  let live = null,
    last = null
  const APPS = { web: ["Browser", 0], term: ["Editor", 1], chat: ["Chat", 2] }
  function game(box) {
    const short = box.dataset.game === "short",
      $ = (q) => box.querySelector(q),
      desk = $(".desk"),
      row = $(".sps"),
      sw = $(".swt"),
      sy = $(".sy"),
      keys = $(".keys"),
      btnEl = $(".pgb"),
      veil = $(".veil"),
      ans = $(".ans"),
      chat = $(".ch-in")
    let on = false,
      cur = "term",
      mru,
      pend = 0,
      idx = 0,
      busy = 0,
      color,
      loaded,
      viewed,
      loading,
      log,
      t0,
      lead = 0,
      to = []
    const later = (f, ms) => {
        const i = setTimeout(f, ms)
        to.push(i)
        return i
      },
      say = (t) => (sy.textContent = t)
    const mark = (k) => {
      const n = performance.now()
      log.length && (log[log.length - 1].ms = n - log[log.length - 1].at)
      if (k) log.push({ k, at: n })
    }
    const place = (now) => {
      row.style.transition = now || calm.matches ? "none" : ""
      row.style.transform = `translateX(${(-APPS[cur][1] * 100) / 3}%)`
    }
    const screen = () => {
      mark(cur === "web" ? (loaded ? "see" : "wait") : cur === "chat" ? "wrong" : viewed ? "back" : "edit")
      if (cur === "web" && loaded) viewed = true
      arm()
    }
    const arm = () => ans.querySelectorAll("button").forEach((b) => (b.disabled = !(on && cur === "term" && !busy)))
    const paint = () => {
      const c = COL.find((c) => c[0] === color)
      btnEl.style.background = loaded ? c[1] : ""
      btnEl.style.color = loaded ? "#fff" : ""
      btnEl.textContent = "Buy a rubber duck"
    }
    function start() {
      live?.quit()
      live = api
      to.forEach(clearTimeout)
      to = []
      on = true
      veil.hidden = true
      sw.hidden = true
      cur = "term"
      mru = ["term", "chat", "web"]
      pend = busy = 0
      loaded = viewed = loading = false
      lead = 0
      log = []
      let c
      do c = COL[(Math.random() * 3) | 0][0]
      while (c === last)
      last = color = c
      place(1)
      paint()
      box.classList.add("run")
      chat.textContent = ""
      t0 = performance.now()
      screen()
      say("")
      desk.focus({ preventScroll: true })
    }
    function quit() {
      if (!on) return
      on = false
      live = null
      to.forEach(clearTimeout)
      to = []
      sw.hidden = true
      busy = 0
      arm()
      box.classList.remove("run")
      veil.hidden = false
      veil.querySelector("button").textContent = "Try again"
    }
    function go(a) {
      sw.hidden = true
      pend = 0
      if (a === cur) return
      cur = a
      mru = [a, ...mru.filter((x) => x !== a)]
      busy = 1
      mark("slide")
      arm()
      place()
      later(
        () => {
          busy = 0
          screen()
          say(
            cur === "chat"
              ? "Oops. That’s the last window you had open, not your browser."
              : cur === "web"
                ? loaded
                  ? "Already refreshed. Go back and say which one it is."
                  : "There’s your page. It hasn’t changed yet, though."
                : viewed
                  ? "So, which one is it?"
                  : "And you’re back where you started. Try pressing it twice, quickly.",
          )
        },
        calm.matches ? 150 : SLIDE,
      )
    }
    /* like the real thing: one press goes to the last window, pressing again while the switcher is up goes one further */
    function tab() {
      if (!on || busy) return
      if (!pend) {
        idx = 1
        sw.textContent = ""
        mru.forEach((a) => sw.append(E("span", "", APPS[a][0])))
        sw.hidden = false
      } else {
        clearTimeout(pend)
        idx = (idx + 1) % mru.length
      }
      ;[...sw.children].forEach((e, i) => e.classList.toggle("on", i === idx))
      pend = later(() => go(mru[idx]), HOLD)
    }
    function load(f) {
      if (loading || loaded) return
      loading = true
      box.classList.add("ld")
      later(() => {
        loading = false
        loaded = true
        box.classList.remove("ld")
        paint()
        if (cur === "web" && !busy) screen()
        f?.()
      }, LOAD)
    }
    function refresh() {
      if (!on || busy || pend) return
      if (cur === "web") {
        load(() => say("Got it? Now go back to your editor and say which one it is."))
      } else if (cur === "chat") {
        chat.textContent += "r"
        say("You just typed r into the chat.")
      } else say("You’re in vim. That’s the wrong r.")
    }
    function combo() {
      if (!on || busy) return
      if (cur !== "term") return say("That one’s a shortcut in your editor.")
      load(() => say("Already refreshed. Go back and say which one it is."))
      go("web")
    }
    function answer(c) {
      if (!on || cur !== "term" || busy) return
      if (!viewed) return say("Lucky guess? Go and look.")
      if (c !== color) return say("Nope. Off you go again.")
      mark()
      on = false
      live = null
      to.forEach(clearTimeout)
      box.classList.remove("run")
      arm()
      const total = performance.now() - t0,
        see = log.filter((l) => l.k === "see").reduce((a, l) => a + l.ms, 0)
      done[box.dataset.game] = { total, see, log: log.map((l) => [l.k === "see", l.ms]) }
      veil.hidden = false
      veil.querySelector("button").textContent = "Again"
      say("")
      results()
    }
    const api = {
      quit,
      key(e) {
        if (e.metaKey || e.ctrlKey || e.altKey) return
        const k = e.key.toLowerCase()
        if (k === "escape") {
          quit()
          say("")
          return e.preventDefault()
        }
        if (k === "tab") {
          e.preventDefault()
          if (!e.repeat) tab()
          return
        }
        if (short && (k === "," || k === ";")) {
          lead = performance.now()
          say(",")
          return e.preventDefault()
        }
        if (k === "r") {
          e.preventDefault()
          if (short && performance.now() - lead < 1200) {
            lead = 0
            say("")
            combo()
          } else refresh()
          return
        }
        const n = +k
        if (n >= 1 && n <= 3) {
          e.preventDefault()
          answer(COL[n - 1][0])
        }
        if (k === " " || k === "enter") {
          if (!e.target.closest("button")) e.preventDefault()
        }
      },
      cur: () => cur,
    }
    const K = (k, t, f) => {
      const b = E("button")
      b.type = "button"
      b.append(E("kbd", "", k), t)
      b.onclick = () => {
        if (!on) return say("Press start first.")
        f()
        desk.focus({ preventScroll: true })
      }
      keys.append(b)
    }
    if (short) K(",r", "Refresh from the editor", combo)
    K("Tab", "Switch window", tab)
    if (!short) K("R", "Refresh the browser", refresh)
    COL.forEach(([n], i) => {
      const b = E("button", "", `${i + 1} ${n}`)
      b.type = "button"
      b.disabled = true
      b.onclick = () => {
        answer(n)
        if (on) desk.focus({ preventScroll: true })
      }
      ans.append(b)
    })
    veil.querySelector("button").onclick = start
    cur = "term"
    place(1)
    color = "green"
    loaded = false
    paint()
  }
  for (const b of sec.querySelectorAll("[data-game]")) game(b)
  document.addEventListener(
    "keydown",
    (e) => {
      if (live) live.key(e)
    },
    { capture: true, signal },
  )
  signal.addEventListener("abort", () => live?.quit())
  /* ---- where the time went */
  const f1 = (ms) => (ms / 1000).toFixed(1),
    bar = (d, max) => {
      const w = E("span", "br")
      w.style.width = (d.total / max) * 100 + "%"
      for (const [s, ms] of d.log) {
        const i = E("i", s ? "see" : "")
        i.style.flexGrow = ms
        w.append(i)
      }
      return w
    }
  const per = (t) =>
    t < 90 ? `${Math.round(t)} seconds` : t < 5400 ? `${Math.round(t / 60)} minutes` : `${Math.round(t / 3600)} hours`
  function results() {
    const a = done.dance,
      b = done.short,
      max = Math.max(a?.total || 0, b?.total || 0)
    for (const box of sec.querySelectorAll("[data-game]")) {
      const r = box.querySelector(".out2"),
        me = box.dataset.game,
        d = done[me]
      if (!d) {
        r.hidden = true
        continue
      }
      r.hidden = false
      const rows = r.querySelector(".rows")
      rows.textContent = ""
      const add = (n, x) => {
        const l = E("p", "rw")
        l.append(E("span", "", n), bar(x, me === "dance" ? a.total : max), E("b", "", f1(x.total) + " s"))
        rows.append(l)
      }
      if (me === "dance") add("The dance", a)
      else {
        if (a) add("The dance", a)
        add(",r", b)
      }
      const h = r.querySelector(".hl"),
        rest = r.querySelector(".day")
      if (me === "dance") {
        h.textContent = `It took you ${f1(a.total)} seconds to look at a button for ${f1(a.see)}.`
      } else if (!a) h.textContent = `${f1(b.total)} seconds. Do the dance further up to see what that saved you.`
      else {
        const s = (a.total - b.total) / 1000
        h.textContent =
          s > 0
            ? `The shortcut saved you ${s.toFixed(1)} seconds.`
            : "You were faster without it. Muscle memory takes a few tries."
        rest.hidden = s <= 0
        const i = rest.querySelector("input"),
          u = () => {
            const n = +i.value
            rest.querySelector(".n").textContent = `${n} refreshes a day`
            rest.querySelector(".yr").textContent = `That’s ${per(n * s)} a day, or ${per(n * s * 220)} a year at work.`
          }
        i.oninput = u
        u()
      }
    }
  }
}
