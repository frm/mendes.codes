import type { Look } from "@/payload-types"

const colours = ["oxblood", "emerald", "plum", "persimmon", "red"]

/** Runs before the page is drawn, so neither the theme nor the accent ever flashes. */
export function lookScript({ accentMode, accent, ink }: Look) {
  return `{const e=document.documentElement;let t;try{t=localStorage.getItem("theme")}catch{}
if(t==="light"||t==="dark")e.dataset.mode=t;
e.classList.toggle("dk",t==="dark"||t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);
e.dataset.ink=${JSON.stringify(ink)};e.dataset.ac=${
    accentMode === "daily"
      ? `${JSON.stringify(colours)}[Math.floor(Date.parse(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Lisbon"}).format())/864e5)%${colours.length}]`
      : JSON.stringify(accent)
  }}`
}
