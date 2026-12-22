/* ============ CONFIG: edit these ============ */
const CONFIG = {
  // Club email shown in the footer and used by the sponsor buttons.
  clubEmail: "whsmotorsportandstemclub@gmail.com",
  // Sign-ups go to the club's Google Form once you paste its PRE-FILLED LINK below.
  // When making that link, type exactly NAME, GRADE, INTEREST and EMAIL into the four
  // questions, so the site can tell which question is which.
  googleFormPrefill: "",
  // Until a Google Form link is set, sign-ups are emailed here through FormSubmit (formsubmit.co).
  signupTo: "whsmotorsportandstemclub@gmail.com"
};

(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  document.getElementById('year').textContent = new Date().getFullYear();

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ---------- email wiring ---------- */
  const emailLink = $('#emailLink');
  if (CONFIG.clubEmail) {
    emailLink.textContent = CONFIG.clubEmail;
    emailLink.href = 'mailto:' + CONFIG.clubEmail;
    $$('.sponsor-link').forEach(a => {
      a.href = 'mailto:' + CONFIG.clubEmail + '?subject=' +
        encodeURIComponent('Sponsorship: ' + a.dataset.tier) +
        '&body=' + encodeURIComponent('Hi WHS Motorsport & STEM Club,\n\nWe are interested in supporting the club. \n\nName:\nBusiness:\nPhone:\n');
    });
  } else {
    $('#emailLine').innerHTML = 'Message us on Instagram for sponsorship and questions.';
  }

  /* ---------- mobile nav ---------- */
  const menuBtn = $('.menu-btn');
  const links = $('#navLinks');
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* ---------- smooth scroll with sticky-nav offset ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#' ) { e.preventDefault(); return; }
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const navH = $('.nav').offsetHeight;
    const y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - (target.matches('.sec') ? 0 : navH + 12);
    window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
    if (links.classList.contains('open')) {
      links.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
    }
    const focusTarget = id === '#top' ? $('#heroTitle') : (target.querySelector('h2, h3') || target);
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
  });

  /* ---------- active nav link ---------- */
  const navMap = new Map($$('.nav-links a').map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navMap.forEach(a => a.removeAttribute('aria-current'));
        const a = navMap.get(en.target.id);
        if (a) a.setAttribute('aria-current', 'true');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navMap.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  /* ---------- project filters ---------- */
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.setAttribute('aria-pressed', 'false'));
    btn.setAttribute('aria-pressed', 'true');
    const f = btn.dataset.filter;
    let n = 0;
    $$('.project').forEach(p => {
      const show = f === 'all' || p.dataset.tags.split(' ').includes(f);
      p.hidden = !show;
      if (show) n++;
    });
    $('#filterStatus').textContent = n + ' project' + (n === 1 ? '' : 's') + ' shown';
  }));

  /* ---------- project details ---------- */
  $$('.more').forEach(btn => btn.addEventListener('click', () => {
    const d = document.getElementById(btn.getAttribute('aria-controls'));
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    d.classList.toggle('open', open);
    btn.firstChild.textContent = open ? 'Hide details ' : 'Show details ';
  }));

  /* ---------- schedule tabs ---------- */
  const tabs = $$('.tab');
  function selectTab(tab) {
    tabs.forEach(t => {
      const sel = t === tab;
      t.setAttribute('aria-selected', sel);
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next); next.focus();
    });
  });

  /* ---------- copy classroom code ---------- */
  $('#copyCode').addEventListener('click', async () => {
    const code = $('#classCode').textContent.trim();
    try { await navigator.clipboard.writeText(code); toast('Code copied: ' + code); }
    catch { toast('Code: ' + code); }
  });

  /* ---------- Google Form connection ---------- */
  // Turns a pre-filled link (with NAME, GRADE, INTEREST, EMAIL typed in) into the form's
  // submit address and the ID of each question.
  function parseGoogleForm(link) {
    try {
      if (!link) return null;
      const u = new URL(link.trim());
      if (!/docs\.google\.com$/.test(u.hostname) || !/\/forms\/.+\/viewform/.test(u.pathname)) return null;
      const ids = {};
      u.searchParams.forEach((v, k) => { if (/^entry\.\d+$/.test(k)) ids[v.trim().toUpperCase()] = k; });
      if (!['NAME', 'GRADE', 'INTEREST', 'EMAIL'].every(n => ids[n])) return null;
      return { action: u.origin + u.pathname.replace(/\/viewform$/, '/formResponse'), ids };
    } catch (e) { return null; }
  }

  /* ---------- join form ---------- */
  const form = $('#joinForm');
  const fields = {
    name: v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 3,
    grade: v => v !== '',
    interest: v => v !== '',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    consent: v => v === true
  };
  function check(id) {
    const el = document.getElementById(id);
    const ok = fields[id](el.type === 'checkbox' ? el.checked : el.value);
    el.closest('.field').classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', !ok);
    return ok;
  }
  Object.keys(fields).forEach(id => {
    const el = document.getElementById(id);
    if (el.type === 'checkbox') { el.addEventListener('change', () => check(id)); return; }
    el.addEventListener('blur', () => { if (el.value) check(id); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) check(id); });
  });
  const signupBtn = $('#signupBtn'), formError = $('#formError');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    formError.hidden = true;
    const bad = Object.keys(fields).filter(id => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    const first = data.name.trim().split(/\s+/)[0];

    signupBtn.disabled = true; signupBtn.textContent = 'Sending…';
    try {
      if (data._honey) throw new Error('spam');            // hidden field only bots fill in
      const gf = parseGoogleForm(CONFIG.googleFormPrefill);
      if (gf) {
        const body = new URLSearchParams();
        body.append(gf.ids.NAME, data.name.trim());
        body.append(gf.ids.GRADE, data.grade);
        body.append(gf.ids.INTEREST, data.interest);
        body.append(gf.ids.EMAIL, data.email.trim());
        // Google Forms doesn't allow reading the reply from another site ("no-cors"),
        // so a completed request counts as sent; a network failure still throws.
        await fetch(gf.action, { method: 'POST', mode: 'no-cors', body });
      } else if (CONFIG.signupTo) {
        const res = await fetch('https://formsubmit.co/ajax/' + CONFIG.signupTo, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            'Name': data.name.trim(),
            'Grade': data.grade,
            'Area of interest': data.interest,
            email: data.email.trim(),               // also sets Reply-To, so you can reply to the student
            _subject: 'New club sign-up: ' + data.name.trim(),
            _template: 'table',
            _honey: ''
          })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === 'false') {
          const e = new Error(out.message || ('Request failed with status ' + res.status));
          e.fromService = !!out.message;
          throw e;
        }
      } else {
        throw new Error('not-configured');
      }
    } catch (err) {
      console.error('Sign-up error:', err);
      if (err.message === 'spam') { /* quietly ignore bots */ }
      else {
        const msg = String(err.message || '');
        formError.textContent =
          msg === 'not-configured' ? 'Sign-ups are being set up right now. Please message us on Instagram for now.'
          : /activat/i.test(msg) ? 'Almost there: the club email needs a one-time activation. Check whsmotorsportandstemclub@gmail.com (including Spam) for an email from FormSubmit, click "Activate Form," then submit again.'
          : err.fromService ? 'Sign-up failed: ' + msg + ' Please try again, or message us on Instagram.'
          : "Sorry, your sign-up didn't go through. Check your connection and try again, or message us on Instagram.";
        formError.hidden = false;
        signupBtn.disabled = false; signupBtn.textContent = 'Sign me up';
        return;
      }
    }
    signupBtn.disabled = false; signupBtn.textContent = 'Sign me up';
    $('#successTitle').textContent = "You're signed up, " + first + '.';
    $('#successMsg').textContent = 'See you at WIN Red in Room C206. We saved you a spot in ' + data.interest + '. Join the Google Classroom with code xpep4iwi for updates.';
    $('#formFields').style.display = 'none';
    const s = $('#success'); s.classList.add('show'); s.focus();
  });
  $('#another').addEventListener('click', () => {
    form.reset();
    $('#success').classList.remove('show');
    $('#formFields').style.display = 'flex';
    $('#name').focus();
  });

  /* ---------- hero telemetry: a simple F1 lap-time simulation ---------- */
  // 1) corner speed from radius + downforce grip, 2) accelerate/brake between corners
  // with F1-level limits, 3) throttle derived from what the car is doing.
  const path = $('#trackPath');
  const car = $('#car');
  const L = path.getTotalLength();
  const N = 400;
  const TRACK_M = 5200;          // circuit length in meters
  const ds = TRACK_M / N;        // meters per sample
  const G = 9.81;
  const VMAX = 322 / 3.6;        // drag-limited top speed, m/s

  // sample the circuit, starting at the start/finish line
  let pts = [];
  for (let i = 0; i < N; i++) pts.push(path.getPointAtLength(i / N * L));
  let s0 = 0, best = Infinity;
  pts.forEach((p, i) => { const d = (p.x - 190) ** 2 + (p.y - 225) ** 2; if (d < best) { best = d; s0 = i; } });
  pts = pts.slice(s0).concat(pts.slice(0, s0));
  const heading = pts.map((p, i) => { const q = pts[(i + 1) % N]; return Math.atan2(q.y - p.y, q.x - p.x); });

  // corner radius (m) from how fast the heading turns
  const K = 3;
  let radius = heading.map((_, i) => {
    let d = heading[(i + K) % N] - heading[(i - K + N) % N];
    d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    return d < 1e-4 ? Infinity : (2 * K * ds) / d;
  });
  radius = radius.map((_, i) => Math.min(radius[(i - 1 + N) % N], radius[i], radius[(i + 1) % N]));

  // max cornering speed: mechanical grip ~1.3 g, plus downforce that grows with v^2
  // (above a radius of ~360 m the car is flat out). Race trim: fuel load and tire wear
  // cost a little grip compared with a qualifying lap.
  const vCorner = radius.map(r => {
    if (!isFinite(r)) return VMAX;
    const den = 1 - r / 360;
    return den <= 0.03 ? VMAX : Math.min(VMAX, Math.sqrt(1.3 * G * r / den));
  });
  const aAcc = v => Math.max(0, 11.5 * (1 - (v / VMAX) ** 2));   // ~0-100 km/h in 2.6 s, fades with drag
  const aBrk = v => G * (2.3 + 3.2 * (v / VMAX) ** 2);           // ~2.3 g slow, ~5.5 g at top speed

  const v = vCorner.slice();
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; v[j] = Math.min(v[j], Math.sqrt(v[i] ** 2 + 2 * aAcc(v[i]) * ds)); }
  for (let pass = 0; pass < 2; pass++)
    for (let i = N - 1; i >= 0; i--) { const j = (i + 1) % N; v[i] = Math.min(v[i], Math.sqrt(v[j] ** 2 + 2 * aBrk(v[j]) * ds)); }

  const dts = v.map((vi, i) => ds / ((vi + v[(i + 1) % N]) / 2));
  const tCum = [0]; dts.forEach((d, i) => tCum.push(tCum[i] + d));
  const LAP = tCum[N];

  // throttle: 0 under braking, 100 when accelerating or at top speed,
  // a light maintenance throttle through the apex; driver can't snap it open instantly
  const raw = v.map((vi, i) => {
    const a = (v[(i + 1) % N] ** 2 - vi ** 2) / (2 * ds);
    if (a < -1.5) return 0;
    if (a > 0.4 || vi > VMAX * 0.985) return 100;
    return 20 + 60 * (vi / VMAX);
  });
  // race craft: lift and coast for ~0.3 s before big braking zones to save fuel and brakes
  for (let i = 0; i < N; i++) {
    const p = (i - 1 + N) % N;
    if (raw[i] === 0 && raw[p] > 0 && v[i] * 3.6 > 250) {
      let k = p, t = 0;
      while (t < 0.3) { raw[k] = 0; t += ds / v[k]; k = (k - 1 + N) % N; }
    }
  }
  const throttle = new Array(N);
  let cur = 100;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
    const up = 220 * dts[i], down = 1000 * dts[i];   // ~0.45 s to floor it, ~0.1 s to lift
    cur = raw[i] > cur ? Math.min(raw[i], cur + up) : Math.max(raw[i], cur - down);
    throttle[i] = cur;
  }

  const kmh = v.map(x => x * 3.6);
  const sMin = Math.min(...kmh), sMax = Math.max(...kmh);
  const X = i => (i / N * 400).toFixed(1);
  const close = arr => arr.concat([arr[0]]);
  $('#traceLine').setAttribute('points', close(kmh).map((s, i) =>
    X(i) + ',' + (54 - (s - sMin) / (sMax - sMin) * 48).toFixed(1)).join(' '));
  const thrY = t => (96 - t / 100 * 28).toFixed(1);
  const thrPts = close(throttle).map((t, i) => X(i) + ',' + thrY(t)).join(' ');
  $('#thrLine').setAttribute('points', thrPts);
  $('#thrFill').setAttribute('points', '0,96 ' + thrPts + ' 400,96');

  const cursor = $('#traceCursor');
  const rSpeed = $('#rSpeed'), rLap = $('#rLap'), rThr = $('#rThrottle');
  function placeAt(t) {
    t = ((t % LAP) + LAP) % LAP;
    let lo = 0, hi = N - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (tCum[mid] <= t) lo = mid; else hi = mid - 1; }
    const i = lo, j = (i + 1) % N, f = (t - tCum[i]) / dts[i];
    const x = pts[i].x + (pts[j].x - pts[i].x) * f, y = pts[i].y + (pts[j].y - pts[i].y) * f;
    car.setAttribute('cx', x.toFixed(1)); car.setAttribute('cy', y.toFixed(1));
    const cx = ((i + f) / N * 400).toFixed(1);
    cursor.setAttribute('x1', cx); cursor.setAttribute('x2', cx);
    rSpeed.textContent = Math.round(kmh[i] + (kmh[j] - kmh[i]) * f);
    rThr.textContent = Math.round(throttle[i] + (throttle[j] - throttle[i]) * f) + '%';
    const m = Math.floor(t / 60), sec = (t % 60).toFixed(3).padStart(6, '0');
    rLap.textContent = m + ':' + sec;
  }

  if (reduceMotion) { placeAt(LAP * 0.35); return; }

  const playback = LAP / 12;     // show a full lap in about 12 seconds
  let simT = 0, last = null, visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; last = null; });
  function frame(ts) {
    if (!visible) { requestAnimationFrame(frame); return; }
    if (last === null) last = ts;
    simT = (simT + Math.min(0.05, (ts - last) / 1000) * playback) % LAP;
    last = ts;
    placeAt(simT);
    requestAnimationFrame(frame);
  }
  placeAt(0);
  setTimeout(() => requestAnimationFrame(frame), 1500);
})();

