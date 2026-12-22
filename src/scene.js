/* WHS Motorsport: the car that drives through the page.
   Each section names a camera "stop" with data-stop; scrolling flies between them. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('drive');

/* az: 0 = head-on, 90 = side, 180 = from behind (degrees). ox/oy: where the car sits, as a share of the screen from center.
   pm: how much of the "pull back on phones" to use. pox/poy: phone position. run: drives this many meters ahead. */
const STOPS = {
  hero:     { mask: 1, az: 38,  el: 8,  d: 10.6, t: [0, .55, 0],      ox: .15, oy: .19, pm: .78, poy: .2,  world: '#00a94f', paint: '#ff4b12', line: '#ffffff', la: .85, v: 1 },
  pass:     { mask: 1, az: 13, el: 12,  d: 13, t: [0, .6, 0],       ox: .24,  oy: .14,  pm: .8,  poy: .24, world: '#1436e8', paint: '#ffd400', line: '#ffffff', la: .8, v: 1.5 },
  wheel:    { mask: 1, az: 58,  el: 6,  d: 6.2,  t: [.55, .46, 1.25], ox: .28,  oy: .04, pm: .62, poy: .19, world: '#1436e8', paint: '#ffd400', line: '#ffffff', la: .8, v: .8 },
  air:      { az: 90,  el: 3,  d: 13,   t: [0, .62, -.2],    ox: .04, oy: .2,  pm: .95, poy: .17, world: '#1436e8', paint: '#ffd400', line: '#ffffff', la: .8, v: 1.3, air: 1 },
  data:     { mask: 1, az: 214, el: 13, d: 11,   t: [0, .55, 0],      ox: .24, oy: -.12, pm: .8, poy: -.02, world: '#1436e8', paint: '#ffd400', line: '#ffffff', la: .8, v: 1.2 },
  above:    { mask: 1, az: 180, el: 74, d: 21,   t: [0, 0, 1],        ox: .2,  oy: 0,   pm: .7,  poy: .2,  world: '#1436e8', paint: '#ffd400', line: '#ffffff', la: .9, v: 1.3, grid: 1 },
  chase:    { mask: 1, az: 180, el: 9,  d: 11.5, t: [0, .9, 1],       ox: 0,   oy: .12, pm: .66, poy: .24, world: '#f3f4ef', paint: '#1436e8', line: '#10110f', la: .8, v: 1.8 },
  away:     { az: 180, el: 9,  d: 11.5, t: [0, .9, 1],       ox: 0,   oy: .12, pm: .66, poy: .24, world: '#f3f4ef', paint: '#1436e8', line: '#10110f', la: 0, v: 2, run: 150 },
  crossIn:  { az: 90,  el: 4,  d: 11.5, t: [0, .6, 0],       ox: -1.15, oy: .16, pm: .8, poy: .12, pox: -1.6, world: '#ffc800', paint: '#e3000f', line: '#10110f', la: .8, v: 1.8 },
  crossOut: { az: 90,  el: 4,  d: 11.5, t: [0, .6, 0],       ox: 1.15,  oy: .16, pm: .8, poy: .12, pox: 1.6,  world: '#ffc800', paint: '#e3000f', line: '#10110f', la: .8, v: 1.8 },
  crossOff: { az: 90,  el: 4,  d: 11.5, t: [0, .6, 0],       ox: 1.25,  oy: .16, pm: .8, poy: .12, pox: 1.8,  world: '#ffc800', paint: '#e3000f', line: '#10110f', la: 0, v: 1.8 },
  seat:     { az: -14, el: 7,  d: 9.2,  t: [0, .55, .4],     ox: 0,   oy: .2,  pm: .72, poy: .16, world: '#00a94f', paint: '#f2f2ee', line: '#ffffff', la: .85, v: 1.2 },
  seatOut:  { az: -40, el: 7,  d: 9.2,  t: [0, .55, .4],     ox: -1.3, oy: .2, pm: .72, poy: .16, pox: -1.9, world: '#00a94f', paint: '#f2f2ee', line: '#ffffff', gone: 1, la: 0, v: 1.6 },
  seatRest: { az: -52, el: 7,  d: 9.2,  t: [0, .55, .4],     ox: 1.3, oy: .2, pm: .72, poy: .16, pox: 1.9, world: '#00a94f', paint: '#ff4b12', line: '#ffffff', gone: 1, la: 0, v: 1.6 },
  sponsor:  { az: -52, el: 9,  d: 11,   t: [0, .55, 0],      ox: .24, oy: .06, pm: .8,  poy: .3,  world: '#10110f', paint: '#ff4b12', line: '#ffffff', la: .7, v: 1.2, mask: 1 },
  finish:   { az: -148, el: 11, d: 11,  t: [0, .55, 0],      ox: .17, oy: .16, pm: .8,  poy: .2,  world: '#10110f', paint: '#00c45c', line: '#ffffff', la: .7, v: 1.5 },
  end:      { az: -165, el: 11, d: 11,  t: [0, .55, 0],      ox: .17, oy: .16, pm: .8,  poy: .2,  world: '#10110f', paint: '#00c45c', line: '#ffffff', la: 0, v: 1.8, run: 150 }
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
} catch (e) { root.classList.add('no-3d'); }

