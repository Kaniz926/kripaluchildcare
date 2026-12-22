import { doctor } from './doctor.js'
// Next open days on the clinic's own calendar (India), wherever the visitor is.
export function openDays(n = 6) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]))
  const out = []
  for (let i = p.hour >= 15 ? 1 : 0; i < 30 && out.length < n; i++) {
    const d = new Date(p.year, p.month - 1, p.day + i)
    if (doctor.openDays.includes(d.getDay())) out.push({ key: d.toDateString(), d, top: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' }), day: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) })
  }
  return out
}
export const tel = doctor.phone && 'tel:' + doctor.phone.replace(/\s/g, '')
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export const PULSE = 1.6 // beats per second, about 96 a minute: a small child's resting heart
export const BREATH = 3 // seconds per breath, about 20 a minute
