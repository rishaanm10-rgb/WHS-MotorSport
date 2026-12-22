/* ================= 3D CAR: 2026-spec F1 car, built in code at real scale (meters) =================
   x = forward, y = up, z = left. Wheelbase 3.4 m, overall width 1.9 m (2026 rules). */
(function () {
  const PARTS = {
    // ---- outside
    frontWing: { label: 'Front wing', pillar: 'Aerodynamics', desc: 'Narrower for 2026 and hung from the nose on two pylons. Its two rear flaps are active: they flatten on straights to cut drag and close again for grip in corners. Try the Straight-line mode button.' },
    nose:      { label: 'Nose cone', pillar: 'Engineering', desc: 'A carbon-fiber crash structure built to crumple and soak up energy. For 2026 it is a two-stage design, so part of it stays on the car after a first hit to protect the driver in a second one.' },
    chassis:   { label: 'Survival cell', pillar: 'Engineering', desc: 'The tub the driver sits in: layers of carbon fiber and honeycomb that are extremely stiff and light. The fuel tank and battery live inside it, and the nose, front suspension and engine all bolt on.' },
    halo:      { label: 'Halo', pillar: 'Engineering', desc: 'A titanium hoop that protects the driver’s head from flying debris and in crashes. It became mandatory in F1 in 2018.' },
    sidepods:  { label: 'Sidepods', pillar: 'Aerodynamics', desc: 'They hold the radiators. New for 2026, boards on their front edge turn the messy wake from the front tires in toward the car, so it disturbs cars following behind less.' },
    engineCover: { label: 'Engine cover', pillar: 'Aerodynamics', desc: 'Wraps the power unit as tightly as possible and narrows at the back into a “Coke bottle” shape that speeds air toward the rear wing. The airbox over the driver’s head feeds air to the turbo.' },
    sensors:   { label: 'Camera & sensors', pillar: 'Data', desc: 'Cars carry hundreds of sensors that stream speed, temperatures and tire pressures to the garage in real time. It is the same kind of data we analyze from the sim.' },
    floor:     { label: 'Floor & diffuser', pillar: 'Aerodynamics', desc: 'For 2026 the floor is partially flat instead of using the underbody tunnels of 2022–2025, with a bigger diffuser at the back. The car is less sensitive to ride height, so it can run a softer setup.' },
    rearWing:  { label: 'Rear wing', pillar: 'Aerodynamics', desc: 'Three elements. In straight-line mode the two upper flaps open to cut drag, replacing the old DRS. The small beam wing that used to sit below it is gone for 2026, and bright LED lights on the endplates help drivers see in spray.' },
    tires:     { label: 'Tires', pillar: 'Strategy', desc: 'Still on 18-inch wheels, but for 2026 the fronts are 25 mm narrower and the rears 30 mm narrower. Softer compounds are faster but wear sooner, so tire choice drives race strategy.' },
    suspension:{ label: 'Suspension', pillar: 'Engineering', desc: 'Double wishbones at each corner. Pushrods and pullrods carry the loads from the wheels to springs and dampers inside the car, keeping the tires pressed onto the track over bumps and kerbs.' },
    // ---- inside
    engine:    { inside: true, label: 'V6 engine', pillar: 'Engineering', desc: 'A 1.6-liter V6 with two banks of three cylinders set at 90°, plus its exhaust. For 2026 it makes about 400 kW (roughly 540 hp) and runs on 100% sustainable fuel.' },
    turbo:     { inside: true, label: 'Turbocharger', pillar: 'Engineering', desc: 'Exhaust gas spins a turbine, which spins a compressor that crams extra air into the engine. The MGU-H that used to help it spool up was removed for 2026, so fighting turbo lag is a big engineering challenge.' },
    mguk:      { inside: true, label: 'MGU-K motor', pillar: 'Engineering', desc: 'An electric motor-generator connected to the crankshaft. For 2026 it makes up to 350 kW, nearly triple the old 120 kW, so almost half of the car’s roughly 750 kW comes from electricity. Under braking it runs in reverse to recharge the battery.' },
    battery:   { inside: true, label: 'Battery', pillar: 'Strategy', desc: 'The energy store sits low in the survival cell, under the fuel tank. When to harvest energy and when to deploy it each lap is now one of the biggest strategy calls. The orange cables carry high voltage.' },
    fuel:      { inside: true, label: 'Fuel tank', pillar: 'Engineering', desc: 'A flexible, puncture-resistant bladder behind the driver, inside the survival cell for protection. Since 2026 every car runs on advanced sustainable fuel.' },
    gearbox:   { inside: true, label: 'Gearbox', pillar: 'Engineering', desc: 'A seamless-shift gearbox with 8 forward gears, bolted to the back of the engine. Its casing is structural: the rear suspension, rear crash structure and rear wing all attach to it.' },
    radiators: { inside: true, label: 'Radiators', pillar: 'Engineering', desc: 'Air entering the sidepod inlets passes through angled radiators that cool the water, the oil and the hot compressed air from the turbo. Bigger openings cool better but add drag, which is a constant trade-off.' },
    brakes:    { inside: true, label: 'Brakes', pillar: 'Engineering', desc: 'Carbon discs and six-piston calipers that work at over 1,000 °C. At the rear, the MGU-K also slows the car while recharging, so a brake-by-wire system blends the two.' },
    cockpit:   { inside: true, label: 'Steering wheel', pillar: 'Data', desc: 'Screens, buttons and rotary switches for brake balance, energy deployment, radio and more. It comes off so the driver can climb in and out.' }
  };

  const $id = id => document.getElementById(id);
  const infoPillar = $id('partPillar'), infoName = $id('partName'), infoDesc = $id('partDesc');
  const explodeBtn = $id('explodeBtn'), xrayBtn = $id('xrayBtn'), aeroBtn = $id('aeroBtn');
  const DEFAULT_INFO = ['Pick a part', 'Every part is a STEM problem', 'Choose a part below or click it on the car. Inside parts turn on the see-through view so you can find them.'];
  let selected = null;
  let onSelect = () => {}, setXray = () => {};

  Object.entries(PARTS).forEach(([key, p]) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'part-btn'; b.textContent = p.label;
    b.dataset.part = key; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => select(selected === key ? null : key));
    li.appendChild(b); $id(p.inside ? 'partsIn' : 'partsOut').appendChild(li);
  });

  function select(key) {
    selected = key;
    document.querySelectorAll('.part-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.part === key));
    const [pl, nm, ds] = key ? [PARTS[key].pillar, PARTS[key].label, PARTS[key].desc] : DEFAULT_INFO;
    infoPillar.textContent = pl; infoName.textContent = nm; infoDesc.textContent = ds;
    if (key && PARTS[key].inside) setXray(true);
    onSelect(key);
  }

  const stage = $id('carStage');
  function noWebGL() {
    stage.hidden = true; $id('carFallback').hidden = false; $id('stageCtrl').hidden = true;
  }
  if (!window.THREE) { noWebGL(); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { noWebGL(); return; }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = stage.clientWidth < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.sortObjects = true;
  stage.appendChild(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '3D model of a 2026-spec F1 car in club colors. Use left and right arrow keys to rotate.');

  let needsRender = true, running = false;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = h => new THREE.Color(h).convertSRGBToLinear();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 100);

  /* ---------- studio reflections, built in code ---------- */
  (function () {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.032, 0.036), side: THREE.BackSide })));
    function panel(w, h, hex, k, pos) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
    }
    panel(16, 5, 0xffffff, 4.5, [0, 12, 0]);
    panel(4, 10, 0xffffff, 2.4, [13, 4, 3]);
    panel(4, 10, 0xffffff, 1.6, [-13, 4, -2]);
    panel(20, 1.2, 0xffc800, 3, [0, 2.5, -14]);
    panel(12, 3, 0xffeedd, 1.0, [0, 3, 14]);
    panel(30, 2, 0x404650, 1.0, [0, -3, 0]);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    pm.dispose();
  })();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(4, 9, 5); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc800, 0.55); rim.position.set(-6, 3, -5); scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.05, 3.08, 96),
    new THREE.MeshBasicMaterial({ color: 0xffc800, transparent: true, opacity: 0.35 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; scene.add(ring);

  const pivot = new THREE.Group(); scene.add(pivot);
  const carRoot = new THREE.Group(); pivot.add(carRoot);

  /* ---------- canvas textures ---------- */
  const textTextures = [];
  function canvasTex(w, h, draw, opt = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (opt.text) textTextures.push(() => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; });
    if (opt.srgb !== false) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = maxAniso;
    if (opt.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opt.repeat); }
    return t;
  }
  // soft contact shadow
  const contactTex = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,0.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }, { srgb: false });
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.2), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.004; carRoot.add(contact);

  // 2x2 twill carbon weave, tiles every 10 cm (uvs are in meters)
  const carbonTex = canvasTex(128, 128, (g, w) => {
    const n = 8, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const hor = ((x + y) % 4) < 2;
      const gr = hor ? g.createLinearGradient(x * s, 0, x * s + s, 0) : g.createLinearGradient(0, y * s, 0, y * s + s);
      gr.addColorStop(0, '#0e0f11'); gr.addColorStop(0.5, '#2a2e33'); gr.addColorStop(1, '#0c0d0f');
      g.fillStyle = gr; g.fillRect(x * s, y * s, s, s);
    }
  }, { repeat: [10, 10] });

  // Livery painted in (x, angle-from-top) space, so stripes follow the bodywork
  const RED = [214, 28, 50], WHITE = [238, 240, 243], CARB = [28, 31, 35], CY = [47, 214, 238];
  function liveryTex(X0, X1, W, H, paint, texts) {
    return canvasTex(W, H, (g) => {
      const img = g.createImageData(W, H), d = img.data;
      for (let r = 0; r < H; r++) {
        const v = 1 - (r + 0.5) / H, th = -Math.PI / 2 + 2 * Math.PI * v;
        const a = Math.acos(Math.max(-1, Math.min(1, Math.sin(th))));
        for (let c = 0; c < W; c++) {
          const col = paint(X0 + (c + 0.5) / W * (X1 - X0), a), k = (r * W + c) * 4;
          d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      (texts || []).forEach(t => [1, -1].forEach(side => {
        const px = (t.x - X0) / (X1 - X0) * W;
        const v = side > 0 ? (Math.PI - t.a) / (2 * Math.PI) : (Math.PI + t.a) / (2 * Math.PI);
        g.save(); g.translate(px, (1 - v) * H);
        if (side < 0) g.rotate(Math.PI);
        g.scale(1, t.sy || 1);
        g.font = t.font; g.fillStyle = t.color; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(t.text, 0, 0); g.restore();
      }));
    }, { text: true });
  }
  const FONT = '"Anybody", "Arial Narrow", sans-serif';
  function bodyPaint(x, a) {
    if (a > 2.12) return CARB;                         // exposed carbon on the lower tub
    if (x > 2.44) return WHITE;                        // nose tip
    if (x > 1.0) {                                     // nose: white chin, cyan pinstripe, top stripe
      if (a < 0.13) return WHITE;
      if (a > 1.56) return WHITE;
      if (a > 1.47) return CY;
      return RED;
    }
    if (x > -0.42) return a > 1.7 ? CARB : RED;        // cockpit sides
    const t = Math.min(1, (-0.42 - x) / 2.0);          // engine cover: swoosh rises toward the tail
    const s = 1.55 - 0.5 * t;
    if (a < 0.045) return CY;
    if (a > s) return WHITE;
    if (a > s - 0.07) return CY;
    return RED;
  }
  const X0B = -2.5, X1B = 2.66;
  const bodyTex = liveryTex(X0B, X1B, 2048, 512, bodyPaint, [
    { text: 'WHS', x: -1.12, a: 1.0, font: `italic 800 70px ${FONT}`, color: '#f4f6f8', sy: 1.25 }
  ]);
  const X0P = -1.8, X1P = 0.6;
  const podTex = liveryTex(X0P, X1P, 1024, 512, (x, a) => {
    if (a > 2.25) return CARB;
    if (a < 0.95) return RED;
    if (a < 1.03) return CY;
    return WHITE;
  }, [{ text: 'MOTORSPORT & STEM', x: -0.5, a: 1.42, font: `italic 700 44px ${FONT}`, color: '#d61c32', sy: 1.3 }]);

  // tire sidewall: colored compound band + lettering, drawn as a disc (ring uses planar UVs)
  const swCache = {};
  function sidewallTex(inner) {
    const key = inner.toFixed(3);
    if (swCache[key]) return swCache[key];
    return (swCache[key] = canvasTex(1024, 1024, (g, w) => {
      const c = w / 2, R = c;
      g.clearRect(0, 0, w, w);
      g.strokeStyle = '#e0223a'; g.lineWidth = R * 0.045;
      g.beginPath(); g.arc(c, c, R * 0.93, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(236,238,241,0.92)'; g.font = `700 ${Math.round(R * 0.085)}px ${FONT}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const text = 'WHS MOTORSPORT   •   C4 SOFT   •   WHS MOTORSPORT   •   C4 SOFT   •   ';
      const rad = R * (inner + (0.88 - inner) * 0.55);
      let ang = -Math.PI / 2 - 0.9;
      for (const ch of text) {
        const cw = g.measureText(ch).width + R * 0.004;
        ang += cw / 2 / rad;
        g.save(); g.translate(c + Math.cos(ang) * rad, c + Math.sin(ang) * rad); g.rotate(ang + Math.PI / 2);
        g.fillText(ch, 0, 0); g.restore();
        ang += cw / 2 / rad;
      }
    }, { text: true }));
  }
  const coverTex = canvasTex(512, 512, (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, 10, c, c, c);
    gr.addColorStop(0, '#3a3f46'); gr.addColorStop(0.7, '#1e2125'); gr.addColorStop(1, '#101214');
    g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.06)';
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      g.beginPath(); g.moveTo(c, c); g.arc(c, c, c * 0.8, a, a + 0.22); g.closePath(); g.fill();
    }
    g.strokeStyle = '#e0223a'; g.lineWidth = c * 0.05;
    g.beginPath(); g.arc(c, c, c * 0.86, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#9aa1aa'; g.beginPath(); g.arc(c, c, c * 0.14, 0, Math.PI * 2); g.fill();
  });
  const finTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#8d949c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5b6168';
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1.5, h);
    g.fillStyle = '#b8bec5';
    for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2);
  }, { repeat: [2, 1] });
  const screenTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2fd6ee'; g.font = `800 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('7', w / 2, h / 2 + 4);
    g.font = `700 22px ${FONT}`; g.fillStyle = '#f5f7fa'; g.textAlign = 'left'; g.fillText('-0.214', 10, 22);
    g.textAlign = 'right'; g.fillText('BB 56.5', w - 10, 22);
    g.fillStyle = '#3ddc84'; g.fillRect(10, h - 22, 150, 10); g.fillStyle = '#333'; g.fillRect(160, h - 22, w - 170, 10);
  }, { text: true });

  /* ---------- materials ---------- */
  const paint = (hex, extra) => new THREE.MeshPhysicalMaterial(Object.assign({ color: C(hex), metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 }, extra || {}));
  const MAT = {
    body: paint(0xffffff, { map: bodyTex }),
    pod: paint(0xffffff, { map: podTex }),
    red: paint(0xd61c32),
    white: paint(0xeef0f3),
    darkPaint: paint(0x1b1e22),
    carbon: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: carbonTex, metalness: 0.1, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25, side: THREE.DoubleSide }),
    black: new THREE.MeshStandardMaterial({ color: C(0x0b0c0e), roughness: 0.8 }),
    tire: new THREE.MeshStandardMaterial({ color: C(0x1a1b1d), roughness: 0.9, side: THREE.DoubleSide }),
    cover: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: coverTex, metalness: 0.3, roughness: 0.4, clearcoat: 0.6 }),
    metal: new THREE.MeshStandardMaterial({ color: C(0xc4c9d0), metalness: 1, roughness: 0.22 }),
    titanium: new THREE.MeshStandardMaterial({ color: C(0x9c9488), metalness: 1, roughness: 0.3 }),
    hotMetal: new THREE.MeshStandardMaterial({ color: C(0x8a6f5a), metalness: 1, roughness: 0.35 }),
    aluminium: new THREE.MeshStandardMaterial({ color: C(0xd5d9de), metalness: 0.9, roughness: 0.35 }),
    gunmetal: new THREE.MeshStandardMaterial({ color: C(0x4a5058), metalness: 0.8, roughness: 0.4 }),
    visor: new THREE.MeshPhysicalMaterial({ color: C(0x0e1014), metalness: 0.9, roughness: 0.05 }),
    cyanGlow: new THREE.MeshStandardMaterial({ color: C(0xffc800), emissive: C(0xffc800), emissiveIntensity: 0.8 }),
    rainLight: new THREE.MeshStandardMaterial({ color: C(0xff2a3c), emissive: C(0xff2a3c), emissiveIntensity: 1.6 }),
    fuel: new THREE.MeshStandardMaterial({ color: C(0xc99a2e), roughness: 0.65 }),
    hv: new THREE.MeshStandardMaterial({ color: C(0xff7a1a), roughness: 0.5, emissive: C(0xff7a1a), emissiveIntensity: 0.15 }),
    cell: new THREE.MeshStandardMaterial({ color: C(0x2b3036), metalness: 0.4, roughness: 0.5 }),
    fins: new THREE.MeshStandardMaterial({ color: 0xffffff, map: finTex, metalness: 0.6, roughness: 0.45 }),
    disc: new THREE.MeshStandardMaterial({ color: C(0x3a3633), roughness: 0.75, metalness: 0.2 }),
    screen: new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
    plank: new THREE.MeshStandardMaterial({ color: C(0x7a6a52), roughness: 0.8 })
  };

  /* ---------- scene graph helpers ---------- */
  const movers = [], pickOut = [], pickIn = [], extMeshes = [], internalGroups = [], partMeshes = {}, spinners = [], flaps = [];
  function group(part, off, parent) {
    const g = new THREE.Group();
    (parent || carRoot).add(g);
    g.userData.part = part;
    if (off) movers.push({ obj: g, off: V3(...off), base: g.position.clone() });
    if (PARTS[part] && PARTS[part].inside) { internalGroups.push(g); g.visible = false; }
    return g;
  }
  function add(parent, geo, mat, pos, rot, opt) {
    opt = opt || {};
    const part = opt.part || parent.userData.part;
    const m = new THREE.Mesh(geo, opt.shared ? mat : mat.clone());
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = opt.shadow !== false;
    m.userData.part = part;
    m.userData.baseE = m.material.emissive ? m.material.emissive.getHex() : null;
    m.userData.baseEI = m.material.emissiveIntensity;
    const inside = PARTS[part] && PARTS[part].inside;
    if (inside) pickIn.push(m);
    else { m.material.transparent = true; extMeshes.push(m); if (opt.pick !== false) pickOut.push(m); }
    parent.add(m);
    (partMeshes[part] = partMeshes[part] || []).push(m);
    return m;
  }
  function rod(parent, a, b, r, mat, flat) {
    const A = V3(...a), B = V3(...b);
    const geo = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10);
    if (flat) geo.scale(flat, 1, 1 / flat);            // aerofoil-shaped wishbone legs
    const m = add(parent, geo, mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize());
    return m;
  }
  function tube(parent, pts, r, mat, seg) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)));
    return add(parent, new THREE.TubeGeometry(curve, seg || 40, r, 10, false), mat);
  }
  function extrude(pts, depth, curveSeg) {
    const s = new THREE.Shape(); s.moveTo(...pts[0]);
    pts.slice(1).forEach(p => p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: curveSeg || 8 });
    g.translate(0, 0, -depth / 2); return g;
  }

  // Catmull-Rom sampling of loft keys
  function sample(keys, prop, x, def) {
    const n = keys.length;
    const g = k => { const o = keys[Math.max(0, Math.min(n - 1, k))]; return o[prop] !== undefined ? o[prop] : (prop === 'nb' ? (o.n) : def); };
    if (x <= keys[0].x) return g(0);
    if (x >= keys[n - 1].x) return g(n - 1);
    let i = 1; while (keys[i].x < x) i++;
    const p0 = g(i - 2), p1 = g(i - 1), p2 = g(i), p3 = g(i + 1);
    const t = (x - keys[i - 1].x) / (keys[i].x - keys[i - 1].x);
    return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  }
  // Loft: superellipse cross-sections (half-width w, height above/below center ht/hb) swept along x.
  // Seam sits on the underside; UVs: u follows x across [ux0, ux1], v goes around the section.
  function loft(keys, x0, x1, nx, ux0, ux1, opt) {
    opt = opt || {};
    const M = opt.M || 72, pos = [], uv = [], idx = [], rings = [];
    for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * i / nx;
      const w = sample(keys, 'w', x), ht = sample(keys, 'ht', x), hb = sample(keys, 'hb', x), yc = sample(keys, 'y', x),
        zc = sample(keys, 'z', x, 0), n = sample(keys, 'n', x, 3), nb = sample(keys, 'nb', x, n);
      const ring = [];
      for (let j = 0; j <= M; j++) {
        const th = -Math.PI / 2 + 2 * Math.PI * j / M, c = Math.cos(th), s = Math.sin(th);
        const zN = Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
        const yN = Math.sign(s) * Math.pow(Math.abs(s), 2 / (s < 0 ? nb : n));
        ring.push(pos.length / 3);
        pos.push(x, yc + (s >= 0 ? ht : hb) * yN, zc + w * zN);
        uv.push((x - ux0) / (ux1 - ux0), j / M);
      }
      rings.push({ ring, x, yc, zc });
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < M; j++) {
      const a = rings[i].ring[j], b = rings[i + 1].ring[j], c = rings[i].ring[j + 1], d = rings[i + 1].ring[j + 1];
      idx.push(a, b, c, b, d, c);
    }
    const capAt = (r, front) => {
      const cI = pos.length / 3; pos.push(r.x, r.yc, r.zc); uv.push((r.x - ux0) / (ux1 - ux0), 0.5);
      const st = pos.length / 3;
      r.ring.forEach(k => { pos.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); uv.push(uv[k * 2], uv[k * 2 + 1]); });
      for (let j = 0; j < M; j++) { const p = st + j, q = st + j + 1; front ? idx.push(cI, q, p) : idx.push(cI, p, q); }
    };
    if (opt.capStart !== false) capAt(rings[0], false);
    if (opt.capEnd !== false) capAt(rings[nx], true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal;               // weld normals across the seam
    rings.forEach(r => {
      const a = r.ring[0], b = r.ring[M];
      const nx_ = nrm.getX(a) + nrm.getX(b), ny = nrm.getY(a) + nrm.getY(b), nz = nrm.getZ(a) + nrm.getZ(b);
      const l = Math.hypot(nx_, ny, nz) || 1;
      nrm.setXYZ(a, nx_ / l, ny / l, nz / l); nrm.setXYZ(b, nx_ / l, ny / l, nz / l);
    });
    return g;
  }
  const rbox = (x0, x1, w, ht, hb, n, yc, zc) => loft([{ x: x0, w, ht, hb, n, y: yc || 0, z: zc || 0 }, { x: x1, w, ht, hb, n, y: yc || 0, z: zc || 0 }], x0, x1, 2, x0, x1, { M: 40 });

  // Wing element: NACA-style section swept across the span; leading edge at local origin
  // so the element rotates about its leading edge (that is how active flaps pivot).
  function wingEl(o) {
    const span = o.span, S = o.S || 28, N = 20, t = o.t || 0.11, cam = o.camber === undefined ? -0.06 : o.camber;
    const prof = [];
    for (let i = 0; i <= N; i++) {
      const u = (1 - Math.cos(Math.PI * i / N)) / 2;
      const yt = 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
      prof.push([u, cam * 4 * u * (1 - u) + yt]);
    }
    for (let i = N - 1; i >= 1; i--) { const u = prof[i][0], yc = cam * 4 * u * (1 - u), yt = prof[i][1] - yc; prof.push([u, yc - yt]); }
    const P = prof.length, pos = [], uv = [], idx = [];
    for (let k = 0; k <= S; k++) {
      const z = -span / 2 + span * k / S, u = Math.abs(z) / (span / 2);
      const c = o.chord(u), tw = o.twist ? o.twist(u) : 0, dy = o.y ? o.y(u) : 0, dx = o.x ? o.x(u) : 0;
      const ct = Math.cos(tw), st = Math.sin(tw);
      prof.forEach(([pu, py]) => {
        const px = -pu * c, pyy = py * c;
        pos.push(dx + px * ct - pyy * st, dy + px * st + pyy * ct, z);
        uv.push(z * 10 / 10, pu * c);
      });
    }
    for (let k = 0; k < S; k++) for (let i = 0; i < P; i++) {
      const a = k * P + i, b = k * P + (i + 1) % P, c = (k + 1) * P + i, d = (k + 1) * P + (i + 1) % P;
      idx.push(a, c, b, b, c, d);
    }
    [0, S].forEach(k => {
      const cI = pos.length / 3, base = k * P; let sx = 0, sy = 0;
      for (let i = 0; i < P; i++) { sx += pos[(base + i) * 3]; sy += pos[(base + i) * 3 + 1]; }
      pos.push(sx / P, sy / P, pos[base * 3 + 2]); uv.push(0, 0);
      for (let i = 0; i < P; i++) k === 0 ? idx.push(cI, base + (i + 1) % P, base + i) : idx.push(cI, base + i, base + (i + 1) % P);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  /* ================= BODYWORK ================= */
  const BODY = [
    { x: -2.48, w: 0.05, ht: 0.04, hb: 0.05, y: 0.33, n: 2.4 },
    { x: -2.25, w: 0.09, ht: 0.07, hb: 0.09, y: 0.35, n: 2.6 },
    { x: -1.95, w: 0.15, ht: 0.11, hb: 0.15, y: 0.38, n: 2.8 },
    { x: -1.55, w: 0.22, ht: 0.17, hb: 0.22, y: 0.41, n: 3.0 },
    { x: -1.1, w: 0.28, ht: 0.24, hb: 0.28, y: 0.43, n: 3.2 },
    { x: -0.6, w: 0.31, ht: 0.27, hb: 0.32, y: 0.44, n: 3.5 },
    { x: -0.2, w: 0.35, ht: 0.25, hb: 0.34, y: 0.44, n: 3.8 },
    { x: 0.4, w: 0.36, ht: 0.24, hb: 0.34, y: 0.44, n: 4.0 },
    { x: 0.9, w: 0.33, ht: 0.22, hb: 0.32, y: 0.44, n: 3.6 },
    { x: 1.35, w: 0.27, ht: 0.18, hb: 0.27, y: 0.43, n: 3.3 },
    { x: 1.75, w: 0.2, ht: 0.15, hb: 0.19, y: 0.42, n: 3.0 },
    { x: 2.05, w: 0.15, ht: 0.11, hb: 0.13, y: 0.38, n: 2.8 },
    { x: 2.35, w: 0.1, ht: 0.07, hb: 0.08, y: 0.32, n: 2.6 },
    { x: 2.62, w: 0.06, ht: 0.04, hb: 0.045, y: 0.3, n: 2.4 }
  ];
  const bodySurf = (x0, x1, nx) => loft(BODY, x0, x1, nx, X0B, X1B);

  // ---- survival cell + driver
  const gChassis = group('chassis', [0, 0, 0]);
  add(gChassis, bodySurf(-0.3, 1.85, 60), MAT.body, null, null, { shared: false });
  // cockpit opening: a black patch that follows the top of the tub
  (function () {
    const xc = 0.33, hx = 0.46, M = 30, nx = 26, pos = [], idx = [];
    for (let i = 0; i <= nx; i++) {
      const x = xc - hx + 2 * hx * i / nx, e = Math.sqrt(Math.max(0, 1 - ((x - xc) / hx) ** 2));
      const w = sample(BODY, 'w', x), ht = sample(BODY, 'ht', x), yc = sample(BODY, 'y', x), n = sample(BODY, 'n', x);
      const half = 0.6 * Math.pow(e, 0.5);
      for (let j = 0; j <= M; j++) {
        const th = Math.PI / 2 - half + 2 * half * j / M, c = Math.cos(th), s = Math.sin(th);
        pos.push(x, yc + (ht + 0.003) * Math.pow(Math.abs(s), 2 / n), (w + 0.003) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n));
      }
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j, b = (i + 1) * (M + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    add(gChassis, g, MAT.black, null, null, { shadow: false });
  })();
  // cockpit padding + driver
  [1, -1].forEach(s => add(gChassis, rbox(-0.32, 0.08, 0.06, 0.05, 0.06, 4, 0.7, s * 0.2), MAT.black));
  add(gChassis, new THREE.SphereGeometry(0.13, 36, 24), MAT.white, [0.0, 0.73, 0]);
  add(gChassis, new THREE.SphereGeometry(0.132, 36, 8, Math.PI - 0.95, 1.9, 1.12, 0.42), MAT.visor, [0.0, 0.73, 0]);
  add(gChassis, new THREE.SphereGeometry(0.133, 36, 6, Math.PI - 1.5, 3.0, 0.5, 0.14), MAT.red, [0.0, 0.73, 0]);
  add(gChassis, new THREE.SphereGeometry(0.134, 36, 4, Math.PI - 1.5, 3.0, 0.66, 0.04), MAT.cyanGlow, [0.0, 0.73, 0]);
  // mirrors on stalks from the sidepod shoulders
  [1, -1].forEach(s => {
    rod(gChassis, [0.44, 0.6, s * 0.42], [0.47, 0.7, s * 0.6], 0.012, MAT.darkPaint, 2);
    add(gChassis, rbox(0.42, 0.54, 0.085, 0.035, 0.035, 3, 0.71, s * 0.62), MAT.red);
    add(gChassis, new THREE.PlaneGeometry(0.15, 0.06), MAT.visor, [0.419, 0.71, s * 0.62], [0, -Math.PI / 2, 0]);
  });

  // ---- nose (sits above the front wing on twin pylons)
  const gNose = group('nose', [0.45, 0.22, 0]);
  add(gNose, bodySurf(1.85, 2.62, 30), MAT.body);
  [1, -1].forEach(s => add(gNose, extrude([[2.56, 0.12], [2.36, 0.12], [2.4, 0.3], [2.54, 0.28]], 0.012), MAT.carbon, [0, 0, s * 0.075]));

  // ---- engine cover, airbox, fin, exhaust exit, rain light
  const gCover = group('engineCover', [0, 0.65, 0]);
  add(gCover, bodySurf(-2.48, -0.3, 60), MAT.body);
  const AIR = [
    { x: -1.75, w: 0.03, ht: 0.02, hb: 0.08, y: 0.58, n: 2.5 },
    { x: -1.2, w: 0.08, ht: 0.07, hb: 0.12, y: 0.74, n: 2.7 },
    { x: -0.75, w: 0.12, ht: 0.1, hb: 0.15, y: 0.84, n: 3 },
    { x: -0.5, w: 0.14, ht: 0.1, hb: 0.16, y: 0.86, n: 3 },
    { x: -0.34, w: 0.135, ht: 0.095, hb: 0.15, y: 0.865, n: 3.2 }
  ];
  add(gCover, loft(AIR, -1.75, -0.34, 30, X0B, X1B), MAT.body);
  const intake = add(gCover, new THREE.CircleGeometry(1, 40), MAT.black, [-0.337, 0.855, 0], [0, Math.PI / 2, 0], { shadow: false });
  intake.scale.set(0.115, 0.085, 1);
  add(gCover, extrude([[-0.95, 0.9], [-2.15, 0.58], [-2.15, 0.45], [-1.2, 0.62]], 0.01), MAT.white);
  add(gCover, new THREE.CylinderGeometry(0.045, 0.05, 0.16, 20, 1, true), MAT.hotMetal, [-2.4, 0.45, 0], [0, 0, Math.PI / 2]);
  add(gCover, new THREE.BoxGeometry(0.02, 0.06, 0.12), MAT.rainLight, [-2.485, 0.33, 0]);

  // ---- camera + sensors
  const gSens = group('sensors', [0, 1.2, 0]);
  add(gSens, rbox(-0.47, -0.37, 0.17, 0.02, 0.02, 4, 0.975, 0), MAT.darkPaint);
  [1, -1].forEach(s => add(gSens, new THREE.CylinderGeometry(0.022, 0.022, 0.07, 14), MAT.cyanGlow, [-0.4, 0.975, s * 0.15], [0, 0, Math.PI / 2]));
  add(gSens, new THREE.CylinderGeometry(0.005, 0.005, 0.22, 6), MAT.metal, [-0.6, 1.02, 0]);
  add(gSens, new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), MAT.metal, [2.72, 0.3, 0.0], [0, 0, Math.PI / 2]);
  [1, -1].forEach(s => add(gSens, rbox(1.95, 2.05, 0.02, 0.018, 0.018, 3, 0.45, s * 0.162), MAT.darkPaint));

  // ---- halo
  const gHalo = group('halo', [0, 0.7, 0]);
  tube(gHalo, [[-0.3, 0.64, 0.27], [-0.26, 0.79, 0.27], [-0.05, 0.86, 0.255], [0.2, 0.88, 0.2], [0.36, 0.885, 0.1], [0.4, 0.885, 0],
    [0.36, 0.885, -0.1], [0.2, 0.88, -0.2], [-0.05, 0.86, -0.255], [-0.26, 0.79, -0.27], [-0.3, 0.64, -0.27]], 0.03, MAT.darkPaint, 120);
  rod(gHalo, [0.4, 0.885, 0], [0.8, 0.665, 0], 0.028, MAT.darkPaint, 1.6);

  // ---- sidepods with in-wash boards and inlets
  const POD = [
    { x: -1.75, w: 0.04, ht: 0.03, hb: 0.06, y: 0.3, z: 0.24, n: 2.5 },
    { x: -1.35, w: 0.1, ht: 0.08, hb: 0.12, y: 0.34, z: 0.32, n: 3 },
    { x: -0.8, w: 0.18, ht: 0.14, hb: 0.16, y: 0.41, z: 0.43, n: 3.6 },
    { x: -0.2, w: 0.22, ht: 0.16, hb: 0.15, y: 0.46, z: 0.5, n: 4.5 },
    { x: 0.3, w: 0.22, ht: 0.14, hb: 0.11, y: 0.5, z: 0.52, n: 5 },
    { x: 0.55, w: 0.2, ht: 0.12, hb: 0.09, y: 0.51, z: 0.52, n: 5.5 }
  ];
  [1, -1].forEach(s => {
    const g = group('sidepods', [0, 0, s * 0.6]);
    const keys = POD.map(k => Object.assign({}, k, { z: s * k.z }));
    add(g, loft(keys, -1.75, 0.55, 50, X0P, X1P), MAT.pod);
    const inlet = add(g, new THREE.CircleGeometry(1, 40), MAT.black, [0.553, 0.51, s * 0.52], [0, Math.PI / 2, 0], { shadow: false });
    inlet.scale.set(0.17, 0.095, 1);
    // in-wash wheel-wake board on the front of the sidepod
    add(g, extrude([[1.05, 0.08], [0.7, 0.08], [0.66, 0.44], [0.86, 0.46, 1.0, 0.36], [1.05, 0.2]], 0.012), MAT.carbon, [0, 0, s * 0.68], [0, s * 0.12, 0]);
  });

  // ---- floor, edge, plank, partially flat underbody and big diffuser
  const gFloor = group('floor', [0, -0.35, 0]);
  const floorPts = [[1.28, 0.22], [1.1, 0.45], [0.88, 0.74], [0.6, 0.83], [-0.9, 0.83], [-1.15, 0.76], [-1.3, 0.56],
    [-1.3, -0.56], [-1.15, -0.76], [-0.9, -0.83], [0.6, -0.83], [0.88, -0.74], [1.1, -0.45], [1.28, -0.22]];
  const fl = add(gFloor, extrude(floorPts, 0.022), MAT.carbon, null, null, {});
  fl.rotation.x = Math.PI / 2; fl.position.y = 0.074; fl.receiveShadow = true;
  [1, -1].forEach(s => add(gFloor, new THREE.BoxGeometry(1.5, 0.05, 0.012), MAT.carbon, [-0.15, 0.095, s * 0.826]));
  add(gFloor, new THREE.BoxGeometry(2.3, 0.014, 0.3), MAT.plank, [-0.05, 0.045, 0]);
  add(gFloor, extrude([[-1.28, 0.074], [-2.42, 0.34], [-2.42, 0.31], [-1.28, 0.052]], 1.04), MAT.carbon);
  [0.52, -0.52, 0.18, -0.18, 0.36, -0.36].forEach((z, i) => {
    const h = i < 2 ? 0.0 : 0.04;
    add(gFloor, extrude([[-1.3, 0.052], [-2.42, 0.052 + h], [-2.42, 0.33]], 0.01), MAT.carbon, [0, 0, z]);
  });

  // ---- front wing: fixed mainplane + two-element active flap, simplified endplates
  const gFW = group('frontWing', [0.7, 0, 0]);
  add(gFW, wingEl({ span: 1.8, chord: () => 0.42, y: u => 0.035 * u * u, twist: u => -0.05 - 0.06 * u, camber: -0.05 }), MAT.carbon, [2.76, 0.09, 0]);
  const fwFlap = (c, pos, corner, straight, mat, rise) => {
    const piv = new THREE.Group(); piv.position.set(...pos); piv.userData.part = 'frontWing'; gFW.add(piv);
    add(piv, wingEl({ span: 1.76, chord: () => c, y: u => rise * u * u, camber: -0.07 }), mat);
    piv.rotation.z = corner; flaps.push({ obj: piv, corner, straight });
  };
  fwFlap(0.24, [2.4, 0.155, 0], -0.42, -0.16, MAT.red, 0.03);
  fwFlap(0.18, [2.24, 0.27, 0], -0.7, -0.34, MAT.white, 0.035);
  [1, -1].forEach(s => add(gFW, extrude([[2.8, 0.04], [2.05, 0.04], [2.05, 0.3], [2.1, 0.38, 2.25, 0.38], [2.5, 0.3], [2.8, 0.13]], 0.012), MAT.red, [0, 0, s * 0.905]));

  // ---- rear wing: three elements (upper two are the active flap), endplate lights, pillars, lower brace
  const gRW = group('rearWing', [-0.55, 0.45, 0]);
  add(gRW, wingEl({ span: 1.0, chord: () => 0.3, twist: () => -0.12, camber: -0.07, y: u => -0.02 * u ** 4 }), MAT.carbon, [-2.14, 0.72, 0]);
  const rwFlap = (c, pos, corner, straight, mat) => {
    const piv = new THREE.Group(); piv.position.set(...pos); piv.userData.part = 'rearWing'; gRW.add(piv);
    add(piv, wingEl({ span: 1.0, chord: () => c, camber: -0.07 }), mat);
    piv.rotation.z = corner; flaps.push({ obj: piv, corner, straight });
  };
  rwFlap(0.2, [-2.38, 0.8, 0], -0.45, -0.1, MAT.red);
  rwFlap(0.15, [-2.5, 0.915, 0], -0.65, -0.18, MAT.white);
  const endShape = [[-2.08, 0.46], [-2.08, 0.93], [-2.08, 1.04, -2.2, 1.04], [-2.56, 1.04], [-2.68, 1.04, -2.68, 0.92], [-2.68, 0.46]];
  const dc = canvasTex(512, 200, (g) => {
    g.fillStyle = '#f5f7fa'; g.font = `italic 800 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WHS', 256, 108);
  }, { text: true });
  const decalMat = new THREE.MeshBasicMaterial({ map: dc, transparent: true, toneMapped: false, depthWrite: false });
  [1, -1].forEach(s => {
    add(gRW, extrude(endShape, 0.012, 12), MAT.red, [0, 0, s * 0.506]);
    add(gRW, new THREE.BoxGeometry(0.02, 0.4, 0.016), MAT.rainLight, [-2.675, 0.7, s * 0.506]);
    const d = add(gRW, new THREE.PlaneGeometry(0.4, 0.156), decalMat, [-2.36, 0.62, s * 0.514], s < 0 ? [0, Math.PI, 0] : null, { shared: true, shadow: false, pick: false });
    d.renderOrder = 2;
  });
  [1, -1].forEach(s => rod(gRW, [-2.2, 0.38, s * 0.06], [-2.26, 0.72, s * 0.06], 0.02, MAT.carbon, 2.2));
  add(gRW, new THREE.BoxGeometry(0.05, 0.03, 0.1), MAT.darkPaint, [-2.3, 0.79, 0]);
  add(gRW, wingEl({ span: 1.0, chord: () => 0.06, t: 0.2, camber: 0 }), MAT.carbon, [-2.38, 0.47, 0]);

  /* ================= WHEELS, TIRES, BRAKES ================= */
  // 2026: 18-inch rims; tires 25 mm (front) / 30 mm (rear) narrower, slightly smaller diameter
  function tireGeo(R, W, rIn) {
    const k = W * 0.16, h = W / 2, pts = [new THREE.Vector2(rIn, -h)];
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(R - k + k * Math.cos(a), -h + k + k * Math.sin(a))); }
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(R - k + k * Math.cos(a), h - k + k * Math.sin(a))); }
    pts.push(new THREE.Vector2(rIn, h));
    const g = new THREE.LatheGeometry(pts, 72); g.rotateX(Math.PI / 2); return g;
  }
  const RIM = 0.2286;
  [[1.7, 0.3525, 0.28, 0.81], [-1.7, 0.355, 0.375, 0.7625]].forEach(([x, R, W, zc], axle) => [1, -1].forEach(s => {
    const g = group('tires', [0.05 * (axle ? -1 : 1), 0, s * 0.55]);
    const spin = new THREE.Group(); spin.position.set(x, R, s * zc); spin.userData.part = 'tires';
    g.add(spin); spinners.push(spin);
    add(spin, tireGeo(R, W, RIM + 0.003), MAT.tire);
    add(spin, new THREE.CylinderGeometry(RIM, RIM, W * 0.94, 48, 1, true), MAT.gunmetal, null, [Math.PI / 2, 0, 0]);
    const k = W * 0.16, sw = sidewallTex(RIM / (R - k));
    const swMat = new THREE.MeshStandardMaterial({ map: sw, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
    [1, -1].forEach(f => {
      add(spin, new THREE.RingGeometry(RIM + 0.004, R - k, 72, 1), swMat, [0, 0, f * (W / 2 + 0.0012)], f < 0 ? [0, Math.PI, 0] : null, { shared: true, shadow: false });
      add(spin, new THREE.CircleGeometry(RIM - 0.002, 48), MAT.cover, [0, 0, f * (W / 2 - 0.03)], f < 0 ? [0, Math.PI, 0] : null);
      add(spin, new THREE.TorusGeometry(RIM, 0.009, 8, 64), MAT.gunmetal, [0, 0, f * (W / 2 - 0.008)]);
    });
    add(spin, new THREE.CylinderGeometry(0.045, 0.045, W * 0.94 + 0.03, 16), MAT.red, null, [Math.PI / 2, 0, 0]);

    // brakes: disc spins with the wheel, caliper stays put (seen with "See inside")
    const gb = group('brakes', null, g);
    const inboard = -s * (W / 2 - 0.1);
    const discR = axle ? 0.14 : 0.164;
    const disc = add(spin, new THREE.CylinderGeometry(discR, discR, 0.032, 48), MAT.disc, [0, 0, inboard], [Math.PI / 2, 0, 0], { part: 'brakes' });
    internalGroups.push(disc); disc.visible = false;
    add(gb, new THREE.BoxGeometry(0.12, 0.07, 0.07), MAT.red, [x - 0.02, R + discR - 0.01, s * zc + inboard], [0, 0, 0.25]);
    tube(gb, [[x - 0.35, R + 0.05, s * (zc - W / 2 - 0.12)], [x - 0.15, R + 0.03, s * (zc - W / 2 - 0.03)], [x - 0.06, R + 0.02, s * zc + inboard]], 0.03, MAT.carbon, 16);

    // uprights
    add(g, rbox(x - 0.05, x + 0.05, 0.03, 0.15, 0.15, 4, R, s * (zc - W / 2 - 0.02)), MAT.gunmetal, null, null, { part: 'suspension' });
  }));

  /* ================= SUSPENSION ================= */
  const gSus = group('suspension', null);
  [1, -1].forEach(s => {
    // front: double wishbone + pushrod + track rod
    const fU = [1.7, 0.5, s * 0.64], fL = [1.7, 0.2, s * 0.65];
    rod(gSus, fU, [1.48, 0.52, s * 0.2], 0.011, MAT.carbon, 2.4); rod(gSus, fU, [1.95, 0.5, s * 0.17], 0.011, MAT.carbon, 2.4);
    rod(gSus, fL, [1.42, 0.25, s * 0.2], 0.012, MAT.carbon, 2.4); rod(gSus, fL, [1.98, 0.24, s * 0.15], 0.012, MAT.carbon, 2.4);
    rod(gSus, [1.66, 0.22, s * 0.62], [1.6, 0.56, s * 0.15], 0.01, MAT.metal);
    rod(gSus, [1.62, 0.32, s * 0.63], [1.6, 0.3, s * 0.19], 0.008, MAT.carbon, 2);
    // rear: double wishbone + pullrod + driveshaft
    const rU = [-1.7, 0.52, s * 0.55], rL = [-1.7, 0.18, s * 0.56];
    rod(gSus, rU, [-1.5, 0.47, s * 0.14], 0.011, MAT.carbon, 2.4); rod(gSus, rU, [-1.95, 0.46, s * 0.12], 0.011, MAT.carbon, 2.4);
    rod(gSus, rL, [-1.45, 0.2, s * 0.16], 0.012, MAT.carbon, 2.4); rod(gSus, rL, [-2.0, 0.2, s * 0.12], 0.012, MAT.carbon, 2.4);
    rod(gSus, [-1.68, 0.5, s * 0.53], [-1.6, 0.22, s * 0.12], 0.01, MAT.metal);
    rod(gSus, [-1.7, 0.355, s * 0.56], [-1.7, 0.33, s * 0.12], 0.02, MAT.titanium);
  });

  /* ================= INSIDE: POWER UNIT & SYSTEMS ================= */
  // fuel cell behind the driver
  const gFuel = group('fuel', [0, 0.4, 0]);
  add(gFuel, rbox(-0.86, -0.28, 0.27, 0.19, 0.19, 6, 0.44, 0), MAT.fuel);
  add(gFuel, new THREE.CylinderGeometry(0.035, 0.035, 0.05, 16), MAT.aluminium, [-0.5, 0.65, 0.15]);

  // energy store under the fuel cell, with high-voltage cabling
  const gBat = group('battery', [0, -0.16, 0]);
  add(gBat, new THREE.BoxGeometry(0.6, 0.02, 0.4), MAT.gunmetal, [-0.57, 0.115, 0]);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
    const x = -0.82 + i * 0.1, z = -0.095 + j * 0.19;
    add(gBat, new THREE.BoxGeometry(0.088, 0.1, 0.17), MAT.cell, [x, 0.175, z]);
    add(gBat, new THREE.BoxGeometry(0.088, 0.008, 0.03), MAT.hv, [x, 0.229, z]);
  }
  tube(gBat, [[-0.3, 0.2, 0.14], [-0.2, 0.18, 0.2], [-0.4, 0.2, 0.24], [-0.8, 0.2, 0.23], [-0.97, 0.21, 0.2]], 0.011, MAT.hv);

  // 1.6 L 90° V6: crankcase, two cylinder banks, cam covers, coil packs, plenum, exhaust
  const gEng = group('engine', [0, 0.28, 0]);
  const XE0 = -1.42, XE1 = -0.9, crankY = 0.24;
  add(gEng, rbox(XE0, XE1, 0.13, 0.06, 0.09, 5, crankY), MAT.gunmetal);
  [1, -1].forEach(s => {
    const dir = [Math.SQRT1_2, s * Math.SQRT1_2]; // (y, z) unit vector of the bank
    const at = d => [crankY + d * dir[0], d * dir[1]];
    const b = add(gEng, rbox(XE0 + 0.03, XE1 - 0.03, 0.075, 0.1, 0.1, 6, 0, 0), MAT.aluminium);
    b.position.set(0, ...at(0.15)); b.rotation.x = s * Math.PI / 4;
    const cc = add(gEng, rbox(XE0 + 0.04, XE1 - 0.04, 0.078, 0.03, 0.03, 5, 0, 0), MAT.red);
    cc.position.set(0, ...at(0.28)); cc.rotation.x = s * Math.PI / 4;
    [-1.3, -1.16, -1.02].forEach(x => {
      const coil = add(gEng, new THREE.CylinderGeometry(0.018, 0.018, 0.05, 12), MAT.black);
      const p = at(0.32); coil.position.set(x, p[0], p[1]); coil.rotation.x = s * Math.PI / 4;
      // exhaust primaries from the outer side of each bank, sweeping back to the turbine
      const port = [crankY + 0.125 * Math.SQRT1_2, s * 0.275 * Math.SQRT1_2]; // outer face of the cylinder head
      tube(gEng, [[x, port[0], port[1]], [x - 0.03, port[0] - 0.05, port[1] + s * 0.06], [x - 0.2, 0.32, s * 0.24],
        [-1.45, 0.4, s * 0.17], [-1.56, 0.46, s * 0.06]], 0.017, MAT.hotMetal, 36);
    });
  });
  add(gEng, rbox(XE0 + 0.05, XE1 - 0.05, 0.07, 0.05, 0.04, 4, 0.43, 0), MAT.carbon);
  tube(gEng, [[-1.66, 0.47, 0], [-1.9, 0.47, 0], [-2.2, 0.455, 0], [-2.36, 0.45, 0]], 0.042, MAT.hotMetal, 24);

  // turbocharger: compressor (front) and turbine (rear) on one shaft; no MGU-H in 2026
  const gTurbo = group('turbo', [-0.1, 0.55, 0]);
  add(gTurbo, new THREE.TorusGeometry(0.06, 0.04, 16, 32), MAT.aluminium, [-1.5, 0.47, 0], [0, Math.PI / 2, 0]);
  add(gTurbo, new THREE.CylinderGeometry(0.05, 0.05, 0.06, 24), MAT.aluminium, [-1.5, 0.47, 0], [0, 0, Math.PI / 2]);
  add(gTurbo, new THREE.CylinderGeometry(0.03, 0.03, 0.1, 16), MAT.gunmetal, [-1.57, 0.47, 0], [0, 0, Math.PI / 2]);
  add(gTurbo, new THREE.TorusGeometry(0.055, 0.038, 16, 32), MAT.hotMetal, [-1.63, 0.47, 0], [0, Math.PI / 2, 0]);
  add(gTurbo, new THREE.CylinderGeometry(0.045, 0.045, 0.05, 24), MAT.hotMetal, [-1.63, 0.47, 0], [0, 0, Math.PI / 2]);
  tube(gTurbo, [[-0.36, 0.85, 0], [-0.7, 0.76, 0], [-1.1, 0.64, 0], [-1.38, 0.56, 0], [-1.47, 0.49, 0]], 0.05, MAT.carbon, 40);
  [1, -1].forEach(s => tube(gTurbo, [[-1.5, 0.51, s * 0.05], [-1.44, 0.53, s * 0.12], [-1.3, 0.5, s * 0.08], [-1.24, 0.46, s * 0.02]], 0.022, MAT.aluminium, 16));

  // MGU-K on the front-left of the engine, geared to the crankshaft
  const gK = group('mguk', [0, 0.1, 0.35]);
  add(gK, new THREE.CylinderGeometry(0.065, 0.065, 0.2, 32), MAT.aluminium, [-1.0, 0.2, 0.2], [0, 0, Math.PI / 2]);
  add(gK, new THREE.CylinderGeometry(0.067, 0.067, 0.03, 32), MAT.hv, [-0.93, 0.2, 0.2], [0, 0, Math.PI / 2]);
  add(gK, new THREE.CylinderGeometry(0.067, 0.067, 0.03, 32), MAT.hv, [-1.07, 0.2, 0.2], [0, 0, Math.PI / 2]);

  // gearbox: structural casing carrying the rear suspension and crash structure
  const gGear = group('gearbox', [-0.4, 0.05, 0]);
  add(gGear, loft([
    { x: -2.2, w: 0.08, ht: 0.07, hb: 0.08, y: 0.31, n: 3.2 },
    { x: -1.85, w: 0.13, ht: 0.1, hb: 0.12, y: 0.31, n: 3.6 },
    { x: -1.6, w: 0.14, ht: 0.11, hb: 0.12, y: 0.31, n: 4 },
    { x: -1.43, w: 0.14, ht: 0.12, hb: 0.12, y: 0.3, n: 4 }
  ], -2.2, -1.43, 24, -2.2, -1.43), MAT.titanium);
  add(gGear, new THREE.CylinderGeometry(0.14, 0.14, 0.03, 32), MAT.gunmetal, [-1.43, 0.3, 0], [0, 0, Math.PI / 2]);

  // radiators angled inside each sidepod
  const gRad = group('radiators', null);
  [1, -1].forEach(s => {
    const g = group('radiators', [0, 0.15, s * 0.9], gRad);
    add(g, new THREE.BoxGeometry(0.5, 0.26, 0.045), MAT.fins, [0.12, 0.47, s * 0.52], [-s * 0.4, 0, 0]);
    add(g, new THREE.BoxGeometry(0.52, 0.02, 0.05), MAT.gunmetal, [0.12, 0.6, s * 0.47], [-s * 0.4, 0, 0]);
    add(g, new THREE.BoxGeometry(0.3, 0.18, 0.04), MAT.fins, [-0.5, 0.43, s * 0.44], [-s * 0.3, 0, 0]);
  });

  // steering wheel with display
  const gWheel = group('cockpit', [0, 0.45, 0]);
  const sw = add(gWheel, extrude([[-0.14, -0.05], [-0.14, 0.04], [-0.09, 0.08], [0.09, 0.08], [0.14, 0.04], [0.14, -0.05], [0.07, -0.08], [-0.07, -0.08]], 0.03), MAT.carbon);
  sw.rotation.y = Math.PI / 2; sw.position.set(0.6, 0.6, 0); sw.rotation.x = 0;
  const scr = add(gWheel, new THREE.PlaneGeometry(0.12, 0.06), MAT.screen, [0.584, 0.615, 0], [0, -Math.PI / 2, 0], { shared: true });
  [1, -1].forEach(s => add(gWheel, new THREE.CylinderGeometry(0.02, 0.02, 0.1, 12), MAT.black, [0.6, 0.6, s * 0.15]));
  [[0.06, 0.56, 0xff2a3c], [-0.06, 0.56, 0x3ddc84], [0.09, 0.64, 0xffd23f], [-0.09, 0.64, 0xffc800]].forEach(([z, y, c]) =>
    add(gWheel, new THREE.CylinderGeometry(0.01, 0.01, 0.012, 12), new THREE.MeshStandardMaterial({ color: C(c), emissive: C(c), emissiveIntensity: 0.4 }), [0.584, y, z], [0, 0, Math.PI / 2]));

  /* ================= INTERACTION & ANIMATION ================= */
  onSelect = keyName => {
    [...pickOut, ...pickIn].forEach(m => {
      if (m.userData.baseE === null) return;
      const on = keyName && m.userData.part === keyName;
      m.material.emissive.setHex(on ? 0xffc800 : m.userData.baseE);
      m.material.emissiveIntensity = on ? 0.35 : m.userData.baseEI;
    });
    needsRender = true; start();
  };

  let xrayT = 0, xrayTarget = 0;
  setXray = on => {
    xrayTarget = on ? 1 : 0;
    xrayBtn.setAttribute('aria-pressed', on);
    xrayBtn.textContent = on ? 'Show bodywork' : 'See inside';
    if (reduce) xrayT = xrayTarget;
    needsRender = true; start();
  };
  xrayBtn.addEventListener('click', () => setXray(!xrayTarget));
  function applyXray(t) {
    const show = t > 0.02;
    internalGroups.forEach(g => { g.visible = show; });
    extMeshes.forEach(m => {
      const sel = selected && m.userData.part === selected;
      const base = m.userData.part === 'tires' ? 0.22 : 0.1;
      const o = 1 - t * (1 - (sel ? Math.max(base, 0.5) : base));
      m.material.opacity = o;
      m.material.depthWrite = o > 0.98;
    });
  }

  let explodeT = 0, explodeTarget = 0;
  explodeBtn.addEventListener('click', () => {
    explodeTarget = explodeTarget ? 0 : 1;
    explodeBtn.setAttribute('aria-pressed', !!explodeTarget);
    explodeBtn.textContent = explodeTarget ? 'Put it back together' : 'Take it apart';
    if (reduce) explodeT = explodeTarget;
    needsRender = true; start();
  });

  let aeroT = 0, aeroTarget = 0;
  aeroBtn.addEventListener('click', () => {
    aeroTarget = aeroTarget ? 0 : 1;
    aeroBtn.setAttribute('aria-pressed', !!aeroTarget);
    aeroBtn.textContent = aeroTarget ? 'Corner mode' : 'Straight-line mode';
    if (reduce) aeroT = aeroTarget;
    needsRender = true; start();
  });

  let phi = 0.3, radius = 7.4, zoom = 1;
  pivot.rotation.y = -0.55;
  function placeCamera() {
    const r = radius * zoom;
    camera.position.set(0, 0.45 + r * Math.sin(phi), r * Math.cos(phi));
    camera.lookAt(0, 0.42, 0);
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight || w / 1.6;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    radius = camera.aspect < 1.4 ? 8.6 : 7.4;
    camera.updateProjectionMatrix(); placeCamera(); needsRender = true;
  }
  new ResizeObserver(resize).observe(stage);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let dragging = false, moved = 0, lastX = 0, lastY = 0, idleUntil = 0;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (xrayTarget) {
      const inHit = ray.intersectObjects(pickIn.filter(m => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; }), false)[0];
      if (inHit) return inHit.object.userData.part;
    }
    const hit = ray.intersectObjects(pickOut, false)[0];
    return hit ? hit.object.userData.part : null;
  }
  canvas.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId); stage.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (dragging) {
      const dxp = e.clientX - lastX, dyp = e.clientY - lastY;
      moved += Math.abs(dxp) + Math.abs(dyp);
      pivot.rotation.y += dxp * 0.009;
      if (e.pointerType === 'mouse') { phi = Math.min(1.2, Math.max(0.04, phi + dyp * 0.005)); placeCamera(); }
      lastX = e.clientX; lastY = e.clientY; idleUntil = performance.now() + 5000; needsRender = true; start();
    } else if (e.pointerType === 'mouse') {
      canvas.style.cursor = pick(e) ? 'pointer' : '';
    }
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false; stage.classList.remove('dragging');
    if (moved < 6 && e.type === 'pointerup') {
      const part = pick(e);
      select(part && part !== selected ? part : null);
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      pivot.rotation.y += e.key === 'ArrowRight' ? 0.2 : -0.2;
      idleUntil = performance.now() + 5000; needsRender = true; start();
    }
  });

  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let introStart = null, introDone = reduce, onScreen = false;
  if (!reduce) carRoot.position.x = -12;
  let last = null, prevX = carRoot.position.x;
  function start() { if (running || !onScreen) return; running = true; last = null; requestAnimationFrame(loop); }
  new IntersectionObserver(([en]) => {
    onScreen = en.isIntersecting;
    if (onScreen && introStart === null && !reduce) introStart = performance.now();
    if (onScreen) start();
  }, { threshold: 0.25 }).observe(stage);

  const approach = (v, target, dt, k) => Math.abs(target - v) < 0.001 ? target : v + (target - v) * Math.min(1, dt * k);
  function loop(now) {
    if (!onScreen || document.hidden) { running = false; return; }
    const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    let busy = false;
    if (!introDone && introStart !== null) {
      const t = Math.min(1, (now - introStart) / 2600);
      carRoot.position.x = -12 * (1 - ease(t));
      if (t >= 1) introDone = true;
      busy = true;
    }
    const vx = dt ? (carRoot.position.x - prevX) / dt : 0;
    prevX = carRoot.position.x;
    if (vx) spinners.forEach(s => { s.rotation.z -= (vx / 0.353) * dt; });
    if (introDone && !dragging && !reduce && now > idleUntil) { pivot.rotation.y += 0.15 * dt; busy = true; }

    const e0 = explodeT, x0 = xrayT, a0 = aeroT;
    explodeT = approach(explodeT, explodeTarget, dt, 3.5);
    xrayT = approach(xrayT, xrayTarget, dt, 5);
    aeroT = approach(aeroT, aeroTarget, dt, 4);
    const changed = e0 !== explodeT || x0 !== xrayT || a0 !== aeroT;
    const e = ease(explodeT);
    movers.forEach(m => m.obj.position.copy(m.base).addScaledVector(m.off, e));
    const a = ease(aeroT);
    flaps.forEach(f => { f.obj.rotation.z = f.corner + (f.straight - f.corner) * a; });
    applyXray(xrayT);
    ring.material.opacity = 0.35 * (1 - e * 0.6);
    const z = 1 + 0.18 * e;
    if (Math.abs(zoom - z) > 1e-4) { zoom = z; placeCamera(); }

    if (busy || changed || needsRender) { renderer.render(scene, camera); needsRender = false; }
    requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (document.fonts) document.fonts.ready.then(() => { textTextures.forEach(f => f()); needsRender = true; start(); });
  resize();
  applyXray(0);
  renderer.render(scene, camera);
})();