if (renderer) start();

function start() {
  const phone = () => innerWidth / innerHeight < .85;
  let dpr = Math.min(devicePixelRatio || 1, phone() ? 1.75 : 2);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, .1, 400);

  /* ---------- light tunnel the paint reflects: strips slide over the bodywork as the car drives ---------- */
  const envScene = new THREE.Scene();
  const envBase = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), envBase));
  [[90, 2.1, 6], [40, .5, 6], [140, .6, 5], [-12, .3, 3], [196, .3, 3], [270, .9, 4], [318, .5, 3]].forEach(([deg, w, k]) => {
    const a = deg * Math.PI / 180;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26, w * 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(0, Math.sin(a) * 13, Math.cos(a) * 13); m.lookAt(0, 0, 0); envScene.add(m);
  });
  [[16, 3], [-16, 2]].forEach(([x, k]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, 7, 0); m.lookAt(0, 0, 0); envScene.add(m);
  });
  const pm = new THREE.PMREMGenerator(renderer);
  let envRT = null, envAt = 0; const envCol = new THREE.Color(-1, 0, 0);
  function bakeEnv(col, now) {
    const diff = Math.abs(col.r - envCol.r) + Math.abs(col.g - envCol.g) + Math.abs(col.b - envCol.b);
    if (diff < .03 || now - envAt < 110) return;
    envCol.copy(col); envAt = now;
    envBase.color.copy(col).multiplyScalar(.34);
    const rt = pm.fromScene(envScene, .012);
    scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt;
  }
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(5, 9, 4); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, .5));

  /* ---------- the road: painted lines streaming underneath, fading with distance ---------- */
  const roadMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { off: { value: 0 }, col: { value: new THREE.Color() }, al: { value: 0 }, mk: { value: new THREE.Vector4(0, 0, 1, 1) } },
    vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 p;uniform float off,al;uniform vec3 col;uniform vec4 mk;
      float band(float x,float c,float w){float f=fwidth(x);return smoothstep(w+f,w-f,abs(x-c));}
      void main(){float z=p.y+off;
        float dash=band(mod(z,9.),2.2,2.2);
        float a=(band(p.x,2.3,.09)+band(p.x,-2.3,.09))*dash;
        float kz=mod(z,2.4),fk=fwidth(z);float k=smoothstep(0.,fk,kz)*smoothstep(1.2+fk,1.2,kz);
        a+=(band(p.x,7.,.35)+band(p.x,-7.,.35))*k;
        a*=al*smoothstep(95.,18.,length(p));
        vec2 s=gl_FragCoord.xy/mk.zw;a*=1.-mk.x*smoothstep(.56,.4,s.x);a*=1.-mk.y*smoothstep(.42,.55,s.y);if(a<.004)discard;gl_FragColor=vec4(col,a);
        #include <colorspace_fragment>
      }`
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 220), roadMat);
  road.rotation.x = -Math.PI / 2; road.renderOrder = -2; scene.add(road);

  const shadowGeo = new THREE.PlaneGeometry(5, 8);
  const shadowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
      void main(){float d=box(p,vec2(.95,2.25),.5);
        float a=.62*smoothstep(.32,-.35,d)+.26*smoothstep(1.35,-.3,d);
        gl_FragColor=vec4(0.,0.,.01,a);}`
  });

  /* ---------- speed streaks ---------- */
  const NS = 54, streakGeo = new THREE.BoxGeometry(.018, .018, 1);
  const streakMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false });
  streakMat.onBeforeCompile = sh => { sh.uniforms.mk = roadMat.uniforms.mk; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec4 mk;void main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nvec2 q=gl_FragCoord.xy/mk.zw;gl_FragColor.a*=(1.-mk.x*smoothstep(.56,.4,q.x))*(1.-mk.y*smoothstep(.42,.55,q.y));'); };
  const streaks = new THREE.InstancedMesh(streakGeo, streakMat, NS); streaks.frustumCulled = false; scene.add(streaks);
  const sd = Array.from({ length: NS }, () => {
    const a = Math.random() * Math.PI, r = 2.6 + Math.random() * 6;
    return { x: Math.cos(a) * r, y: .25 + Math.sin(a) * r * .55, z: Math.random() * 60 - 30, l: 1 + Math.random() * 3.5 };
  });
  const dummy = new THREE.Object3D();

  /* ---------- airflow over the body (aerodynamics stop) ---------- */
  const airMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,o;void main(){float s=fract(u.x*3.-t);
      float a=o*smoothstep(0.,.12,u.x)*smoothstep(1.,.8,u.x)*(.28+.72*smoothstep(.35,1.,s));gl_FragColor=vec4(1.,1.,1.,a);}`
  });
  const air = new THREE.Group(); air.visible = false; scene.add(air);
  const prof = [[6, .5], [3.4, .52], [2.5, .66], [1.6, .98], [.9, 1.12], [.1, 1.4], [-.7, 1.42], [-1.6, 1.24], [-2.4, 1.08], [-3.6, .9], [-6, .82]];
  for (let i = 0; i < 7; i++) for (const x of [-.55, .55]) {
    const h = i * .17, k = Math.exp(-i * .28);
    const c = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new THREE.Vector3(x * (1 + .1 * i), .55 + h * 1.15 + (y - .55) * k + (z < -2.4 ? Math.sin(z * 2.2 + i) * .05 : 0), z)));
    air.add(new THREE.Mesh(new THREE.TubeGeometry(c, 90, .011, 5), airMat));
  }

  /* ---------- cars ---------- */
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const load = f => loader.loadAsync('models/' + f);
  function dress(gltf, paint) {
    const mats = {};
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      const n = o.material.name;
      if (!mats[n]) {
        let m = o.material;
        if (/^Paint 1/.test(n)) {
          m = new THREE.MeshPhysicalMaterial({ name: n, color: paint, metalness: .12, roughness: .42, clearcoat: 1, clearcoatRoughness: .03, aoMap: m.aoMap });
          mats.paint = m;
        } else if (/^Paint 2/.test(n)) { m = new THREE.MeshPhysicalMaterial({ name: n, color: 0x08090a, metalness: .4, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, aoMap: m.aoMap }); }
        else if (n === 'Glass') m = new THREE.MeshPhysicalMaterial({ name: n, color: 0x05070a, metalness: 0, roughness: .02, transparent: true, opacity: .42, envMapIntensity: 1.3, depthWrite: false });
        else if (n === 'Headlight') { m = m.clone(); m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = 1.2; m.emissiveMap = null; }
        else if (n === 'Brakelight') { m = m.clone(); m.emissive = new THREE.Color(0xff0a12); m.emissiveIntensity = 2.2; m.emissiveMap = null; mats.brake = m; }
        else if (n === 'Rim1') { m = m.clone(); m.color.set(0x17181a); m.metalness = .2; m.roughness = .5; }
        else if (n === 'Rim2') { m = m.clone(); m.color.set(0x9a9fa5); m.roughness = .28; }
        mats[n] = m;
      }
      o.material = mats[n];
    });
    return mats;
  }
  const WHEELS = [[.98, 1.485], [-.98, 1.485], [.98, -1.31], [-.98, -1.31]];
  function assemble(body, wheel, paint) {
    const car = new THREE.Group(), chassis = new THREE.Group(), spin = [];
    const mats = dress(body, new THREE.Color(paint)); dress(wheel, new THREE.Color(paint));
    chassis.add(body.scene); car.add(chassis);
    WHEELS.forEach(([x, z]) => {
      const hub = new THREE.Group(), s = new THREE.Group();
      s.add(wheel.scene.clone()); if (x < 0) s.rotation.y = Math.PI;
      const ax = new THREE.Group(); ax.add(s); hub.add(ax); hub.position.set(x, .38, z);
      car.add(hub); spin.push({ ax, hub, front: z > 0 });
    });
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.y = .006; sh.renderOrder = -1; car.add(sh);
    return { car, chassis, spin, mats };
  }

  let hero = null; const rivals = [];
  Promise.all([load('car.glb'), load('wheel.glb')]).then(([b, w]) => {
    hero = assemble(b, w, STOPS.hero.paint); scene.add(hero.car);
    root.classList.add('car-ready'); arrive = performance.now(); measure(); kick();
    return Promise.all([load('car-lite.glb'), load('wheel-lite.glb'), load('car-lite.glb'), load('wheel-lite.glb')]);
  }).then(([b1, w1, b2, w2]) => {
    rivals.push(assemble(b1, w1, '#ff2a1f'), assemble(b2, w2, '#f4f4ef'));
    rivals.forEach(r => { r.car.visible = false; scene.add(r.car); }); kick();
  }).catch(e => { console.error('Car could not load', e); if (!hero) root.classList.add('no-3d'); });

  /* ---------- scroll stops ---------- */
  let marks = [], covers = [];
  function measure() {
    marks = [...document.querySelectorAll('[data-stop]')].map(el => {
      const r = el.getBoundingClientRect();
      return { s: STOPS[el.dataset.stop], name: el.dataset.stop, y: Math.max(0, r.top + scrollY + (parseFloat(el.dataset.at || '.5')) * r.height - innerHeight / 2) };
    }).sort((a, b) => a.y - b.y);
    if (marks.length) marks[0].y = 0;
    covers = [...document.querySelectorAll('[data-cover]')].map(el => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
  }
  function resize() {
    renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); measure(); kick();
  }
  let rw = innerWidth, rh = innerHeight;
  addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && phone()) return; rw = innerWidth; rh = innerHeight; resize(); });
  new ResizeObserver(() => { measure(); kick(); }).observe(document.body);

  const colA = {}; const lin = h => colA[h] || (colA[h] = new THREE.Color(h));
  const mix = (a, b, t) => a + (b - a) * t;
  const cur = { world: new THREE.Color(), paint: new THREE.Color(), line: new THREE.Color() };
  function sample(y) {
    let i = 0; while (i < marks.length - 2 && y > marks[i + 1].y) i++;
    const A = marks[i], B = marks[i + 1] || A;
    let t = B.y > A.y ? Math.min(1, Math.max(0, (y - A.y) / (B.y - A.y))) : 0;
    const linear = A.name === 'crossIn' || A.name === 'finish' || A.name === 'chase';
    const raw = t;
    if (!linear) { t = Math.min(1, Math.max(0, (t - .12) / .76)); t = t * t * (3 - 2 * t); }
    const a = A.s, b = B.s, ph = phone(), g = (s, k, d) => s[k] === undefined ? d : s[k];
    for (const k of ['az', 'el', 'd', 'la', 'v', 'pm']) cur[k] = mix(a[k], b[k], t);
    cur.ox = ph ? mix(g(a, 'pox', 0), g(b, 'pox', 0), t) : mix(a.ox, b.ox, t);
    cur.oy = ph ? mix(a.poy, b.poy, t) : mix(a.oy, b.oy, t);
    for (const k of ['run', 'air', 'grid', 'mask']) cur[k] = mix(g(a, k, 0), g(b, k, 0), t);
    if (g(a, 'run', 0) === 0 && g(b, 'run', 0) > 0) cur.run = b.run * raw * raw * raw;
    cur.hide = g(a, 'run', 0) > 0; cur.gone = a.gone && b.gone;
    cur.t = a.t.map((v, j) => mix(v, b.t[j], t));
    const tc = Math.min(1, Math.max(0, (t - .3) / .4));
    for (const k of ['world', 'paint', 'line']) cur[k].copy(lin(a[k])).lerp(lin(b[k]), tc);
    const pi = marks.findIndex(m => m.name === 'pass');
    cur.passP = pi > 0 ? (y - mix(marks[pi - 1].y, marks[pi].y, .45)) / Math.max(1, mix(marks[pi].y, marks[pi + 1].y, .62) - mix(marks[pi - 1].y, marks[pi].y, .45)) : -1;
  }

  /* ---------- drive ---------- */
  let sy = scrollY, vel = 0, dist = 0, last = 0, raf = 0, arrive = 0, slow = 0, mx = 0, my = 0, smx = 0, smy = 0, accel = 0, pv = 0;
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const kick = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true });
  document.addEventListener('visibilitychange', kick);
  const D = Math.PI / 180;

  function frame(now) {
    raf = 0;
    if (document.hidden) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : .016; const real = last ? now - last : 16; last = now;
    const top = scrollY;
    if (covers.some(([a, b]) => top >= a && top + innerHeight <= b)) return;        // hidden behind the garage: rest
    if (!hero || !marks.length) return;
    const prev = sy; sy = reduce ? top : sy + (top - sy) * Math.min(1, dt * 9);
    if (Math.abs(top - sy) > innerHeight * 6) sy = top;
    const push = (sy - prev) / dt / innerHeight; vel += (push - vel) * Math.min(1, dt * 6);
    draw(sy, dt, now);
    if (reduce) return;
    // drop resolution on devices that can't keep up
    slow = slow * .95 + real * .05;
    if (slow > 30 && dpr > 1 && now - arrive > 3000) { dpr = Math.max(1, dpr - .25); slow = 16; renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); }
    raf = requestAnimationFrame(frame);
  }

  function draw(y, dt, now) {
    const T = now / 1000;
    sample(y);
    const intro = reduce ? 1 : 1 - Math.pow(1 - Math.min(1, (now - arrive) / 1900), 4);
    const speed = reduce ? 0 : (cur.v * 13 + Math.min(34, Math.abs(vel) * 15));
    accel += ((speed - pv) / Math.max(dt, .001) * .0012 - accel) * Math.min(1, dt * 5); pv = speed;
    dist += speed * dt;
    bakeEnv(cur.world, now);
    scene.environmentRotation.x = reduce ? 0 : dist * .045;

    hero.car.visible = !(cur.hide && cur.run > 1) || cur.run >= 0 && !cur.hide; if (cur.gone) hero.car.visible = false;
    const c = hero.car, sway = reduce ? 0 : Math.sin(T * .7) * .16;
    c.position.set(sway, 0, cur.run - (1 - intro) * 26);
    c.rotation.y = reduce ? 0 : Math.cos(T * .7) * .022;
    hero.chassis.rotation.x = Math.max(-.02, Math.min(.02, -accel)) + (reduce ? 0 : Math.sin(T * 23) * .0009);
    hero.chassis.rotation.z = -Math.cos(T * .7) * .008 * (reduce ? 0 : 1);
    hero.chassis.position.y = reduce ? 0 : Math.sin(T * 31) * .0018 + Math.sin(T * 13) * .002;
    hero.mats.paint.color.copy(cur.paint);
    const roll = Math.min(speed, 24) / .38 * dt * .55;
    hero.spin.forEach(w => { w.ax.rotation.x += roll; if (w.front) w.hub.rotation.y = -Math.sin(T * .7) * .06 * (reduce ? 0 : 1); });

    /* rivals: overtake in the blue section, hold formation in the strategy view */
    rivals.forEach((r, i) => {
      const p = cur.passP - i * .3, g = cur.grid;
      const passing = p > 0 && p < 1 && g < .3;
      r.car.visible = passing || g > .02;
      if (!r.car.visible) return;
      if (g > .02) { r.car.position.set(i ? 4.6 : -4.6, 0, mix(-34, i ? 6.6 : -5.6, Math.min(1, g * 1.05)) + Math.sin(T * .5 + i * 2) * 1.1); r.car.rotation.y = 0; }
      else { const q = p * 1.0; r.car.position.set((i ? 3.6 : -3.9), 0, -46 + q * 66); r.car.rotation.y = Math.sin(q * 6) * .03; }
      r.spin.forEach(w => { w.ax.rotation.x += roll * 1.1; });
    });

    roadMat.uniforms.off.value = dist % 72; roadMat.uniforms.col.value.copy(cur.line); roadMat.uniforms.al.value = cur.la;
    { const k = Math.min(1, cur.mask), b = renderer.domElement; roadMat.uniforms.mk.value.set(phone() ? 0 : k, phone() ? k : 0, b.width, b.height); }
    streakMat.color.copy(cur.line); streakMat.opacity = Math.min(.7, .08 + speed * .013) * Math.min(1, cur.la * 1.5);
    for (let i = 0; i < NS; i++) {
      const s = sd[i]; s.z -= speed * dt * 1.7; if (s.z < -34) s.z += 66;
      dummy.position.set(s.x, s.y, s.z); dummy.scale.set(1, 1, s.l * (.25 + speed * .05)); dummy.updateMatrix(); streaks.setMatrixAt(i, dummy.matrix);
    }
    streaks.instanceMatrix.needsUpdate = true; streaks.visible = !reduce && streakMat.opacity > .02;

    air.visible = cur.air > .02; airMat.uniforms.o.value = cur.air * .95; airMat.uniforms.t.value = reduce ? .5 : T * 1.1;

    /* camera */
    const w = innerWidth, h = innerHeight, asp = w / h;
    const pull = Math.max(1, Math.min(2.6, 1.35 / asp)); const dd = cur.d * (1 + (pull - 1) * cur.pm);
    smx += (mx - smx) * Math.min(1, dt * 3); smy += (my - smy) * Math.min(1, dt * 3);
    const az = (cur.az + smx * 7) * D, el = Math.max(1.5, cur.el - smy * 4) * D;
    camera.position.set(cur.t[0] + Math.sin(az) * Math.cos(el) * dd, cur.t[1] + Math.sin(el) * dd, cur.t[2] + Math.cos(az) * Math.cos(el) * dd);
    if (!reduce) { const sh = Math.min(1, Math.abs(vel) * .5) * .012; camera.position.y += Math.sin(T * 47) * sh; camera.position.x += Math.sin(T * 39) * sh; }
    camera.aspect = asp; camera.lookAt(...cur.t);
    camera.setViewOffset(w, h, -cur.ox * w, -cur.oy * h, w, h);
    renderer.render(scene, camera);
  }
  window.__drive = { at(y) { sy = y; arrive = -1e5; vel = 0; envAt = -1e5; draw(y, .016, performance.now()); }, get marks() { return marks; }, ready: () => !!hero && rivals.length === 2, stop() { cancelAnimationFrame(raf); raf = -1; } };
  resize();
}
