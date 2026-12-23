/* neovim: his 2019 asciicast, replayed as text. Long pauses are shortened */

export function mount(sec, signal) {
  const box = sec.querySelector(".nv"),
    log = box.querySelector(".log"),
    go = box.querySelector(".go"),
    calm = matchMedia("(prefers-reduced-motion: reduce)")
  const E = (t, c, x) => {
    const e = document.createElement(t)
    if (c) e.className = c
    if (x != null) e.textContent = x
    return e
  }
  /* ‹k:text› gives text a colour role */
  const line = (to, t) => {
    const l = E("div")
    let i = 0
    for (const m of t.matchAll(/‹(\w):([^›]*)›/g)) {
      l.append(t.slice(i, m.index), E("i", m[1], m[2]))
      i = m.index + m[0].length
    }
    l.append(t.slice(i) || (i ? "" : "\u200b"))
    to.append(l)
    return l
  }
  const FILE = `‹k:defmodule› ‹m:Corker.Application› ‹k:do›
  ‹a:@moduledoc› ‹a:false›
  ‹a:@env› ‹m:Mix›.env()

  ‹k:use› ‹m:Application›

  ‹k:import› ‹m:Corker.Config›, ‹a:only:› [‹a:config!:› 2]

  ‹k:def› start(‹c:_type›, ‹c:_args›) ‹k:do›
    opts = [‹a:strategy: :one_for_one›, ‹a:name:› ‹m:Corker.Supervisor›]

    ‹m:Supervisor›.start_link(children(‹a:@env›), opts)
  ‹k:end›

  ‹k:defp› children(‹a::test›), ‹a:do:› base_children()

  ‹k:defp› children(‹a::prod›), ‹a:do:› [‹m:Corker.Scheduler› | children(‹a::dev›)]

  ‹k:defp› children(‹a::dev›) ‹k:do›
    token = config!(‹a::slack›, ‹a::oauth_token›)

    [
      %{
        ‹a:id:› ‹m:Slack.Bot›,
        ‹a:start:› {‹m:Slack.Bot›, ‹a::start_link›, [‹m:Corker.Slack›, %{}, token]}
      },
      ‹m:Corker.Web›
      | base_children()
    ]
  ‹k:end›

  ‹k:defp› base_children, ‹a:do:› [‹m:Corker.Repo›]
‹k:end›`.split("\n")
  const cur = E("i", "cu")
  let sh, st
  const shell = () => log.replaceChildren(sh)
  const nvim = (ci) => {
    const ed = E("div", "ed")
    FILE.forEach((t, i) => line(ed, t).prepend(E("b", "", i || 1)))
    const sb = E("div", "sb")
    st = E("span")
    sb.append(E("span", "", "lib/application.ex"), st)
    log.replaceChildren(ed, sb)
    status(ci)
  }
  const status = (ci) => st.replaceChildren("warn: 0, err: 0, ", ...(ci ? [E("i", "", ci), ", "] : []), "col: 1")
  const PS = "‹s:|⇝› ‹c:include/corker› "
  let to = [],
    n = 0
  const clear = () => {
      to.forEach(clearTimeout)
      to = []
    },
    still = () => {
      clear()
      nvim("ci running")
      go.disabled = false
    }
  go.onclick = () => {
    clear()
    go.disabled = true
    sh = E("div", "sh")
    shell()
    let t = 0,
      l
    const at = (ms, f) => to.push(setTimeout(f, (t += ms)))
    const prompt = (ms) =>
      at(ms, () => {
        if (sh.childElementCount) line(sh, "")
        l = line(sh, PS)
        l.append(cur)
      })
    /* [text, colour] typed letter by letter */
    const type = (ms, parts) => {
      t += ms
      for (const [x, c] of parts) {
        let e
        at(0, () => {
          e = E("i", c || "")
          cur.before(e)
        })
        if (calm.matches) at(0, () => e.append(x))
        else for (const ch of x) at(62, () => e.append(ch))
      }
      at(420, () => cur.remove())
    }
    const out = (ms, x) => at(ms, () => line(sh, x)),
      v = [["v", "s"], [" lib/application.ex"]]
    prompt(0)
    type(700, v)
    at(150, () => nvim())
    at(2000, () => status("ci passed"))
    at(4200, shell)
    prompt(60)
    type(700, [["g", "s"], [" c -m "], ['"Retrigger build"', "a"], [" --allow-empty"]])
    out(250, "[frm/private-highfives 187a26b] Retrigger build")
    out(60, "[git]: ctags at .git/tags")
    prompt(200)
    type(700, [["g", "s"], [" p"]])
    out(900, "Enumerating objects: 1, done.")
    out(30, "Counting objects: 100% (1/1), done.")
    out(30, "Writing objects: 100% (1/1), 191 bytes | 191.00 KiB/s, done.")
    out(30, "Total 1 (delta 0), reused 0 (delta 0)")
    out(1500, "To github.com:includebraga/corker.git")
    out(30, "   7915cf2..187a26b  frm/private-highfives -> frm/private-highfives")
    prompt(300)
    type(1600, v)
    at(150, () => nvim())
    at(2200, () => status("ci running"))
    at(1200, () => {
      go.disabled = false
      go.textContent = "Play it again"
    })
  }
  signal.addEventListener("abort", clear)
  still()
}
