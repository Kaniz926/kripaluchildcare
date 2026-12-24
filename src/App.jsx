import { useEffect, useRef, useState } from 'react'
import Stage from './Stage.jsx'
import Booking from './Booking.jsx'
import Vaccines from './Vaccines.jsx'
import Logo from './Logo.jsx'
import Portrait from './Portrait.jsx'
import { chapters, doctor, faqs } from './doctor.js'
import { BREATH, calm, PULSE, tel } from './time.js'

// Each word tips up in 3D. The text is always readable, only its angle moves.
const Tip = ({ as: T = 'h2', children }) => (
  <T className="tip">{children.split(' ').map((w, i) => <span key={i}><i style={{ '--i': i }}>{w}</i>{' '}</span>)}</T>
)

function Pulse() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), still = calm()
    let raf, seen = true, w = 0, h = 0
    const g = (p, m, s, a) => a * Math.exp(-(((p - m) / s) ** 2))
    const y = p => g(p, .02, .035, .14) + g(p, .1, .012, -.16) + g(p, .135, .014, 1) + g(p, .17, .013, -.32) + g(p, .38, .05, .24)
    const size = () => { const d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0) }
    const draw = ms => {
      const t = still ? .9 : ms / 1000
      x.clearRect(0, 0, w, h); x.beginPath()
      for (let i = 0; i <= w; i += 1.5) { const p = (((t - (w - i) / 260) * PULSE) % 1 + 1) % 1; x.lineTo(i, h * .7 - y(p) * h * .6) }
      x.strokeStyle = '#ffd9a8'; x.lineWidth = 3; x.lineJoin = 'round'; x.stroke()
    }
    const loop = ms => { raf = requestAnimationFrame(loop); if (seen) draw(ms) }
    const ro = new ResizeObserver(() => { size(); draw(performance.now()) }), io = new IntersectionObserver(e => { seen = e[0].isIntersecting })
    ro.observe(c); io.observe(c); size(); still ? draw(0) : (raf = requestAnimationFrame(loop))
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  return <canvas className="pulse" ref={ref} aria-hidden="true" />
}

function BreathCue() {
  const [inn, set] = useState(true)
  useEffect(() => { if (calm()) return; const id = setInterval(() => set((performance.now() / 1000 / BREATH) % 1 < .5), 100); return () => clearInterval(id) }, [])
  return calm() ? null : <p className="breath" aria-hidden="true"><b className={inn ? 'big' : ''} />{inn ? 'Breathe in' : 'Breathe out'} with the lungs</p>
}

