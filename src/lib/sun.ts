/**
 * Whether the sun is down in Porto, from sunset to sunrise. Works out how high the sun is, to within a minute or so,
 * so clock changes don't matter. A copy of this function runs in the page's <head>, so it can't use anything outside it.
 */
export function isNight(now = Date.now()) {
  const [latitude, longitude] = [41.15, -8.61]
  const rad = Math.PI / 180
  const days = now / 864e5 - 10957.5 // since noon on 1 January 2000

  const anomaly = (357.529 + 0.98560028 * days) * rad
  const along = (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad
  const tilt = 23.439 * rad
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along))
  const declination = Math.asin(Math.sin(tilt) * Math.sin(along))

  const turn = (280.4606 + 360.9856474 * days + longitude) * rad - ascension
  const height =
    Math.sin(latitude * rad) * Math.sin(declination) + Math.cos(latitude * rad) * Math.cos(declination) * Math.cos(turn)
  return height < Math.sin(-0.833 * rad) // the top edge of the sun touching the horizon
}
