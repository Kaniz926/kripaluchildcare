import { useEffect, useMemo, useState } from 'react'
import { doctor } from './doctor.js'
import { openDays, tel } from './time.js'

const PARTS = ['Morning', 'Afternoon', 'Any time']
export default function Booking({ why }) {
  const days = useMemo(() => openDays(), [])
  const [f, setF] = useState({ day: days[0].key, part: PARTS[0], name: '', age: '', phone: '', why: '' })
  const [err, setErr] = useState({}), [msg, setMsg] = useState(''), [copied, setCopied] = useState('')
  useEffect(() => { if (why) { setF(o => ({ ...o, why })); setMsg('') } }, [why])
  const day = days.find(d => d.key === f.day) || days[0]
  const set = (k, v) => { setF(o => ({ ...o, [k]: v })); setErr(o => ({ ...o, [k]: '' })) }
  const submit = e => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 2) x.name = 'Enter your child’s name.'
    if (!f.age.trim()) x.age = 'Enter an age, such as 5 months.'
    if (f.phone.replace(/\D/g, '').length < 10) x.phone = 'Enter a 10-digit mobile number.'
    setErr(x)
    const first = ['name', 'age', 'phone'].find(k => x[k])
    if (first) return document.getElementById('b-' + first)?.focus()
    setMsg(`Appointment with ${doctor.name}\nDay: ${day.d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}, ${f.part.toLowerCase()}\nChild: ${f.name.trim()}, ${f.age.trim()}\nParent’s mobile: ${f.phone.trim()}${f.why.trim() ? `\nReason: ${f.why.trim()}` : ''}`)
  }
  if (msg) return (
    <div className="form" role="status">
      <h3>Your child’s details are ready</h3>
      <p>It is sent only after you press send in WhatsApp. The clinic will reply to confirm the time.</p>
      <pre>{msg}</pre>
      {doctor.whatsapp && <a className="btn" href={`https://wa.me/${doctor.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>}
      {tel && <a className="btn plain" href={tel}>Call {doctor.phone}</a>}
      <div className="pair">
        <button className="btn plain" onClick={() => navigator.clipboard.writeText(msg).then(() => setCopied('Copied'), () => setCopied('Select the text to copy'))}>{copied || 'Copy details'}</button>
        <button className="btn plain" onClick={() => { setMsg(''); setCopied('') }}>Change details</button>
      </div>
    </div>
  )
  const field = (k, t, more) => <label htmlFor={'b-' + k}>{t}<input id={'b-' + k} value={f[k]} aria-invalid={!!err[k]} aria-describedby={'e-' + k} onChange={e => set(k, e.target.value)} {...more} /><em id={'e-' + k}>{err[k]}</em></label>
  return (
    <form className="form" onSubmit={submit} noValidate>
      <fieldset><legend>Preferred day</legend>
        <div className="days">{days.map(d => <label key={d.key}><input type="radio" name="day" checked={day.key === d.key} onChange={() => set('day', d.key)} /><span>{d.top}<b>{d.day}</b></span></label>)}</div>
      </fieldset>
      <fieldset><legend>Preferred time</legend>
        <div className="slots">{PARTS.map(s => <label key={s}><input type="radio" name="part" checked={f.part === s} onChange={() => set('part', s)} /><span>{s}</span></label>)}</div>
      </fieldset>
      <div className="two">{field('name', 'Child’s name')}{field('age', 'Age')}</div>
      <div className="two">{field('phone', 'Your mobile number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}{field('why', 'Reason (optional)')}</div>
      <button className="btn">Get my details ready</button>
    </form>
  )
}
