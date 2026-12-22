import { useRef } from 'react'
import { doctor } from './doctor.js'
import { calm } from './time.js'

// The doctor's photo with paper-cut nursery toys floating in front. The layers turn with the pointer.
export default function Portrait() {
  const r = useRef(null)
  const move = e => { if (calm() || e.pointerType !== 'mouse') return; const b = r.current.getBoundingClientRect(); r.current.style.setProperty('--x', (e.clientX - b.left) / b.width - .5); r.current.style.setProperty('--y', (e.clientY - b.top) / b.height - .5) }
  const back = () => { r.current.style.setProperty('--x', 0); r.current.style.setProperty('--y', 0) }
  return (
    <figure className="portrait" ref={r} onPointerMove={move} onPointerLeave={back}>
      <div>
        <span className="back" />
        <img src={doctor.photo} alt={doctor.name} />
        <svg viewBox="0 0 400 480" aria-hidden="true">
          <g className="sway" style={{ '--o': '372px 0px', '--d': '-1.6s' }}><path d="M372-20v52" stroke="#c8163f" strokeWidth="3" /><path d="m372 26 17 35 39 5-28 27 7 39-35-19-35 19 7-39-28-27 39-5Z" fill="#ffd23f" /><path d="m372 26 17 35 39 5-28 27 7 39-35-19Z" fill="#ffb021" /></g>
          <g className="sway" style={{ '--o': '20px 420px', '--d': '-.8s' }}><path d="M22 470c-60-38-62-68-55-84 10-23 44-23 55 2 11-25 45-25 55-2 7 16 5 46-55 84Z" fill="#f5203f" /><path d="M22 470v-82c11-25 45-25 55-2 7 16 5 46-55 84Z" fill="#c8163f" /></g>
          <g className="sway" style={{ '--o': '360px 430px', '--d': '-2.3s' }}><path d="M298 478a30 30 0 0 1 4-59 45 45 0 0 1 84-6 34 34 0 0 1 14 65Z" fill="#a5e6ff" /><path d="M298 478a30 30 0 0 1-24-19h148a34 34 0 0 1-22 19Z" fill="#62c9f7" /></g>
        </svg>
      </div>
    </figure>
  )
}
