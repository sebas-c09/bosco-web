/* =============================================================
   Bosco Hábitat Rural — comportamiento
   Un solo bucle de scroll (requestAnimationFrame) para todo.
   ============================================================= */
(() => {
  'use strict';

  /* ---------- datos de contacto ---------- */
  const WHATSAPP = '573115014713';           // código de país + número, solo dígitos
  const TEL_VISIBLE = '311 501 4713';

  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIn = t => t * t * t;

  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  let RM = mqReduce.matches;
  const SMALL = matchMedia('(max-width: 900px)').matches;   // define el tamaño de la órbita al cargar

  /* =============================================================
     TEMA DÍA / NOCHE
     ============================================================= */
  const themeBtn = $('#themeBtn'), themeLbl = $('#themeLbl'), metaTheme = $('meta[name="theme-color"]');
  function paintTheme() {
    const day = root.dataset.theme === 'day';
    themeLbl.textContent = day ? 'Día' : 'Noche';
    themeBtn.setAttribute('aria-label', day ? 'Cambiar a modo noche' : 'Cambiar a modo día');
    if (metaTheme) metaTheme.content = day ? '#efe9dd' : '#0f120d';
  }
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'day' ? 'night' : 'day';
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('bosco-tema', next); } catch (e) { /* modo privado */ }
      paintTheme();
    };
    if (!d.startViewTransition || RM) { apply(); return; }
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = d.startViewTransition(apply);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });
  paintTheme();

  /* =============================================================
     CABECERA Y MENÚ
     ============================================================= */
  const bar = $('#bar'), menu = $('#menu'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    bar.classList.toggle('menu-open', open);
    root.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* =============================================================
     1 · APERTURA — la niebla se levanta y el nombre se esconde
         detrás de las montañas
     ============================================================= */
  const open = $('#inicio'), openStick = $('.open__stick', open), openBox = $('#openBox');
  const fog = $('#openFog'), frontFog = $('#frontFog'), word = $('#openWord'), openCopy = $('.open__copy', open);
  const IMG_AR = 1920 / 1072;
  let wordFs = 100;
  // altura del horizonte (px de la imagen de 1920) cada 96 px de ancho, medida del recorte del cielo
  const SKYLINE = [413, 417, 416, 419, 418, 394, 405, 387, 408, 362, 352, 342, 332, 322, 313, 326, 343, 317, 314, 325];

  function layoutWord() {
    const W = openStick.clientWidth, H = openStick.clientHeight;
    const s = Math.max(W / 1920, H / 1072), oy = (H - 1072 * s) / 2;
    const barH = bar.offsetHeight;
    word.style.fontSize = '100px';
    word.style.transform = 'none';
    const spans = word.children;
    let w = 0;
    for (const sp of spans) w += sp.offsetWidth;
    w += 2 * (spans.length - 1);                         // separación .02em a 100px
    let base = 452 * s + oy;                             // línea del horizonte (px de la imagen → pantalla)
    let fs = 100 * Math.min(W * (W < 640 ? 0.9 : 0.88), 1920 * s * 0.9) / w;
    if (W < H) {
      // pantalla vertical: el techo de la casa ocupa casi todo el ancho visible,
      // así que el nombre se apoya justo encima y solo su base queda detrás
      const opx = parseFloat(getComputedStyle(open).getPropertyValue('--opx')) || 50;
      const off = opx / 100 * (1920 * s - W), x0 = off / s, x1 = (off + W) / s;
      let ytop = 1072;
      SKYLINE.forEach((yy, i) => { const x = i * 96 + 48; if (x >= x0 - 48 && x <= x1 + 48) ytop = Math.min(ytop, yy); });
      base = ytop * s + oy + 0.2 * fs;
    }
    fs = Math.min(fs, (base - barH - 14) / 0.8);
    wordFs = Math.max(fs, 40);
    word.style.fontSize = wordFs.toFixed(1) + 'px';
    word.style.top = (base - wordFs * 0.8).toFixed(1) + 'px';
  }

  function updOpen(y, H) {
    const span = open.offsetHeight - H;
    if (y > open.offsetTop + open.offsetHeight + H && open.dataset.done) return;
    open.dataset.done = y > open.offsetTop + open.offsetHeight ? '1' : '';
    const p = clamp((y - open.offsetTop) / span);
    const f = smooth(clamp(p / 0.55));
    fog.style.opacity = (1 - f).toFixed(3);
    frontFog.style.opacity = (1 - f).toFixed(3);
    word.style.opacity = (0.8 + 0.2 * f).toFixed(3);
    if (!RM) {
      const sink = easeIn(clamp((p - 0.2) / 0.8)) * wordFs * 0.82;
      word.style.transform = `translate3d(0,${sink.toFixed(1)}px,0)`;
      openBox.style.transform = `scale(${(1 + 0.13 * smooth(p)).toFixed(4)})`;
    }
    const c = clamp((p - 0.7) / 0.26);
    openCopy.style.opacity = (1 - c).toFixed(3);
    openCopy.style.transform = c > 0 ? `translate3d(0,${(-c * 48).toFixed(1)}px,0)` : '';
    openCopy.style.visibility = c >= 1 ? 'hidden' : '';
    open.classList.toggle('is-moving', p > 0.02);
  }

  /* =============================================================
     2 · LA OBRA — secuencia ligada al scroll con giros de cámara
     ============================================================= */
  const obra = $('#obra'), stage = $('#stage'), obraStick = $('.obra__stick', obra);
  const shotEl = {};
  $$('.shot', stage).forEach(el => { shotEl[el.dataset.k] = el; });

  /* tr = transición para ENTRAR a la escena:
     fade  → mismo encuadre, la obra avanza (fundido)
     push  → la cámara entra hacia un punto (o = punto en la escena anterior)
     orbitR / orbitL → la cámara gira alrededor de la casa
     f = punto de interés horizontal (0–1), para encuadrar en celular */
  const SCENES = [
    { k: '1',     u: 1.0, c: 0, g: 'a', f: 0.42 },
    { k: '2',     u: 1.0, c: 1, g: 'a', f: 0.42, tr: 'fade' },
    { k: '3',     u: 1.1, c: 2, g: 'b', f: 0.66, tr: 'push', o: [0.42, 0.52] },
    { k: '4',     u: 1.0, c: 3, g: 'b', f: 0.66, tr: 'fade' },
    { k: '5',     u: 1.1, c: 4, g: 'b', f: 0.66, tr: 'fade' },
    { k: 'orbit', u: 2.4, c: 5, g: 'b', f: 0.68, tr: 'fade', orbit: true },
    { k: '6',     u: 1.0, c: 5, g: 'c', f: 0.48, tr: 'orbitR' },
    { k: '7',     u: 1.1, c: 6, g: 'd', f: 0.50, tr: 'push', o: [0.47, 0.70] },
    { k: '8',     u: 1.3, c: 7, g: 'e', f: 0.52, tr: 'orbitL' }
  ];
  const T = 0.55;                                       // ancho de cada transición (en unidades)
  let U = 0;
  SCENES.forEach(s => { s.a = U; U += s.u; s.b = U; s.el = shotEl[s.k]; s.media = s.orbit ? s.el : $('img', s.el); s.vis = -1; });
  const groups = {};
  SCENES.forEach(s => {
    const g = groups[s.g] || (groups[s.g] = { a: Infinity, b: -Infinity });
    g.a = Math.min(g.a, s.a - T); g.b = Math.max(g.b, s.b + T);
  });

  const chaps = $$('.chap', obra), rulerItems = $$('.ruler li', obra), meter = $('#meter');
  const lastCta = $('.chap[data-c="7"] .btn', obra);
  let curChap = -1;

  function objPos(f, cw, ch) {
    const iw = ch * IMG_AR;
    if (iw <= cw + 1) return 50;
    return clamp((f * iw - cw / 2) / (iw - cw)) * 100;
  }
  function mapPoint(pt, posX, cw, ch) {        // punto de la imagen → % del contenedor
    const iw = Math.max(cw, ch * IMG_AR), ih = Math.max(ch, cw / IMG_AR);
    const x = (pt[0] * iw - posX / 100 * (iw - cw)) / cw * 100;
    const yy = (pt[1] * ih - 0.5 * (ih - ch)) / ch * 100;
    return `${x.toFixed(1)}% ${yy.toFixed(1)}%`;
  }
  function layoutShots() {
    const cw = obraStick.clientWidth, ch = obraStick.clientHeight;
    SCENES.forEach(s => {
      s.pos = objPos(s.f, cw, ch);
      s.media.style.objectPosition = `${s.pos.toFixed(1)}% 50%`;
    });
    SCENES.forEach((s, i) => {
      if (s.tr === 'push') s.origin = mapPoint(s.o, SCENES[i - 1].pos, cw, ch);
    });
  }

  function applyShot(s, op, sc, tx, ry, blur, origin) {
    const el = s.el;
    if (op <= 0.001) {
      if (s.vis !== 0) { el.style.visibility = 'hidden'; el.style.opacity = '0'; s.vis = 0; }
      return;
    }
    if (s.vis !== 1) { el.style.visibility = 'visible'; s.vis = 1; }
    el.style.opacity = op.toFixed(3);
    if (RM) { el.style.transform = ''; el.style.filter = ''; return; }
    el.style.transformOrigin = origin || '';
    el.style.transform = `translate3d(${tx.toFixed(2)}%,0,0) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    el.style.filter = blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : '';
  }

  function updObra(y, H) {
    const top = obra.offsetTop, span = obra.offsetHeight - H;
    if (y < top - H * 1.2 || y > top + span + H) return;
    const p = clamp((y - top) / span);
    const u = p * U;
    const blurMax = SMALL ? 0 : 9;
    let active = 0;

    SCENES.forEach((s, i) => {
      const next = SCENES[i + 1];
      const mIn = i === 0 ? 1 : smooth(clamp((u - (s.a - T / 2)) / T));
      const mOut = next ? smooth(clamp((u - (s.b - T / 2)) / T)) : 0;
      if (i > 0 && u >= s.a) active = i;
      if (mIn <= 0 || mOut >= 1) { applyShot(s, 0); return; }

      const g = groups[s.g];
      const gt = clamp((u - g.a) / (g.b - g.a));
      let sc = 1.035 + 0.075 * gt, tx = -1.4 * gt, ry = 0, blur = 0, origin = '';

      // salida hacia la siguiente escena
      if (next && mOut > 0) {
        if (next.tr === 'push') { sc *= 1 + 0.7 * mOut; blur += blurMax * mOut; origin = next.origin; }
        else if (next.tr === 'orbitR' || next.tr === 'orbitL') {
          const dir = next.tr === 'orbitR' ? 1 : -1;
          ry -= dir * 16 * mOut; tx -= dir * 5 * mOut; sc *= 1 + 0.22 * mOut; blur += blurMax * 0.8 * mOut;
        }
      }
      // entrada desde la escena anterior
      if (i > 0 && mIn < 1) {
        const k = 1 - mIn;
        if (s.tr === 'push') { sc *= 1 + 0.28 * k; blur += blurMax * k; }
        else if (s.tr === 'orbitR' || s.tr === 'orbitL') {
          const dir = s.tr === 'orbitR' ? 1 : -1;
          ry += dir * 16 * k; tx += dir * 5 * k; sc *= 1 + 0.22 * k; blur += blurMax * 0.8 * k;
        }
      }
      applyShot(s, mIn, sc, tx, ry, blur, origin);

      if (s.orbit) {
        const t = clamp((u - (s.a + T / 2)) / (s.b - s.a - T));
        orbitWant(Math.round(t * (ORBIT_N - 1)));
      }
    });

    const c = SCENES[active].c;
    if (c !== curChap) {
      chaps.forEach((el, i) => {
        const on = i === c;
        el.classList.toggle('is-on', on);
        if (i > 0) el.setAttribute('aria-hidden', String(!on));
      });
      rulerItems.forEach((li, i) => { li.classList.toggle('is-on', i === c); li.classList.toggle('is-done', i < c); });
      if (lastCta) lastCta.tabIndex = c === 7 ? 0 : -1;
      setRotulo(c);
      curChap = c;
    }
    meter.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  /* ---------- órbita real alrededor de la casa (47 fotogramas) ---------- */
  const ORBIT_N = 47;
  const cv = $('#orbit'), ctx = cv.getContext('2d');
  const orbitDir = SMALL ? 'img/orbita-m/' : 'img/orbita/';
  if (SMALL) { cv.width = 880; cv.height = 492; }
  const frames = new Array(ORBIT_N);
  let want = 0, drawn = -1, orbitStarted = false;

  function nearestFrame(i) {
    for (let k = 0; k < ORBIT_N; k++) {
      if (frames[i - k]) return i - k;
      if (frames[i + k]) return i + k;
    }
    return -1;
  }
  function drawOrbit() {
    const j = nearestFrame(want);
    if (j < 0 || j === drawn) return;
    ctx.drawImage(frames[j], 0, 0, cv.width, cv.height);
    drawn = j;
  }
  function orbitWant(i) { if (i !== want) { want = i; drawOrbit(); } }
  function loadOrbit() {
    if (orbitStarted) return;
    orbitStarted = true;
    const order = [], seen = new Set();
    [24, 12, 6, 3, 1].forEach(step => {
      for (let i = 0; i < ORBIT_N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    });
    if (!seen.has(ORBIT_N - 1)) order.splice(1, 0, ORBIT_N - 1);
    let qi = 0;
    const next = () => {
      if (qi >= order.length) return;
      const i = order[qi++], im = new Image();
      im.decoding = 'async';
      im.src = orbitDir + String(i).padStart(2, '0') + '.webp';
      (im.decode ? im.decode() : new Promise((res, rej) => { im.onload = res; im.onerror = rej; }))
        .then(() => { frames[i] = im; drawOrbit(); })
        .catch(() => {})
        .finally(next);
    };
    for (let k = 0; k < 4; k++) next();
  }

  /* =============================================================
     RÓTULO DE PLANO + CABECERA SÓLIDA
     ============================================================= */
  const waBtn = $('.wa'), contactSec = $('#contacto');
  const rotulo = $('#rotulo'), rotN = $('#rotN'), rotT = $('#rotT'), rotL = $('#rotL');
  const STAGES = rulerItems.map(li => li.textContent.trim());
  function setRotulo(c) {
    const n = String(c + 1).padStart(2, '0');
    rotN.textContent = n; rotL.textContent = n; rotT.textContent = STAGES[c] || '';
  }

  function updChrome(y, H) {
    const top = obra.offsetTop, end = top + obra.offsetHeight;
    bar.classList.toggle('is-solid', y > end - bar.offsetHeight);
    rotulo.classList.toggle('is-on', y > top - H * 0.3 && y < end - H * 1.2);
    waBtn.classList.toggle('is-away', y < end - H * 0.6 || y > contactSec.offsetTop - H * 0.4);
  }

  /* =============================================================
     PARALLAX DE IMÁGENES
     ============================================================= */
  const par = $$('[data-parallax]').map(img => ({ img, box: img.closest('.step__img, .pledge__bg'), on: false }));
  const parIO = new IntersectionObserver(entries => {
    entries.forEach(en => { const it = par.find(p => p.box === en.target); if (it) it.on = en.isIntersecting; });
  }, { rootMargin: '10% 0px' });
  par.forEach(p => p.box && parIO.observe(p.box));
  function updPar(H) {
    if (RM) return;
    par.forEach(p => {
      if (!p.on) return;
      const r = p.box.getBoundingClientRect();
      const q = clamp((H - r.top) / (H + r.height));
      const extra = p.img.offsetHeight - p.box.clientHeight;
      p.img.style.setProperty('--py', (-q * extra).toFixed(1) + 'px');
    });
  }

  /* =============================================================
     BUCLE ÚNICO
     ============================================================= */
  let ticking = false;
  function frame() {
    ticking = false;
    const y = window.scrollY, H = openStick.clientHeight || innerHeight;
    updOpen(y, H);
    updObra(y, H);
    updChrome(y, H);
    updPar(H);
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function layout() { layoutWord(); layoutShots(); request(); }

  addEventListener('scroll', request, { passive: true });
  let rz;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
  mqReduce.addEventListener('change', e => {
    RM = e.matches;
    SCENES.forEach(s => { s.el.style.transform = ''; s.el.style.filter = ''; });
    word.style.transform = ''; openBox.style.transform = '';
    layout();
  });

  new IntersectionObserver(entries => {
    if (entries.some(en => en.isIntersecting)) loadOrbit();
  }, { rootMargin: '150% 0px' }).observe(obra);

  /* =============================================================
     3 · ANTES / DESPUÉS — sigue al cursor; en celular, arrastrar
     ============================================================= */
  const ba = $('#ba'), baR = $('#baRange');
  let baTouched = false, baDrag = false, baDownX = 0, baHint = 0;
  function setBA(pct) {
    pct = clamp(pct, 0, 100);
    ba.style.setProperty('--x', pct.toFixed(2) + '%');
    baR.value = String(Math.round(pct));
    baR.setAttribute('aria-valuetext', `${Math.round(100 - pct)} % casa terminada`);
  }
  const baPct = e => { const r = ba.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  const touchBA = () => { baTouched = true; cancelAnimationFrame(baHint); };
  ba.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || baDrag) { touchBA(); setBA(baPct(e)); }
  });
  ba.addEventListener('pointerdown', e => {
    baDownX = e.clientX;
    if (e.pointerType === 'mouse') { touchBA(); setBA(baPct(e)); return; }
    baDrag = true;
  });
  ba.addEventListener('pointerup', e => {
    if (baDrag && Math.abs(e.clientX - baDownX) < 6) { touchBA(); setBA(baPct(e)); }
    baDrag = false;
  });
  ba.addEventListener('pointercancel', () => { baDrag = false; });
  baR.addEventListener('input', () => { touchBA(); setBA(+baR.value); });
  setBA(50);

  // pista: la línea se mueve sola una vez para mostrar que se puede usar
  const baIO = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    baIO.disconnect();
    if (baTouched || RM) return;
    const keys = [50, 26, 74, 50], dur = 2600, t0 = performance.now();
    const step = now => {
      if (baTouched) return;
      const t = clamp((now - t0) / dur), seg = Math.min(2, Math.floor(t * 3)), lt = smooth(t * 3 - seg);
      setBA(keys[seg] + (keys[seg + 1] - keys[seg]) * lt);
      if (t < 1) baHint = requestAnimationFrame(step);
    };
    setTimeout(() => { if (!baTouched) baHint = requestAnimationFrame(step); }, 350);
  }, { threshold: 0.55 });
  baIO.observe(ba);

  /* =============================================================
     4 · SERVICIOS — índice con vista previa
     ============================================================= */
  const rows = $$('.idx__row'), pics = $$('.idx__pic');
  const tipo = $('#f-tipo'), msg = $('#f-msg');
  const SRV_TIPO = {
    srv1: 'Casa campestre llave en mano', srv2: 'Diseño y licencia', srv3: 'Remodelación o ampliación',
    srv4: 'Piscina y exteriores', srv5: 'Otro', srv6: 'Otro'
  };
  function pick(row) {
    if (row.classList.contains('is-on')) return;
    rows.forEach(r => r.classList.toggle('is-on', r === row));
    pics.forEach(p => p.classList.toggle('is-on', p.dataset.img === row.dataset.img));
  }
  rows.forEach(r => {
    r.addEventListener('mouseenter', () => pick(r));
    r.addEventListener('focus', () => pick(r));
    r.addEventListener('click', () => {
      const v = SRV_TIPO[r.dataset.img];
      if (v) tipo.value = v;
      if (v === 'Otro' && !msg.value.trim()) msg.value = 'Me interesa: ' + $('.idx__t', r).textContent + '. ';
    });
  });

  /* =============================================================
     REVELADO DE IMÁGENES AL ENTRAR
     ============================================================= */
  const revIO = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revIO.unobserve(en.target); } });
  }, { threshold: 0.18 });
  $$('[data-reveal]').forEach(el => revIO.observe(el));

  /* =============================================================
     7 · PREGUNTAS — acordeón exclusivo en navegadores antiguos
     ============================================================= */
  const faqs = $$('#faq details');
  if (!('name' in HTMLDetailsElement.prototype)) {
    faqs.forEach(dt => dt.addEventListener('toggle', () => {
      if (dt.open) faqs.forEach(o => { if (o !== dt) o.open = false; });
    }));
  }

  /* =============================================================
     8 · FORMULARIO → WhatsApp con el mensaje listo
     ============================================================= */
  const form = $('#form'), ok = $('#ok');
  const fNombre = $('#f-nombre'), fTel = $('#f-tel'), fLugar = $('#f-lugar');
  function fieldErr(input, errEl, text) {
    const field = input.closest('.field');
    field.classList.toggle('has-err', !!text);
    errEl.textContent = text || '';
    if (text) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', errEl.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  }
  [fNombre, fTel].forEach(inp => inp.addEventListener('input', () => {
    if (inp.getAttribute('aria-invalid')) fieldErr(inp, $('#e-' + (inp === fNombre ? 'nombre' : 'tel')), '');
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    ok.textContent = '';
    const nombre = fNombre.value.trim(), tel = fTel.value.trim(), digits = tel.replace(/\D/g, '');
    let bad = null;
    fieldErr(fNombre, $('#e-nombre'), nombre ? '' : 'Escriba su nombre para saber cómo dirigirnos a usted.');
    if (!nombre) bad = fNombre;
    fieldErr(fTel, $('#e-tel'), tel && digits.length < 7 ? 'Revise el número: debe tener al menos 7 dígitos.' : '');
    if (tel && digits.length < 7 && !bad) bad = fTel;
    if (bad) { bad.focus(); return; }

    const lines = [`Hola Bosco, soy ${nombre}.`, `Proyecto: ${tipo.value}`];
    if (fLugar.value.trim()) lines.push(`Lote en: ${fLugar.value.trim()}`);
    if (tel) lines.push(`Mi celular: ${tel}`);
    if (msg.value.trim()) lines.push('', msg.value.trim());
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (err) { /* sin acceso */ } }
    else { location.href = url; }
    ok.textContent = `Listo: abrimos WhatsApp con su mensaje. Si no se abrió, escríbanos al ${TEL_VISIBLE}.`;
  });

  /* ---------- arranque ---------- */
  layout();
  if (d.fonts && d.fonts.load) {
    d.fonts.load('800 100px "Archivo"').then(layout, layout);
    d.fonts.addEventListener && d.fonts.addEventListener('loadingdone', layout);
  }
  addEventListener('load', layout);
})();