/* ================= PAGE MOTION: headline fitting, flags, photo rush ================= */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = s => [...document.querySelectorAll(s)];

  /* Poster lines stretch their letter width to fill the screen exactly */
  const fits = $$('.fit');
  function fit() {
    fits.forEach(el => {
      el.style.fontSize = ''; el.style.width = 'max-content';
      const cs = getComputedStyle(el.parentElement), room = el.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const at = w => { el.style.fontStretch = w + '%'; return el.getBoundingClientRect().width; };
      let lo = 50, hi = 150;
      if (at(50) > room) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * room / at(50) * .995 + 'px';
      else if (at(150) > room) { for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; at(m) > room ? hi = m : lo = m; } at(lo); }
      el.style.width = '';
    });
  }
  let fw = 0; const refit = () => { if (innerWidth !== fw) { fw = innerWidth; fit(); } };
  fit(); addEventListener('resize', refit); if (document.fonts) document.fonts.load('900 40px Anybody').then(fit, fit);

  /* Flag in the nav follows the section you're in */
  const FLAGS = { green: ['#00a94f', 'Green flag', ': go'], blue: ['#1436e8', 'Blue flag', ': faster car behind'], red: ['#d3071a', 'Red flag', ': session stopped'],
    white: ['#f3f4ef', 'White flag', ': slow car ahead'], yellow: ['#ffc800', 'Yellow flag', ': slow down'], chq: ['', 'Chequered flag', ': finish'] };
  const flag = document.getElementById('flag'); const flagged = $$('[data-flag]'); let curFlag = 'green';

  /* Photos fly out of the distance and past you */
  const rush = document.getElementById('rush'), head = document.getElementById('rushHead'), shots = $$('.shot');
  if (reduce) rush.classList.add('static');
  const arts = $$('.project-art img');

  let last = scrollY, lean = 0, raf = 0;
  function tick() {
    raf = 0; const vh = innerHeight, y = scrollY;
    let f = 'green'; flagged.forEach(s => { if (s.getBoundingClientRect().top < vh * .5) f = s.dataset.flag; });
    if (f !== curFlag) { curFlag = f; const [c, n, m] = FLAGS[f]; flag.classList.toggle('chq', f === 'chq'); flag.style.setProperty('--f', c || '#000'); flag.lastElementChild.innerHTML = n + '<b>' + m + '</b>'; }
    if (reduce) return;
    lean += (Math.max(-1, Math.min(1, (y - last) / 90)) * -11 - lean) * .2; last = y;
    document.documentElement.style.setProperty('--lean', lean.toFixed(2) + 'deg');
    const r = rush.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = Math.max(0, -r.top / (r.height - vh)), phone = innerWidth / vh < .85;
      head.style.opacity = Math.max(0, 1 - Math.max(0, p - .07) * 14); head.style.visibility = p > .15 ? 'hidden' : '';
      shots.forEach((s, i) => {
        const q = (p - .1 - i * .155) / .3, z = -3600 + q * 4300;            // q 0: far away, 1: past the camera
        if (q < 0 || q > 1.02) { s.style.opacity = 0; s.style.visibility = 'hidden'; return; }
        const side = i % 2 ? 1 : -1, x = side * (phone ? 5 : 23), tilt = -side * (phone ? 6 : 16) * (1 - q * .5);
        s.style.visibility = ''; s.style.zIndex = Math.round(q * 100);
        s.style.opacity = Math.min(1, q * 5) * Math.min(1, (1.02 - q) * 9);
        s.style.transform = 'translate(-50%,-50%) translate3d(' + x + 'vw,' + (phone ? -4 : -3 + (i % 3) * 3) + 'vh,' + z.toFixed(0) + 'px) rotateY(' + tilt.toFixed(2) + 'deg)';
      });
    }
    arts.forEach(im => { const a = im.parentElement.getBoundingClientRect(); if (a.bottom > 0 && a.top < vh) im.style.setProperty('--py', ((a.top + a.height / 2 - vh / 2) / vh * -9).toFixed(2) + '%'); });
    if (Math.abs(lean) > .05) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); tick();

  /* The F1 teardown loads only when you get near it */
  const stage = document.getElementById('carStage');
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
  const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); script('js/three-r128.min.js').catch(() => {}).then(() => script('js/garage.js')); }, { rootMargin: '1500px' });
  near.observe(stage);
})();
