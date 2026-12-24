import { useEffect, useRef, useState } from 'react'

// Two schedules side by side:
// UIP: Universal Immunisation Programme, Ministry of Health (ministry page Nov 2025, PIB March 2026).
// IAP: IAP-ACVIP schedule 2025, Indian Pediatrics 2026;63:311-324, Table 2.
// [short age, full age, [years, months, days] after birth, [vaccine, what it protects from, which schedule]]
const B = 'UIP and IAP', U = 'UIP', I = 'IAP'
const DPT = 'diphtheria, whooping cough, tetanus', FIVE = DPT + ', hepatitis B, Hib', LUNG = 'pneumonia and meningitis'
const VISITS = [
  ['Birth', 'At birth', [0, 0, 0], [['BCG', 'tuberculosis', B], ['Polio drops, birth dose', 'polio', B], ['Hepatitis B, birth dose', 'liver infection, within 24 hours', B]]],
  ['6 weeks', '6 weeks', [0, 0, 42], [['DPT, hepatitis B and Hib, dose 1', FIVE, B], ['Polio injection 1', 'polio', B], ['Polio drops 1', 'polio', U], ['Rotavirus 1', 'severe diarrhoea', B], ['Pneumococcal 1', LUNG, B]]],
  ['10 weeks', '10 weeks', [0, 0, 70], [['DPT, hepatitis B and Hib, dose 2', FIVE, B], ['Rotavirus 2', 'severe diarrhoea', B], ['Polio drops 2', 'polio', U], ['Polio injection 2', 'polio', I], ['Pneumococcal 2', LUNG, I]]],
  ['14 weeks', '14 weeks', [0, 0, 98], [['DPT, hepatitis B and Hib, dose 3', FIVE, B], ['Polio injection', 'polio, dose 2 in UIP, dose 3 in IAP', B], ['Pneumococcal', LUNG + ', dose 2 in UIP, dose 3 in IAP', B], ['Rotavirus 3', 'severe diarrhoea, not needed with some brands', B], ['Polio drops 3', 'polio', U]]],
  ['6 months', '6 months', [0, 6, 0], [['Influenza 1', 'flu', I], ['Typhoid conjugate', 'typhoid, one dose between 6 and 9 months', I]]],
  ['7 months', '7 months', [0, 7, 0], [['Influenza 2', 'flu, then once a year until 5 years', I]]],
  ['9 months', '9 to 12 months', [0, 9, 0], [['Measles and rubella 1', 'measles, rubella. IAP uses MMR, which adds mumps', B], ['Pneumococcal booster', LUNG, U], ['Polio injection 3', 'polio, ask at the government centre', U], ['Japanese encephalitis 1', 'brain infection, in some districts', U]]],
  ['12 months', '12 months', [1, 0, 0], [['Hepatitis A 1', 'liver infection', I]]],
  ['15 months', '15 months', [0, 15, 0], [['MMR 2', 'measles, mumps, rubella', I], ['Chickenpox 1', 'chickenpox', I], ['Pneumococcal booster', LUNG, I]]],
  ['16 months', '16 to 24 months', [0, 16, 0], [['DPT booster 1', DPT, B], ['Hib and polio injection boosters', 'Hib, polio, by 18 months', I], ['Measles and rubella 2', 'measles, rubella', U], ['Polio drops booster', 'polio', U], ['Japanese encephalitis 2', 'brain infection, in some districts', U]]],
  ['18 months', '18 to 19 months', [0, 18, 0], [['Chickenpox 2', 'chickenpox', I], ['Hepatitis A 2', 'liver infection, only if the first was the two-dose type', I]]],
  ['4 years', '4 to 6 years', [4, 0, 0], [['DPT booster 2', DPT + ', at 5 to 6 years in UIP', B], ['Polio injection booster 2', 'polio', I], ['MMR 3', 'measles, mumps, rubella', I]]],
  ['9 years', '9 to 14 years', [9, 0, 0], [['HPV for girls', 'cervical cancer, one dose. The government gives it free at 14', I], ['HPV for boys', 'HPV cancers, two doses 6 months apart', I]]],
  ['10 years', '10 years', [10, 0, 0], [['Tdap or Td', 'tetanus and diphtheria. Tdap (IAP) adds whooping cough', B]]],
  ['16 years', '16 to 18 years', [16, 0, 0], [['Td or Tdap', 'tetanus and diphtheria', B]]],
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
  const row = useRef(null)
  useEffect(() => { const r = row.current, b = r.children[sel]; r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }) }, [sel])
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
      <div className="string" ref={row} role="group" aria-label="Vaccine visits">{VISITS.map(([short], i) => (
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
        <ul>{list.map(([n, w, g]) => <li key={n}><b>{n}</b>{w}<span className={g === I ? 'iap' : g === U ? 'uip' : ''}>{g}</span></li>)}</ul>
      </div>
      <p className="basis">Based on the latest UIP and IAP immunization schedules. Dr. Rath will answer all your queries and clear up the myths about vaccination in different age groups.</p>
      <small>UIP is the government programme, free at government centres. IAP is the Indian Academy of Paediatrics. Dates may differ for your child, especially if born early.</small>
    </div>
  )
}
