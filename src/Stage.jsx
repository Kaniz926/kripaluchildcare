import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { COUNT, DATA } from './shapes.js'
import { calm, PULSE, BREATH } from './time.js'

// Four bead colours for each shape
const COLORS = [
  ['#f0ab80', '#fff6e8', '#3b2117', '#ff7a4d'], // baby: skin, clothes, hair, trim
  ['#e08a62', '#ffcbb0', '#ffcbb0', '#ffcbb0'], // newborn feet
  ['#f5203f', '#ff9f8a', '#6aa6f2', '#6aa6f2'], // heart
  ['#ff6f91', '#d11f55', '#fffdf4', '#fffdf4'], // lungs
  ['#ffcf3d', '#c4501c', '#40190f', '#fff6e0'], // giraffe
  ['#1fd1c1', '#ffffff', '#ffd23f', '#ffd23f'], // stethoscope
]
const TURN = [-.12, 0, -.2, 0, -.5, -.2]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const mix = (a, b, t) => a + (b - a) * t

const HEAD = /* glsl */`
attribute vec4 p0,p1,p2,p3,p4,p5,tone; attribute vec3 seed; attribute vec2 tone2;
uniform float uT,uShape,uBurst,uCalm,uOn; uniform vec3 uCol[24],uRo,uRd; varying vec3 vBead;
vec4 at(int i){return i==0?p0:i==1?p1:i==2?p2:i==3?p3:i==4?p4:p5;}
float toneAt(int i){return i<4?tone[i]:tone2[i-4];}
vec3 colAt(int i){float t=toneAt(i);int k=i*4;return mix(mix(mix(uCol[k],uCol[k+1],clamp(t,0.,1.)),uCol[k+2],clamp(t-1.,0.,1.)),uCol[k+3],clamp(t-2.,0.,1.));}
vec3 live(int i,vec3 p){
  if(uCalm>.5)return p;
  if(i==2){float f=fract(uT*${PULSE.toFixed(3)}+p.y*.045);
    float b=exp(-pow((f-.1)/.055,2.))+.6*exp(-pow((f-.36)/.075,2.));
    float low=(1.-smoothstep(-.6,1.,p.y));p*=1.+b*(.035+.05*low);float a=b*.1*low;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;}
  else if(i==3){float b=.5-.5*cos(uT*${(2 * Math.PI / BREATH).toFixed(4)});float s=smoothstep(.12,.5,abs(p.x));
    p.x*=1.+.1*b*s;p.z*=1.+.16*b*s;p.y-=.12*b*s*(1.-smoothstep(-1.2,.6,p.y));}
  else if(i==0)return p;
  else if(i==1){float s=sign(p.x),a=.2*sin(uT*2.3+s*1.4);p.y+=1.;p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;p.y-=1.;p.z+=.1*sin(uT*4.+p.x*6.)*smoothstep(.75,1.1,p.y);}
  else if(i==4){float n=smoothstep(-.3,1.6,p.y);p.x+=.14*n*sin(uT*1.2);p.z+=.1*n*sin(uT*.8);float l=smoothstep(.95,1.12,-p.x);p.z+=.16*l*sin(uT*3.);}
  else{p.x+=.035*sin(uT*1.2-p.y*1.4)*(1.-smoothstep(-1.,.6,p.y));}
  return p;}
`
const BODY = /* glsl */`
int ia=int(floor(uShape)),ib=min(ia+1,5);float f=uShape-float(ia);
vec4 A=at(ia),B=at(ib);
float k=smoothstep(0.,1.,clamp(f*1.7-seed.x*.45-(.5-A.y*.16)*.25,0.,1.));
vec3 c=mix(live(ia,A.xyz),live(ib,B.xyz),k);float r=mix(ia==0?A.w*uOn:A.w,B.w,k);
float air=sin(k*3.14159)*(1.-uCalm);
float ang=air*(.8+seed.y*1.5);c.xz=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*c.xz;
c+=(vec3(seed.x,seed.y,seed.z)-.5)*air*vec3(2.6,1.6,2.4);r*=1.+air*.5;
c+=normalize(c+vec3(.001))*uBurst*(.35+seed.y*1.6)+(vec3(seed.z,seed.x,seed.y)-.5)*uBurst*1.4;
vec3 q=c-uRo;vec3 off=q-uRd*dot(q,uRd);float d=length(off);float push=exp(-d*d*11.);
c+=(off/(d+.02))*push*.3-uRd*push*.12;
vBead=mix(colAt(ia),colAt(ib),k);
vec3 transformed=position*r+c;`

