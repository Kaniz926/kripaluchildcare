import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { COUNT, DATA } from './shapes.js'
import { calm, PULSE, BREATH } from './time.js'

// Five bead colours for each shape
const COLORS = [
  ['#d8986a', '#ee7f74', '#2a1512', '#e01b45', '#ffffff'], // sitting infant: skin, blush, hair and eyes, heart, onesie
  ['#e08a62', '#ffcbb0', '#ffcbb0', '#ffcbb0', '#ffcbb0'], // newborn feet
  ['#f5203f', '#ff9f8a', '#c3e6ff', '#c3e6ff', '#c3e6ff'], // heart
  ['#ff6f91', '#d11f55', '#fffdf4', '#fffdf4', '#fffdf4'], // lungs
  ['#ffcf3d', '#c4501c', '#40190f', '#fff6e0', '#fff6e0'], // giraffe
  ['#1fd1c1', '#ffffff', '#ffd23f', '#ffd23f', '#ffd23f'], // stethoscope
]
const TURN = [-.12, 0, -.2, 0, -.5, -.2]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t

const HEAD = /* glsl */`
attribute vec4 p0,p1,p2,p3,p4,p5,tone; attribute vec3 seed; attribute vec2 tone2;
uniform float uT,uShape,uBurst,uCalm; uniform vec3 uCol[30],uRo,uRd; varying vec3 vBead;
vec4 at(int i){return i==0?p0:i==1?p1:i==2?p2:i==3?p3:i==4?p4:p5;}
float toneAt(int i){return i<4?tone[i]:tone2[i-4];}
vec3 colAt(int i){float t=toneAt(i);int k=i*5;return mix(mix(mix(mix(uCol[k],uCol[k+1],clamp(t,0.,1.)),uCol[k+2],clamp(t-1.,0.,1.)),uCol[k+3],clamp(t-2.,0.,1.)),uCol[k+4],clamp(t-3.,0.,1.));}
vec3 live(int i,vec3 p){
  if(uCalm>.5)return p;
  if(i==2){float f=fract(uT*${PULSE.toFixed(3)}+p.y*.045);
    float b=exp(-pow((f-.1)/.055,2.))+.6*exp(-pow((f-.36)/.075,2.));
    float low=(1.-smoothstep(-.6,1.,p.y));p*=1.+b*(.035+.05*low);float a=b*.1*low;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;}
  else if(i==3){float b=.5-.5*cos(uT*${(2 * Math.PI / BREATH).toFixed(4)});float s=smoothstep(.12,.5,abs(p.x));
    p.x*=1.+.1*b*s;p.z*=1.+.16*b*s;p.y-=.12*b*s*(1.-smoothstep(-1.2,.6,p.y));}
  else if(i==0){float w=smoothstep(.86,1.02,-p.x),a=sin(uT*5.)*.32*w*smoothstep(-.3,.3,sin(uT*.9));vec2 o=vec2(-.8,.02);p.xy=o+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xy-o);
    float h=.07*sin(uT*1.1)*smoothstep(0.,.4,p.y);p.xy=mat2(cos(h),sin(h),-sin(h),cos(h))*p.xy;p.z*=1.+.03*sin(uT*2.)*(1.-smoothstep(-.4,.2,p.y));}
  else if(i==1){float s=sign(p.x),a=.2*sin(uT*2.3+s*1.4);p.y+=1.;p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;p.y-=1.;p.z+=.1*sin(uT*4.+p.x*6.)*smoothstep(.75,1.1,p.y);}
  else if(i==4){float n=smoothstep(-.3,1.6,p.y);p.x+=.14*n*sin(uT*1.2);p.z+=.1*n*sin(uT*.8);float l=smoothstep(.95,1.12,-p.x);p.z+=.16*l*sin(uT*3.);}
  else{p.x+=.035*sin(uT*1.2-p.y*1.4)*(1.-smoothstep(-1.,.6,p.y));}
  return p;}
`
const BODY = /* glsl */`
int ia=int(floor(uShape)),ib=min(ia+1,5);float f=uShape-float(ia);
vec4 A=at(ia),B=at(ib);
float k=smoothstep(0.,1.,clamp(f*1.7-seed.x*.45-(.5-A.y*.16)*.25,0.,1.));
vec3 c=mix(live(ia,A.xyz),live(ib,B.xyz),k);float r=mix(A.w,B.w,k);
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
      const l = .2126 * now.field.r + .7152 * now.field.g + .0722 * now.field.b, wide = innerWidth >= 820
      const dx = still ? 0 : Math.sin(t * .35) * 5, dy = still ? 0 : Math.cos(t * .28) * 6, H = k => '#' + now[k].getHexString()
      el.style.backgroundColor = c
      el.style.backgroundImage = `radial-gradient(circle at ${wide ? 50 + Math.min(1.12, now.x) * 25 + dx : 50 + dx}% ${wide ? 52 + dy : 26 + dy / 2}% in oklab, ${H('glow')}, transparent ${wide ? 40 : 36}vmax), radial-gradient(circle at ${wide ? 50 - now.x * 52 : 100 - dx}% ${wide ? 104 - dy : 0}% in oklab, ${H('edge')}, transparent ${wide ? 62 : 44}vmax)`
      r.setProperty('--live', c); r.setProperty('--fg', l < .2 ? '#fff' : '#3a0b2b') }
    paint()

    let raf, W = 1, H = 1, draw = () => {}
    const ptr = new THREE.Vector2(9, 9), soft = new THREE.Vector2(0, 0)
    let burst = still ? 0 : 2.4, // the beads fly in and build the infant on arrival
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
      for (let s = 0; s < 6; s++) {
        const a = new Float32Array(COUNT * 4)
        for (let i = 0; i < COUNT; i++) {
          const o = (s * COUNT + i) * 5
          a[i * 4] = raw[o] / 12000; a[i * 4 + 1] = raw[o + 1] / 12000; a[i * 4 + 2] = raw[o + 2] / 12000; a[i * 4 + 3] = raw[o + 3] / 200000
          if (s < 4) tone[i * 4 + s] = raw[o + 4] / 8000; else tone2[i * 2 + s - 4] = raw[o + 4] / 8000
        }
        g.setAttribute('p' + s, new THREE.InstancedBufferAttribute(a, 4))
      }
      for (let i = 0; i < COUNT; i++) for (let j = 0; j < 3; j++) seed[i * 3 + j] = Math.random()
      g.setAttribute('tone', new THREE.InstancedBufferAttribute(tone, 4)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3)); g.setAttribute('tone2', new THREE.InstancedBufferAttribute(tone2, 2))

      const u = { uT: { value: 0 }, uShape: { value: 0 }, uBurst: { value: 0 }, uCalm: { value: still ? 1 : 0 }, uCol: { value: COLORS.flat().map(c => new THREE.Color(c)) }, uRo: { value: new THREE.Vector3(0, 0, 99) }, uRd: { value: new THREE.Vector3(1, 0, 0) } }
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
      const pale = new THREE.Color('#fff3df'), gold = new THREE.Color('#ffc83d'), tint = new THREE.Color(); extra.frustumCulled = false; scene.add(extra)
      const loose = (t, wide, vw, vh) => {
        const k = mesh.scale.x
        for (let i = 0; i < LOOSE; i++) {
          const [a, b, c, d] = rnd[i]
          if (i < RING) {
            const an = i / RING * 6.2832 + t * .16, r = 1.86 + (a - .5) * .14
            lp.set(Math.cos(an) * r, (b - .5) * .12 + Math.sin(an * 3 + t) * .05, Math.sin(an) * r).applyEuler(tilt).multiplyScalar(k).add(mesh.position)
            ls.setScalar((.018 + c * .03) * k * clamp(now.shape * 1.5)) // the bracelet appears after the first screen, so the infant stays clear
          } else {
            lp.set(mesh.position.x + (a - .5) * vw * (wide ? .56 : 1) + Math.sin(t * .2 + d * 9) * .2 + soft.x * c * .3, ((b + t * .008 * (1 + d) + scrollY / innerHeight * .12 * (1 + c)) % 1 - .5) * vh * (wide ? 1.5 : .5) + (wide ? 0 : vh * .25), -2.5 + c * 4)
            ls.setScalar(.012 + d * d * .05)
          }
          extra.setMatrixAt(i, lm.compose(lp, lq, ls)); extra.setColorAt(i, tint.copy(i % 3 ? now.glow : i % 2 ? gold : pale).lerp(pale, i % 3 ? .35 : 0))
        }
        extra.instanceMatrix.needsUpdate = true; extra.instanceColor.needsUpdate = true
      }
      // Soft shadow that grounds the shape
      const sc = document.createElement('canvas'); sc.width = sc.height = 128
      const sx = sc.getContext('2d'), sg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); sg.addColorStop(0, 'rgba(0,0,0,.75)'); sg.addColorStop(.5, 'rgba(0,0,0,.28)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128)
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); scene.add(shade)
      const ray = new THREE.Raycaster(), inv = new THREE.Matrix4()
      draw = t => {
        const vh = 4.823, vw = vh * W / H, wide = W >= 820
        u.uT.value = still ? 0 : t; u.uShape.value = clamp(now.shape, 0, 4.9999); u.uBurst.value = burst
        const fit = wide ? Math.min(1, vw * .5 / 2.9) : Math.min(.62, vw * .8 / 2.6)
        mesh.scale.setScalar(fit * now.size)
        mesh.position.set(wide ? now.x * vw * .235 : now.mx * vw, wide ? -.05 : vh * .215, 0)
        const i = Math.floor(u.uShape.value), f = u.uShape.value - i
        mesh.rotation.set(-soft.y * .22, mix(TURN[i], TURN[i + 1] ?? 0, f) + soft.x * .5 + (still ? 0 : Math.sin(t * .45) * .22), 0)
        shade.position.set(mesh.position.x, mesh.position.y - 1.78 * mesh.scale.y, -.9); shade.scale.set(3.3 * mesh.scale.x, .5 * mesh.scale.x, 1)
        loose(still ? 0 : t, wide, vw, vh)
        mesh.updateMatrixWorld()
        ray.setFromCamera(ptr, cam); inv.copy(mesh.matrixWorld).invert()
        u.uRo.value.copy(ray.ray.origin).applyMatrix4(inv); u.uRd.value.copy(ray.ray.direction).transformDirection(inv)
        renderer.render(scene, cam)
      }
      var size = () => { W = el.clientWidth; H = el.clientHeight; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix() }
      size(); dead.push(() => { g.dispose(); extra.material.dispose(); extra.dispose(); shade.geometry.dispose(); shade.material.map.dispose(); shade.material.dispose(); ball.dispose(); mat.dispose(); env.dispose(); pm.dispose(); renderer.dispose(); renderer.domElement.remove() })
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

    const move = e => { if (e.pointerType === 'mouse') ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2) }
    const leave = () => ptr.set(9, 9)
    const tap = e => { if (!still && e.target.closest?.('[data-shape]') && !e.target.closest('a,button,input,textarea,form,p,h1,h2,ul')) burst = Math.min(1, burst + .7) }
    const re = () => { size?.(); measure() }
    const ro = new ResizeObserver(re); ro.observe(document.body)
    addEventListener('pointermove', move); document.addEventListener('pointerleave', leave); addEventListener('click', tap); addEventListener('resize', re)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); removeEventListener('click', tap); removeEventListener('resize', re); dead.forEach(f => f()) }
  }, [])
  return <div className="stage" ref={box} aria-hidden="true" />
}