// Beads down the side: where you are, and a way to jump
function Rail() {
  const [on, set] = useState('top'), stops = [['top', 'Start'], ...chapters.map(c => [c.id, c.title])]
  useEffect(() => {
    const f = () => { let k = ''; for (const s of document.querySelectorAll('main>section')) if (s.getBoundingClientRect().top < innerHeight * .5) k = s.id; set(k) }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [])
  return <nav className={'rail' + (stops.some(s => s[0] === on) ? '' : ' off')} aria-label="Sections">{stops.map(([id, t]) => <a key={id} href={'#' + id} aria-label={t} aria-current={on === id ? 'true' : undefined}><span>{t}</span></a>)}</nav>
}

function Career() {
  const A = doctor.career[0][0], Z = 2026, W = Z - A
  return (
    <ol className="career">{doctor.career.map(([a, b, role, place]) => (
      <li key={a}>
        <strong>{`${a} to ${b}`}</strong>
        <div><i style={{ marginLeft: (a - A) / W * 100 + '%', width: (b - a) / W * 100 + '%' }} aria-hidden="true" /></div>
        <p><b>{place}</b>{role}</p>
      </li>))}
    </ol>
  )
}

const links = [['#newborn', 'Our services'], ['#vaccines', 'Vaccination'], ['#about', 'Meet Dr. Rath'], ['#hours', 'Contact us']]

export default function App() {
  const menu = useRef(null), [why, setWhy] = useState('')
  const wa = doctor.whatsapp && `https://wa.me/${doctor.whatsapp}`
  return (<>
    <Stage />
    <header className="nav">
      <a href="#top" className="brand" aria-label="Kripalu Child Care, home"><Logo /></a>
      <nav aria-label="Main">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
      <details ref={menu}><summary>Menu</summary><div>{links.map(([h, t]) => <a key={h} href={h} onClick={() => { menu.current.open = false }}>{t}</a>)}</div></details>
      <a className="btn" href="#book">Book a visit</a>
    </header>
    <Rail />
    <main>
      <section id="top" className="hero" data-shape="0" data-side="right" data-x="1.42" data-mx=".25" data-size=".8" data-msize=".92" data-field="#4d0c3c" data-glow="#ee2f52" data-edge="#6a1a9c">
        <div className="copy">
          <Tip as="h1">Newborn and child specialist in Bhubaneswar</Tip>
          <div className="who"><b>{doctor.name}</b><span>{doctor.degrees}</span></div>
          <div className="acts"><a className="btn" href="#book">Book a visit</a><a className="btn plain" href={tel}>Call {doctor.phone}</a></div>
        </div>
        <img className="cut" src={doctor.cut} alt={doctor.name} width="456" height="626" />
        <ul className="proof">{doctor.proof.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}</ul>
        <Pulse />
      </section>

      {chapters.map(c => (
        <section key={c.id} id={c.id} className={'chapter ' + (c.side === 'left' ? 'left' : 'right')} data-shape={c.shape} data-side={c.side} data-size="1" data-field={c.field} data-glow={c.glow} data-edge={c.edge} style={{ '--f': c.field }}>
          <div className="copy">
            <Tip>{c.title}</Tip>
            <p>{c.text}</p>
            <ul>{c.list.map(l => <li key={l}>{l}</li>)}</ul>
            <div className="come"><p>{c.come}</p><a href="#book" onClick={() => setWhy(c.title)}>Book for this</a></div>
            {c.id === 'lungs' && <BreathCue />}
          </div>
        </section>
      ))}

      <section className="solid urgent">
        <h2>Go to emergency now, do not wait for an appointment</h2>
        <p>Blue or grey lips, a struggle to breathe, a seizure, a baby who is limp or very hard to wake, or a rash that does not fade when pressed.</p>
        <div className="acts"><a className="btn" href="tel:108">Call 108 for an ambulance</a><a className="btn" href="tel:112">Call 112</a></div>
      </section>

      <section id="vaccines" className="solid vaccines">
        <div className="lead"><Tip>When is the next vaccine?</Tip><p>Enter the date of birth. You get every visit from birth to 16 years, with dates.</p></div>
        <Vaccines onBook={setWhy} />
      </section>

      <section id="about" className="solid about">
        <Portrait />
        <div>
          <Tip>{doctor.name}</Tip>
          <p>{doctor.about}</p>
          <dl>{doctor.facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>

      <section id="career" className="solid path">
        <Tip>Children’s wards since 2008</Tip>
        <Career />
      </section>

      <section id="hours" className="solid when">
        <div className="sign"><Logo /></div>
        <address>{doctor.address.split(', ').slice(0, 2).join(', ')}<br />{doctor.address.split(', ').slice(2).join(', ')}<span>{doctor.landmark}</span></address>
        <div className="reach"><p className="big">{doctor.hours || 'Call or message for today’s timings.'}</p>
          <div className="acts"><a className="btn" href={tel}>Call {doctor.phone}</a>{wa && <a className="btn plain" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}<a className="btn plain" href={doctor.map} target="_blank" rel="noreferrer">Google Maps</a></div></div>
      </section>

      <section className="solid faq">
        <h2>Before you come</h2>
        <div>{faqs.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>

      <section id="book" className="chapter right book" data-shape="5" data-side="right" data-size="1.08" data-field="#4d0c3c" data-glow="#ee5a35" data-edge="#6a1a9c" style={{ '--f': '#4d0c3c' }}>
        <div className="copy"><Tip>Book a visit</Tip><p>Fill this in and send it to the clinic on WhatsApp.</p><Booking why={why} /></div>
      </section>
    </main>
    <div className="dock"><a href={tel}>Call</a>{wa && <a href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}<a href="#book">Book a visit</a></div>
    <footer className="solid">
      <div><Logo /><p>{doctor.name}, {doctor.role.toLowerCase()}</p></div>
      <p>{doctor.address}<br />{doctor.landmark}</p>
      <p><a href={tel}>{doctor.phone}</a><br />Emergency: 108 or 112</p>
      <p className="fine">This website gives general information and does not replace a consultation.</p>
    </footer>
  </>)
}
