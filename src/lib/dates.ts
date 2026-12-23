const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", ...options })
  return (iso: string) => f.format(new Date(iso))
}

export const day = format({ day: "numeric", month: "long", year: "numeric" })
export const month = format({ month: "long", year: "numeric" })
export const year = format({ year: "numeric" })
