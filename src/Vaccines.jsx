import { useState } from 'react'

// India's National Immunization Schedule (Ministry of Health, as published by PIB, March 2026).
// [short age, full age, [years, months, days] after birth, vaccines]
const VISITS = [
  ['Birth', 'At birth', [0, 0, 0], [['BCG', 'tuberculosis'], ['Polio drops, birth dose', 'polio'], ['Hepatitis B, birth dose', 'liver infection']]],
  ['6 weeks', '6 weeks', [0, 0, 42], [['Pentavalent 1', 'diphtheria, whooping cough, tetanus, hepatitis B, Hib'], ['Polio drops 1 and polio injection 1', 'polio'], ['Rotavirus 1', 'severe diarrhoea'], ['Pneumococcal 1', 'pneumonia and meningitis']]],
  ['10 weeks', '10 weeks', [0, 0, 70], [['Pentavalent 2', 'diphtheria, whooping cough, tetanus, hepatitis B, Hib'], ['Polio drops 2', 'polio'], ['Rotavirus 2', 'severe diarrhoea']]],
  ['14 weeks', '14 weeks', [0, 0, 98], [['Pentavalent 3', 'diphtheria, whooping cough, tetanus, hepatitis B, Hib'], ['Polio drops 3 and polio injection 2', 'polio'], ['Rotavirus 3', 'severe diarrhoea'], ['Pneumococcal 2', 'pneumonia and meningitis']]],
  ['9 months', '9 to 12 months', [0, 9, 0], [['Measles and rubella 1', 'measles, rubella'], ['Pneumococcal booster', 'pneumonia and meningitis'], ['Japanese encephalitis 1', 'brain infection, given in some districts']]],
  ['16 months', '16 to 24 months', [0, 16, 0], [['Measles and rubella 2', 'measles, rubella'], ['DPT booster 1', 'diphtheria, whooping cough, tetanus'], ['Polio drops booster', 'polio'], ['Japanese encephalitis 2', 'brain infection, given in some districts']]],
  ['5 years', '5 to 6 years', [5, 0, 0], [['DPT booster 2', 'diphtheria, whooping cough, tetanus']]],
  ['10 years', '10 years', [10, 0, 0], [['Td', 'tetanus and diphtheria']]],
  ['16 years', '16 years', [16, 0, 0], [['Td', 'tetanus and diphtheria']]],
]
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const nice = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
function due(b, [y, m, d]) {
  const first = new Date(b.getFullYear() + y, b.getMonth() + m, 1), end = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return new Date(first.getFullYear(), first.getMonth(), Math.min(b.getDate(), end) + d)
}

export default function Vaccines({ onBook }) {
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const [dob, setDob] = useState(''), [sel, setSel] = useState(1)
  const p = dob.split('-').map(Number), birth = dob ? new Date(p[0], p[1] - 1, p[2]) : null
  const ok = birth && birth <= today && p[0] > today.getFullYear() - 18
  const dates = VISITS.map(v => (ok ? due(birth, v[2]) : null)), next = ok ? dates.findIndex(d => d >= today) : -1
  const change = v => {
    setDob(v); const q = v.split('-').map(Number), b = new Date(q[0], q[1] - 1, q[2])
    if (v && b <= today) { const n = VISITS.findIndex(x => due(b, x[2]) >= today); if (n > -1) setSel(n) }
  }
  const [, full, , list] = VISITS[sel], state = !ok ? '' : sel === next ? 'next' : dates[sel] < today ? 'past' : 'later'
  return (
    <div className="vax">
      <label htmlFor="dob" className="dob">Your child’s date of birth
        <input id="dob" type="date" value={dob} max={iso(today)} min={`${today.getFullYear() - 17}-01-01`} onChange={e => change(e.target.value)} />
        <em>{dob && !ok ? 'Choose a date in the last 17 years.' : ''}</em>
      </label>
      <div className="string" role="group" aria-label="Vaccine visits">{VISITS.map(([short], i) => (
        <button key={short} aria-pressed={i === sel} className={(ok && dates[i] < today ? 'past' : '') + (i === next ? ' next' : '')} onClick={() => setSel(i)}>
          <i /><b>{short}</b><span>{ok ? nice(dates[i]) : ''}</span>
        </button>))}
      </div>
      <div className="dose" aria-live="polite">
        <div>
          <h3>{full}</h3>
          <p>{!ok ? 'Add the date of birth to see the exact dates.' : state === 'past' ? `Was due from ${nice(dates[sel])}. Check the vaccination card. A missed vaccine can often still be given.` : state === 'next' ? `Next visit, due from ${nice(dates[sel])}.` : `Due from ${nice(dates[sel])}.`}</p>
          <a className="btn" href="#book" onClick={() => onBook(`Vaccines, ${full.toLowerCase()}`)}>Book this visit</a>
        </div>
        <ul>{list.map(([n, w]) => <li key={n}><b>{n}</b>{w}</li>)}</ul>
      </div>
      <small>Based on India’s National Immunization Schedule. Dr. Rath may suggest extra vaccines or different dates, especially for babies born early.</small>
    </div>
  )
}
