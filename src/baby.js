import * as THREE from 'three'
import M from './babyMesh.js'
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer
const V = (x, y, z) => new THREE.Vector3(x, y, z)
function geo(m) {
  const g = new THREE.BufferGeometry(), p = new Int16Array(bytes(m.p)), P = new Float32Array(p.length), c = new Uint8Array(bytes(m.c)), C = new Float32Array(c.length), k = new THREE.Color()
  for (let i = 0; i < p.length; i++) P[i] = p[i] / 16000
  for (let i = 0; i < c.length; i += 3) { k.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace); k.toArray(C, i) }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.n)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i)), 1)); return g
}
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const win = (t, a, b, e = .45) => smooth(a, a + e, t) * (1 - smooth(b - e, b, t))
export const LOOP = 9

export function makeBaby({ cloth = '#f3ede2', trim = '#ff9a4d', heart = '#e01b45' } = {}) {
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .52, sheen: .7, sheenRoughness: .45, sheenColor: new THREE.Color('#ff9f7a'), clearcoat: .08, clearcoatRoughness: .6 })
  const fabric = new THREE.MeshPhysicalMaterial({ color: cloth, roughness: .92, sheen: 1, sheenRoughness: .6, sheenColor: new THREE.Color('#fff2dc') })
  const band = new THREE.MeshPhysicalMaterial({ color: trim, roughness: .85, sheen: .8, sheenColor: new THREE.Color('#ffd9b0') })
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o }
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o }
  const G = {}; for (const k of ['head', 'torso', 'upper', 'fore', 'thigh', 'shin']) G[k] = geo(M[k])
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(mesh(G.torso, fabric))
  const collar = mesh(new THREE.TorusGeometry(.285, .05, 14, 48), band); collar.rotation.x = Math.PI / 2 - .12; body.add(at(collar, 0, .43, .03))
  const hs = new THREE.Shape(); hs.moveTo(0, -.16); hs.bezierCurveTo(-.2, -.02, -.19, .13, -.09, .13); hs.bezierCurveTo(-.03, .13, 0, .09, 0, .06); hs.bezierCurveTo(0, .09, .03, .13, .09, .13); hs.bezierCurveTo(.19, .13, .2, -.02, 0, -.16)
  const hg = new THREE.ExtrudeGeometry(hs, { depth: .012, bevelEnabled: true, bevelSize: .016, bevelThickness: .02, bevelSegments: 5, curveSegments: 24 })
  const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) hp.setZ(i, hp.getZ(i) - hp.getX(i) ** 2 * 1.1 - hp.getY(i) ** 2 * .5)
  hg.computeVertexNormals(); const hm = mesh(hg, new THREE.MeshPhysicalMaterial({ color: heart, roughness: .6, sheen: .6, sheenColor: new THREE.Color('#ff9fb0') })); hm.rotation.x = -.2; body.add(at(hm, 0, -.01, .5))

  // Head
  const head = new THREE.Group(); body.add(at(head, 0, .43, .03)); head.add(mesh(G.head, skin))
  const iris = document.createElement('canvas'); iris.width = iris.height = 256; const x = iris.getContext('2d')
  x.fillStyle = '#fffdf9'; x.fillRect(0, 0, 256, 256)
  const disc = (cx, cy, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() }
  const ig = x.createRadialGradient(128, 150, 10, 128, 128, 92); ig.addColorStop(0, '#9a5a2c'); ig.addColorStop(.6, '#5a2d14'); ig.addColorStop(1, '#251008')
  disc(128, 128, 92, ig); disc(128, 128, 52, '#120805'); disc(158, 92, 25, '#fff'); disc(98, 164, 11, 'rgba(255,255,255,.75)')
  const tex = new THREE.CanvasTexture(iris); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  const eg = new THREE.SphereGeometry(.185, 48, 36), ep = eg.attributes.position, uv = eg.attributes.uv
  for (let i = 0; i < ep.count; i++) ep.getZ(i) > 0 ? uv.setXY(i, .5 + ep.getX(i) / .3, .5 + ep.getY(i) / .3) : uv.setXY(i, 0, 0)
  const eye = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .08, clearcoat: 1, clearcoatRoughness: .03 }), lidM = new THREE.MeshPhysicalMaterial({ color: '#dc9c71', roughness: .55, sheen: .6, sheenColor: new THREE.Color('#ff9f7a'), side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: '#2a1610', roughness: .8 })
  const browM = new THREE.MeshStandardMaterial({ color: '#6b4230', roughness: .9 })
  const eyes = [], sock = [], lids = [], lows = [], brows = []
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); head.add(at(g, s * .295, .725, .535)); sock.push(g); g.rotation.y = s * .2; g.scale.set(1, 1.08, 1)
    const e = mesh(eg, eye); e.castShadow = false; g.add(e); eyes.push(e)
    const up = new THREE.Group(); up.add(mesh(new THREE.SphereGeometry(.196, 40, 20, 0, 6.2832, 0, Math.PI / 2), lidM))
    const lash = new THREE.Mesh(new THREE.TorusGeometry(.197, .0085, 8, 40, Math.PI * .72), dark); lash.rotation.set(Math.PI / 2, 0, Math.PI * .14); up.add(lash); g.add(up); lids.push(up)
    const lo = mesh(new THREE.SphereGeometry(.193, 40, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2), lidM); g.add(lo); lows.push(lo)
    const c = new THREE.CatmullRomCurve3([V(-.09, -.008, -.012), V(-.03, .014, .008), V(.03, .014, .008), V(.09, -.008, -.018)]), b = new THREE.Mesh(new THREE.TubeGeometry(c, 24, .021, 10), browM); b.scale.z = .7; head.add(at(b, s * .3, .985, .675)); b.rotation.set(-.32, s * .3, -s * .07); brows.push(b)
  }
  const tongue = mesh(new THREE.SphereGeometry(.12, 28, 20), new THREE.MeshPhysicalMaterial({ color: '#f0808a', roughness: .35, clearcoat: .5 })); tongue.scale.set(1, .5, .8); head.add(at(tongue, 0, .235, .575))
  const hd = Float32Array.from(new Int16Array(bytes(M.hair)), v => v / 16000), n = hd.length / 7, sg = new THREE.ConeGeometry(.0075, 1, 5, 1); sg.translate(0, .5, 0)
  const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, sp.getZ(i) - sp.getY(i) ** 2 * .0)
  const hair = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ roughness: .55 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color()
  for (let i = 0; i < n; i++) { const o = i * 7; q.setFromUnitVectors(V(0, 1, 0), V(hd[o + 3], hd[o + 4], hd[o + 5])); const l = hd[o + 6]; hair.setMatrixAt(i, m4.compose(V(hd[o], hd[o + 1], hd[o + 2]), q, V(1, l, 1))); hair.setColorAt(i, col.set('#3b2117').offsetHSL(0, 0, ((i * 37) % 100 / 100 - .5) * .09)) }
  hair.castShadow = true; head.add(hair)
  const curls = new THREE.Group(); head.add(at(curls, .06, 1.6, .02))
  for (const [turn, k] of [[-.3, 1], [1.7, .62], [3.6, .7]]) {
    const c = new THREE.CatmullRomCurve3([V(0, -.03, 0), V(.005, .08, .01), V(.055, .165, .02), V(.13, .17, .03), V(.155, .115, .035), V(.12, .085, .035)]), g = new THREE.TubeGeometry(c, 40, .034, 12), p = g.attributes.position
    for (let i = 0; i <= 40; i++) { const o = c.getPointAt(i / 40), f = 1 - .82 * (i / 40) ** 1.5; for (let j = 0; j <= 12; j++) { const z = i * 13 + j; p.setXYZ(z, o.x + (p.getX(z) - o.x) * f, o.y + (p.getY(z) - o.y) * f, o.z + (p.getZ(z) - o.z) * f) } }
    g.computeVertexNormals(); const t = mesh(g, new THREE.MeshStandardMaterial({ color: '#3b2117', roughness: .45 })); t.rotation.y = turn; t.scale.setScalar(k); curls.add(t)
  }

  // Arms and legs
  const arms = [], legs = []
  for (const s of [-1, 1]) {
    const a = new THREE.Group(), e = new THREE.Group(); a.rotation.order = 'YXZ'; body.add(at(a, s * .43, .3, .03)); a.add(mesh(G.upper, fabric))
    const cuff = mesh(new THREE.TorusGeometry(.142, .034, 12, 36), band); cuff.rotation.x = Math.PI / 2; a.add(at(cuff, 0, -.37, 0))
    a.add(at(e, 0, -.38, 0)); const f = mesh(G.fore, skin); f.scale.x = -s; if (s > 0) { f.material = skin.clone(); f.material.side = THREE.DoubleSide } e.add(f); arms.push({ s, a, e, f })
    const l = new THREE.Group(), k = new THREE.Group(); l.rotation.order = 'YXZ'; root.add(at(l, s * .27, -.44, .16)); l.add(mesh(G.thigh, fabric))
    const c2 = mesh(new THREE.TorusGeometry(.176, .036, 12, 36), band); l.add(at(c2, 0, 0, .47)); l.add(at(k, 0, 0, .47)); const h = mesh(G.shin, skin); h.scale.x = s; if (s < 0) { h.material = skin.clone(); h.material.side = THREE.DoubleSide } k.add(h); legs.push({ s, l, k })
  }

  function pose(time, look = { x: 0, y: 0 }) {
    const t = ((time % LOOP) + LOOP) % LOOP, w = 2 * Math.PI / LOOP, S = (n, p = 0) => Math.sin(w * n * t + p)
    const wave = win(t, .7, 4, .55), gig = win(t, 4.7, 7.5, .4), wag = Math.sin(t * 9.5), jig = Math.sin(t * 17)
    root.position.y = gig * Math.abs(Math.sin(t * 8.5)) * .055; body.rotation.z = S(2) * .022 - wave * .07 + gig * jig * .012; body.rotation.x = S(3, 1) * .012 - gig * .05
    body.scale.set(1 + S(4) * .006, 1 + S(4) * .009, 1 + S(4) * .014)
    head.rotation.set(-.05 + S(2, 1) * .035 - gig * .13 + look.y * -.12, S(1) * .1 + wave * .1 + look.x * .28, S(1, 2) * .04 + wave * .15 + gig * Math.sin(t * 8.5) * .05)
    curls.rotation.set(S(6) * .07 + gig * jig * .1, 0, S(5, 1) * .1 + gig * .1)
    const near = (c, d) => Math.max(0, 1 - Math.abs(t - c) / d), blink = Math.min(1, 1.5 * Math.max(near(.35, .13), near(2.6, .13), near(4.25, .13), near(8.1, .13), near(8.42, .12)))
    const shut = blink * (1 - gig)
    lids.forEach(o => { o.rotation.x = -.62 + shut * .98 + gig * .34 }); lows.forEach(o => { o.rotation.x = .78 - shut * .42 - gig * 1.04 })
    eyes.forEach(e => { e.rotation.set(-look.y * .2 + S(1) * .03, look.x * .3 + S(1, .6) * .07, 0) })
    sock.forEach(g => { g.position.z = .535 - shut * .03 - gig * .062 })
    brows.forEach(b => { b.position.y = .985 + wave * .02 + gig * .045 + S(3) * .004 })
    arms.forEach(({ s, a, e, f }) => {
      const up = s < 0 ? wave : 0, rest = 1 - up - gig * (1 - up)
      a.rotation.set(rest * (-.72 + S(3, s) * .04) + up * -.42 + gig * (-1.05 + jig * .06), 0, s * (rest * .3 + up * 2.0 + gig * (.62 + jig * .16)))
      e.rotation.set(rest * -.5 + up * -.15 + gig * (-.95 + jig * .1), 0, up * s * -.02 + up * wag * .36 * -s + gig * -s * .35)
      f.rotation.y = up * (s < 0 ? .1 : 0) + rest * s * .5
    })
    legs.forEach(({ s, l, k }) => { const kick = Math.max(0, S(5, s * 1.6)) * .1 + gig * Math.max(0, Math.sin(t * 11 + s * 1.57)) * .26; l.rotation.set(-kick, s * .46, 0); k.rotation.set(-.02 - kick * .4 + S(4, s) * .03, -s * .1, 0) })
  }
  pose(0); return { root, pose, hair, parts: [[skin, 0], [arms[1].f.material, 0], [legs[0].k.children[0].material, 0], [fabric, 1], [eye, 2], [hm.material, 3], [band, 3]] }
}