export default function Stage() {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current, still = calm()
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch { /* colour fields still show */ }

    // Where each section wants the shape
    let stops = []
    const measure = () => {
      stops = [...document.querySelectorAll('[data-shape]')].map(s => {
        const r = s.getBoundingClientRect()
        return { top: r.top + scrollY, shape: +s.dataset.shape, x: +(s.dataset.x || (s.dataset.side === 'left' ? -1 : 1)), mx: +(s.dataset.mx || 0), size: innerWidth < 820 && s.dataset.msize ? +s.dataset.msize : +(s.dataset.size || 1), field: new THREE.Color(s.dataset.field), glow: new THREE.Color(s.dataset.glow), edge: new THREE.Color(s.dataset.edge) }
      })
    }
    const now = { shape: 0, x: 1, mx: 0, size: 1.2, field: new THREE.Color(), glow: new THREE.Color(), edge: new THREE.Color() }, goal = { ...now, field: new THREE.Color(), glow: new THREE.Color(), edge: new THREE.Color() }
    const HUES = ['field', 'glow', 'edge']
    const aim = () => {
      if (!stops.length) return
      const h = innerHeight, y = scrollY
      goal.shape = stops[0].shape; goal.x = stops[0].x; goal.mx = stops[0].mx; goal.size = stops[0].size; HUES.forEach(c => goal[c].copy(stops[0][c]))
      for (let i = 1; i < stops.length; i++) {
        const k = clamp((h * .9 - (stops[i].top - y)) / (h * .8)); if (!k) break
        const e = k * k * (3 - 2 * k)
        goal.shape = mix(goal.shape, stops[i].shape, k); goal.x = mix(goal.x, stops[i].x, e); goal.mx = mix(goal.mx, stops[i].mx, e)
        goal.size = mix(goal.size, stops[i].size, e); HUES.forEach(c => goal[c].lerp(stops[i][c], e))
      }
    }
    measure(); aim(); Object.assign(now, { shape: goal.shape, x: goal.x, mx: goal.mx, size: goal.size }); HUES.forEach(c => now[c].copy(goal[c]))
    const paint = (t = 0) => { const c = '#' + now.field.getHexString(); const r = document.documentElement.style
      const wide = innerWidth >= 820
      const dx = still ? 0 : Math.sin(t * .35) * 5, dy = still ? 0 : Math.cos(t * .28) * 6, H = k => '#' + now[k].getHexString()
      el.style.backgroundColor = c
      el.style.backgroundImage = `radial-gradient(circle at ${wide ? 50 + Math.min(1.12, now.x) * 25 + dx : 50 + dx}% ${wide ? 52 + dy : 26 + dy / 2}% in oklab, ${H('glow')}, transparent ${wide ? 40 : 36}vmax), radial-gradient(circle at ${wide ? 50 - now.x * 52 : 100 - dx}% ${wide ? 104 - dy : 0}% in oklab, ${H('edge')}, transparent ${wide ? 62 : 44}vmax)`
      r.setProperty('--live', c) }
    paint()

    let raf, W = 1, H = 1, draw = () => {}
    const ptr = new THREE.Vector2(9, 9), soft = new THREE.Vector2(0, 0)
    let burst = still ? 0 : 2.4, // the beads fly in and build the baby on arrival
       dead = []
    if (renderer) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); el.append(renderer.domElement)
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.z = 9
      const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture
      scene.environment = env; scene.environmentIntensity = .62
      const sun = new THREE.DirectionalLight('#fff4e6', 2.9); sun.position.set(-3, 5, 5); scene.add(sun)
      const rim = new THREE.DirectionalLight('#ffd9ec', 2.6); rim.position.set(4, -1, -3); scene.add(rim)

      const raw = new Int16Array(Uint8Array.from(atob(DATA), c => c.charCodeAt(0)).buffer)
      const g = new THREE.InstancedBufferGeometry(), ball = new THREE.SphereGeometry(1, 10, 8)
      g.setAttribute('position', ball.attributes.position); g.setAttribute('normal', ball.attributes.normal); g.setIndex(ball.index); g.instanceCount = COUNT
      const tone = new Float32Array(COUNT * 4), seed = new Float32Array(COUNT * 3), tone2 = new Float32Array(COUNT * 2)
      for (let s = 1; s < 6; s++) {
        const a = new Float32Array(COUNT * 4)
        for (let i = 0; i < COUNT; i++) {
          const o = ((s - 1) * COUNT + i) * 5
          a[i * 4] = raw[o] / 12000; a[i * 4 + 1] = raw[o + 1] / 12000; a[i * 4 + 2] = raw[o + 2] / 12000; a[i * 4 + 3] = raw[o + 3] / 200000
          if (s < 4) tone[i * 4 + s] = raw[o + 4] / 10000; else tone2[i * 2 + s - 4] = raw[o + 4] / 10000
        }
        g.setAttribute('p' + s, new THREE.InstancedBufferAttribute(a, 4))
      }
      const p0 = new Float32Array(COUNT * 4); g.setAttribute('p0', new THREE.InstancedBufferAttribute(p0, 4)) // filled from the baby once it has loaded
      for (let i = 0; i < COUNT; i++) for (let j = 0; j < 3; j++) seed[i * 3 + j] = Math.random()
      g.setAttribute('tone', new THREE.InstancedBufferAttribute(tone, 4)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3)); g.setAttribute('tone2', new THREE.InstancedBufferAttribute(tone2, 2))

      const u = { uT: { value: 0 }, uShape: { value: 0 }, uBurst: { value: 0 }, uCalm: { value: still ? 1 : 0 }, uOn: { value: 0 }, uCol: { value: COLORS.flat().map(c => new THREE.Color(c)) }, uRo: { value: new THREE.Vector3(0, 0, 99) }, uRd: { value: new THREE.Vector3(1, 0, 0) } }
      const mat = new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .5, clearcoatRoughness: .25 })
      mat.onBeforeCompile = s => {
        Object.assign(s.uniforms, u)
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', BODY)
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBead;').replace('#include <color_fragment>', 'diffuseColor.rgb=vBead;')
      }
      const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh)

      // A loose bracelet of beads circling the shape, and a few drifting in front and behind
      const LOOSE = 150, RING = 96, extra = new THREE.InstancedMesh(ball, new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: .6 }), LOOSE)
      const lm = new THREE.Matrix4(), lp = new THREE.Vector3(), lq = new THREE.Quaternion(), ls = new THREE.Vector3(), tilt = new THREE.Euler(.34, 0, -.3), rnd = Array.from({ length: LOOSE }, () => [Math.random(), Math.random(), Math.random(), Math.random()])
      const pale = new THREE.Color('#ff6f8f'), gold = new THREE.Color('#ffc83d'), tint = new THREE.Color(); extra.frustumCulled = false; scene.add(extra)
      const loose = (t, wide, vw, vh, show) => { // while the baby shows, nothing floats in front of it
        const k = mesh.scale.x
        for (let i = 0; i < LOOSE; i++) {
          const [a, b, c, d] = rnd[i]
          if (i < RING) {
            const an = i / RING * 6.2832 + t * .16, r = 1.86 + (a - .5) * .14
            lp.set(Math.cos(an) * r, (b - .5) * .12 + Math.sin(an * 3 + t) * .05, Math.sin(an) * r).applyEuler(tilt).multiplyScalar(k).add(mesh.position)
            ls.setScalar((.018 + c * .03) * k * (lp.z > -.2 ? 1 - show : 1))
          } else {
            lp.set(mesh.position.x + (a - .5) * vw * (wide ? .56 : 1) + Math.sin(t * .2 + d * 9) * .2 + soft.x * c * .3, ((b + t * .008 * (1 + d) + scrollY / innerHeight * .12 * (1 + c)) % 1 - .5) * vh * (wide ? 1.5 : .5) + (wide ? 0 : vh * .25), -2.5 + c * mix(4, 1.3, show))
            ls.setScalar(.012 + d * d * .05)
          }
          extra.setMatrixAt(i, lm.compose(lp, lq, ls)); extra.setColorAt(i, tint.copy(i % 3 ? now.edge : i % 2 ? gold : pale))
        }
        extra.instanceMatrix.needsUpdate = true; extra.instanceColor.needsUpdate = true
      }
      // Soft shadow that grounds the shape
      const sc = document.createElement('canvas'); sc.width = sc.height = 128
      const sx = sc.getContext('2d'), sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); sg.addColorStop(0, 'rgba(18,48,100,.38)'); sg.addColorStop(.5, 'rgba(18,48,100,.13)'); sg.addColorStop(1, 'rgba(18,48,100,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128)
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); scene.add(shade)
      // The baby: a smooth model in its own scene with its own lights. On scroll it dissolves into the beads.
      let baby, gone = false, born = 0; const look = { x: 0, y: 0 }, room = new THREE.Scene(), holder = new THREE.Group(), lamps = new THREE.Group()
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.ShadowMaterial({ color: '#0b3b3c', opacity: .17 })), skins = new Set()
      import('./baby.js').then(({ makeBaby }) => {
        if (gone) return
        const b = makeBaby(), S = 1.06
        room.environment = env; room.environmentIntensity = .55; room.add(holder, lamps)
        const key = new THREE.DirectionalLight('#fff1df', 1.75), back = new THREE.DirectionalLight('#ffe1c4', 1.5), fill = new THREE.DirectionalLight('#d8fff2', .5)
        key.position.set(-2.6, 4.6, 4.2); back.position.set(3.4, 2.4, -3); fill.position.set(3, .6, 4); [key, back, fill].forEach(l => lamps.add(l, l.target))
        key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -2.6 }); Object.assign(key.shadow, { radius: 9, normalBias: .02, intensity: .62 })
        renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
        const seat = new THREE.Group(); seat.scale.setScalar(S); seat.position.y = -.86; seat.rotation.x = .1; holder.add(seat); seat.add(b.root, floor); b.root.scale.x = -1 // mirrored: waves with the hand the doctor doesn't cover
        floor.rotation.x = -Math.PI / 2; floor.position.y = -.7; floor.receiveShadow = true
        b.root.traverse(o => { if (o.material) { o.material.alphaHash = true; skins.add(o.material) } })

        // Scatter the first shape's beads over the baby's surface, so it is the baby itself that comes apart
        holder.updateMatrixWorld(true)
        const tones = new Map(b.parts), tri = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); let sum = 0
        b.root.traverse(o => {
          if (!o.isMesh || o.isInstancedMesh || !tones.has(o.material)) return
          const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, w = tones.get(o.material) === 3 ? 1.6 : 1
          for (let i = 0; i < n; i += 3) {
            const [d, e, f] = [0, 1, 2].map(j => I ? I.getX(i + j) : i + j)
            A.fromBufferAttribute(P, d).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(P, e).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(P, f).applyMatrix4(o.matrixWorld)
            const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = C.x - A.x, vy = C.y - A.y, vz = C.z - A.z
            sum += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * w; tri.push([sum, tones.get(o.material), A.x, A.y, A.z, ux, uy, uz, vx, vy, vz])
          }
        })
        const HAIR = 1500, m = new THREE.Matrix4()
        for (let i = 0, k = 0; i < COUNT; i++) {
          if (i < HAIR) { b.hair.getMatrixAt(i * 6 % b.hair.count, m); A.set(0, .6, 0).applyMatrix4(m.premultiply(b.hair.matrixWorld)); tone[i * 4] = 2 }
          else {
            const at = (i - HAIR + Math.random()) / (COUNT - HAIR) * sum; while (k < tri.length - 1 && tri[k][0] < at) k++
            const T = tri[k]; let r = Math.random(), s = Math.random(); if (r + s > 1) { r = 1 - r; s = 1 - s }
            A.set(T[2] + T[5] * r + T[8] * s, T[3] + T[6] * r + T[9] * s, T[4] + T[7] * r + T[10] * s); tone[i * 4] = T[1]
          }
          p0[i * 4] = A.x; p0[i * 4 + 1] = A.y; p0[i * 4 + 2] = A.z; p0[i * 4 + 3] = .026 + Math.random() * .012
        }
        g.attributes.p0.needsUpdate = g.attributes.tone.needsUpdate = true
        if (!still && now.shape < .5) burst = 2.4
        baby = b
      }).catch(() => {})
      const ray = new THREE.Raycaster(), inv = new THREE.Matrix4()
      draw = t => {
        const vh = 4.823, vw = vh * W / H, wide = W >= 820
        u.uT.value = still ? 0 : t; u.uShape.value = clamp(now.shape, 0, 4.9999); u.uBurst.value = burst
        const fit = wide ? Math.min(1, vw * .5 / 2.9) : Math.min(.62, vw * .8 / 2.6)
        mesh.scale.setScalar(fit * now.size)
        mesh.position.set(wide ? now.x * vw * .235 : now.mx * vw, wide ? -.05 : vh * .215 + scrollY / H * vh * (1 - ease(.45, 1, now.shape)), 0) // on phones the baby scrolls away with the doctor, so it never sits behind the text
        const i = Math.floor(u.uShape.value), f = u.uShape.value - i
        mesh.rotation.set(-soft.y * .22, mix(TURN[i], TURN[i + 1] ?? 0, f) + soft.x * .5 + (still ? 0 : Math.sin(t * .45) * .22), 0)
        const show = baby ? (1 - ease(.02, .2, now.shape)) * (1 - ease(.3, .55, burst)) : 0
        u.uOn.value = baby ? 1 - ease(.5, 1, show) : 0; shade.material.opacity = baby || now.shape > .5 ? 1 - show : 0
        loose(still ? 0 : t, wide, vw, vh, show)
        shade.position.set(mesh.position.x, mesh.position.y - 1.78 * mesh.scale.y, -.9); shade.scale.set(3.3 * mesh.scale.x, .5 * mesh.scale.x, 1)
        mesh.updateMatrixWorld()
        ray.setFromCamera(ptr, cam); inv.copy(mesh.matrixWorld).invert()
        u.uRo.value.copy(ray.ray.origin).applyMatrix4(inv); u.uRd.value.copy(ray.ray.direction).transformDirection(inv)
        renderer.render(scene, cam)
        if (show > .004) {
          if (!born) born = t // the first thing it does is wave
          look.x = -soft.x; look.y = soft.y; baby.pose(still ? 0 : t - born, look)
          holder.position.copy(mesh.position); holder.scale.copy(mesh.scale); holder.rotation.set(0, mesh.rotation.y * .6, 0); lamps.position.copy(mesh.position); lamps.scale.copy(mesh.scale)
          skins.forEach(m => { m.opacity = show }); floor.material.opacity = .17 * show
          renderer.autoClear = false; renderer.render(room, cam); renderer.autoClear = true
        }
      }
      var size = () => { W = el.clientWidth; H = el.clientHeight; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix() }
      size(); dead.push(() => { gone = true; room.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); o.shadow?.dispose() }); g.dispose(); extra.material.dispose(); extra.dispose(); shade.geometry.dispose(); shade.material.map.dispose(); shade.material.dispose(); ball.dispose(); mat.dispose(); env.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove() })
    }

    const cover = () => [...document.querySelectorAll('.solid')].some(s => { const r = s.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight })
    let last = performance.now(), hold = false, n = 0
    const loop = ms => {
      raf = requestAnimationFrame(loop)
      const dt = clamp((ms - last) / 1000, 0, .05); last = ms
      if (n++ % 6 === 0) hold = cover()
      aim(); const e = still ? 1 : 1 - Math.exp(-dt * 7)
      if (hold) { Object.assign(now, { shape: goal.shape, x: goal.x, mx: goal.mx, size: goal.size }); HUES.forEach(c => now[c].copy(goal[c])); paint(); return }
      now.shape = mix(now.shape, goal.shape, e); now.x = mix(now.x, goal.x, e); now.mx = mix(now.mx, goal.mx, e); now.size = mix(now.size, goal.size, e); HUES.forEach(c => now[c].lerp(goal[c], e))
      soft.x = mix(soft.x, ptr.x > 5 ? 0 : ptr.x, e * .5); soft.y = mix(soft.y, ptr.y > 5 ? 0 : ptr.y, e * .5)
      burst *= Math.exp(-dt * 2.3); if (burst < .002) burst = 0
      paint(ms / 1000); draw(ms / 1000)
    }
    raf = requestAnimationFrame(loop)
    if (import.meta.env.MODE === 'test') window.film = { stop: () => cancelAnimationFrame(raf), shot: (t, b, y) => { scrollTo(0, y); aim(); Object.assign(now, { shape: goal.shape, x: goal.x, mx: goal.mx, size: goal.size }); HUES.forEach(c => now[c].copy(goal[c])); burst = b; paint(t); draw(t); return now.shape } }

    const move = e => { if (e.pointerType === 'mouse') ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2) }
    const leave = () => ptr.set(9, 9)
    const tap = e => { if (!still && now.shape > .5 && e.target.closest?.('[data-shape]') && !e.target.closest('a,button,input,textarea,form,p,h1,h2,ul')) burst = Math.min(1, burst + .7) }
    const re = () => { size?.(); measure() }
    const ro = new ResizeObserver(re); ro.observe(document.body)
    addEventListener('pointermove', move); document.addEventListener('pointerleave', leave); addEventListener('click', tap); addEventListener('resize', re)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); removeEventListener('click', tap); removeEventListener('resize', re); dead.forEach(f => f()) }
  }, [])
  return <div className="stage" ref={box} aria-hidden="true" />
}
