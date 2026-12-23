/* Unsucking your project onboarding: a week by hand, then one command. The recordings are the real output from 2020 */
import recordings from "./recordings.json"

export function mount(sec, signal) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    E = (t, c, x) => {
      const e = document.createElement(t)
      if (c) e.className = c
      if (x != null) e.textContent = x
      return e
    }
  /* one line of terminal: {m:text} gives text a colour role */
  const line = (log, t, c) => {
    const l = E("div", c)
    let last = 0
    for (const m of t.matchAll(/\{(\w):([^}]*)\}/g)) {
      l.append(t.slice(last, m.index), E("i", m[1], m[2]))
      last = m.index + m[0].length
    }
    l.append(t.slice(last) || (last ? "" : "\u200b"))
    log.append(l)
    log.scrollTop = 1e6
    return l
  }
  const REC = recordings
  /* ---- recordings */
  const player = (box, done) => {
    const log = box.querySelector(".log"),
      b = box.querySelector(".go"),
      key = box.dataset.rec
    let to = [],
      on = false
    const at = (f, ms) => to.push(setTimeout(f, ms))
    const stop = () => {
      to.forEach(clearTimeout)
      to = []
      on = false
    }
    const run = () => {
      stop()
      on = true
      b.disabled = true
      log.textContent = ""
      const R = REC[key],
        quick = calm.matches ? 0 : 1
      let t = 0
      const cmd = line(log, "{p:project $} ")
      ;[...R.cmd].forEach((c, i) => at(() => cmd.append(c), (t = i * 70) * quick))
      t += 350
      for (const s of R.out) {
        t += s[0]
        if (s[1] === "%bar") {
          const n = 60,
            D = s[2]
          let l
          for (let i = 0; i <= n; i++)
            at(
              () => {
                l ??= line(log, "")
                const k = Math.round((i / n) * 28)
                l.textContent = `[${"#".repeat(k)}${"-".repeat(28 - k)}] ${Math.round((i / n) * 1364)}/1364`
              },
              (t + D * (i / n) ** 1.3) * quick,
            )
          t += D
          at(() => l?.remove(), t * quick)
        } else at(() => line(log, s[1]), t * quick)
      }
      at(
        () => {
          b.disabled = false
          b.textContent = "Run it again"
          on = false
          done?.()
        },
        (t + 250) * quick,
      )
    }
    b.onclick = run
    return {
      stop: () => {
        if (on) {
          stop()
          b.disabled = false
        }
      },
    }
  }
  const all = [...sec.querySelectorAll("[data-rec]")].map((b) =>
    player(b, b.dataset.rec === "setup" ? () => finish() : null),
  )
  signal.addEventListener("abort", () => all.forEach((p) => p.stop()))

  /* ---- the week by hand */
  const box = sec.querySelector("[data-week]"),
    log = box.querySelector(".log"),
    tools = box.querySelector(".tools"),
    clk = box.querySelector(".wk-t"),
    days = [...box.querySelectorAll(".wk i b")],
    DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  let now = 0,
    busy = false,
    ended = false /* minutes of work since Monday 9:00, nine hours a day */
  const D = 540,
    T = (d, h, m) => d * D + (h - 9) * 60 + m
  const show = (v) => {
    const d = Math.min(4, (v / D) | 0),
      m = Math.round(v - d * D) + 540
    clk.textContent = `${DAY[d]}, ${String((m / 60) | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
    days.forEach((b, i) => (b.style.width = Math.max(0, Math.min(1, v / D - i)) * 100 + "%"))
  }
  const RUN = "{p:$} mix phx.server"
  const S = {
    start: {
      out: [
        "{p:$} git clone project && cd project",
        "{p:$} cat README.md",
        "# Project",
        "{c:TODO: write setup instructions}",
      ],
      do: [["Run the app", "a"]],
    },
    a: { to: T(0, 9, 5), out: [RUN, "{k:mix: command not found}"], do: [["Install Elixir", "b"]] },
    b: {
      to: T(0, 10, 20),
      out: [
        "{p:$} brew install elixir",
        "elixir 1.10.3, Erlang/OTP 23",
        RUN,
        "{k:This project needs OTP 22.} Yes, really that one.",
      ],
      do: [["Install OTP 22", "c"]],
    },
    c: {
      to: T(0, 15, 40),
      out: [
        "{p:$} kerl build 22.0.7",
        "{c:Building Erlang/OTP 22.0.7, please wait…}",
        "{c:Still building…}",
        "{s:Done!}",
        RUN,
        "{k:error: this needs node 12.13.0, you have 8.9.4}",
      ],
      do: [["Install node 12", "d"]],
    },
    d: {
      to: T(1, 10, 10),
      out: [
        "{p:$} asdf install nodejs 12.13.0",
        "{k:Authenticity of the file can’t be checked. Import the release team keyring.}",
      ],
      do: [["Import the what?", "e"]],
    },
    e: {
      to: T(1, 12, 25),
      out: [
        "{p:$} import-release-team-keyring",
        "{c:gpg: keyserver timed out}",
        "{c:gpg: keyserver timed out}",
        "{s:Done!}",
        "Now the frontend.",
      ],
      do: [
        ["npm install", "npm"],
        ["yarn install", "yarn"],
      ],
    },
    npm: {
      to: T(1, 16, 30),
      out: [
        "{p:$} npm install",
        "added 1364 packages",
        "{a:Wait, you used npm?} Nope, not gonna happen, we use yarn. Delete that file and run it again.",
      ],
      do: [["Delete it, use yarn", "yarn"]],
    },
    yarn: {
      to: T(2, 9, 45),
      out: [
        "{p:$} yarn install",
        "{k:yarn: command not found}",
        "{p:$} npm install -g yarn",
        "{c:(the irony)}",
        "{p:$} yarn install",
        "{s:Done in 214.08s.}",
        RUN,
        '{k:** (System.EnvError) could not fetch environment variable "API_SECRET"}',
      ],
      do: [
        ["Ask on Slack", "slack"],
        ["Make one up", "fake"],
      ],
    },
    fake: {
      to: T(2, 11, 30),
      out: ["{p:$} export API_SECRET=hunter2", RUN, "{k:** (RuntimeError) 401 Unauthorized}", "Worth a try."],
      do: [["Ask on Slack", "slack"]],
    },
    slack: {
      to: T(3, 10, 15),
      out: [
        "{m:you}  hey, does anyone have the env vars?",
        "{c:seen by 9}",
        "{c:…}",
        "{m:someone}  sorry, was in meetings! here, don’t tell security",
        RUN,
        '{k:** (Postgrex.Error) database "app_dev" does not exist}',
      ],
      do: [["Create it, migrate it, seed it", "db"]],
    },
    db: {
      to: T(3, 16, 50),
      out: [
        "{p:$} mix ecto.create",
        "{p:$} mix ecto.migrate",
        "{p:$} mix run priv/repo/seeds.exs",
        "{k:** (KeyError) key :admin_id not found}",
        "{a:Oh yeah, the seeds are broken.} Just comment that line.",
        RUN,
        '{k:** (Mix) The task "phx.new" could not be found}',
      ],
      do: [["There’s an archive for that, isn’t there?", "arch"]],
    },
    arch: {
      to: T(4, 17, 52),
      out: [
        "{p:$} mix archive.install hex phx_new",
        "{s:* creating} ~/.mix/archives/phx_new-1.4.8",
        RUN,
        "{s:[info] Running AppWeb.Endpoint at http://localhost:4000}",
        "",
        "It runs! See you Monday.",
      ],
      end: 1,
    },
  }
  const step = (k) => {
    if (busy) return
    const s = S[k]
    busy = true
    tools.textContent = ""
    const from = now,
      to = s.to ?? 0,
      t0 = performance.now(),
      gap = calm.matches ? 0 : 330,
      len = Math.max(1, (s.out?.length || 0) * gap)
    s.out?.forEach((l, i) => setTimeout(() => line(log, l, l.startsWith("{p:$}") ? "cmd" : ""), i * gap + 60))
    const f = () => {
      const u = Math.min(1, (performance.now() - t0) / len)
      show((now = from + (to - from) * (1 - (1 - u) ** 2)))
      if (u < 1) return requestAnimationFrame(f)
      busy = false
      for (const [n, g] of s.do || []) {
        const b = E("button", "", n)
        b.type = "button"
        b.onclick = () => step(g)
        tools.append(b)
      }
      if (s.end) {
        ended = true
        const b = E("button", "", "Do the whole week again")
        b.type = "button"
        b.onclick = reset
        tools.append(b)
        finish()
      }
    }
    f()
  }
  const reset = (quiet) => {
    log.textContent = ""
    now = 0
    show(0)
    if (quiet === true) {
      for (const l of S.start.out) line(log, l, l.startsWith("{p:$}") ? "cmd" : "")
      const b = E("button", "", "Run the app")
      b.type = "button"
      b.onclick = () => step("a")
      tools.append(b)
    } else step("start")
  }
  reset(true)

  /* ---- a week against one command */
  const res = sec.querySelector(".wk-r")
  function finish() {
    if (!sec.querySelector("[data-rec=setup] .log").childElementCount) return
    res.hidden = false
    res.querySelector(".hl").textContent = ended
      ? "You: a whole week. bin/setup: 28 seconds."
      : "28 seconds. By hand, it took them all week."
    res.querySelector(".note").textContent =
      (ended ? "" : "Try the week further up, if you have the patience. ") +
      "That thin line is as thin as your screen can draw. It should be thinner."
  }
}
