import { isNight } from "@/lib/sun"
import type { Look } from "@/payload-types"

const colours = ["oxblood", "emerald", "plum", "persimmon", "red"]

/** Runs before the page is drawn, so neither the theme nor the accent ever flashes. */
export function lookScript({ accentMode, accent, ink }: Look) {
  return `{const e=document.documentElement;let t;try{t=localStorage.getItem("theme")}catch{}
if(t==="light"||t==="dark")e.dataset.mode=t;
const d=t==="dark"||t!=="light"&&(${isNight})(),m=document.createElement("meta");
e.classList.toggle("dk",d);m.name="theme-color";m.content=d?"#090909":"#f6f6f4";document.head.append(m);
e.dataset.ink=${JSON.stringify(ink)};e.dataset.ac=${
    accentMode === "daily"
      ? `${JSON.stringify(colours)}[Math.floor(Date.parse(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Lisbon"}).format())/864e5)%${colours.length}]`
      : JSON.stringify(accent)
  }}`
}
