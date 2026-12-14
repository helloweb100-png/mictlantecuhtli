/* ==========================================================================
   MICTLANTECUHTLI · ELBACON studio mx — «El Descenso»
   Vanilla JS + anime.js 3.2.1 (opcional: si la CDN falla, todo funciona con CSS).
   ========================================================================== */

// Única fuente del número de WhatsApp (formato internacional sin "+"). Vacío = se ocultan botón, CTA y envío.
const WHATSAPP_NUMBER = "523318711904";

(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  const hasAnime = () => typeof window.anime === 'function';
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

  /* ---------------- WhatsApp (se prepara primero, no depende de nada) ---------------- */
  function setupWhatsApp() {
    if (!WHATSAPP_NUMBER) {
      document.body.classList.add('no-wa');
      return;
    }
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------------- Cargador (≤ 2.3 s; respaldo CSS a 2.4 s) ---------------- */
  let opened = false;
  function openLoader() {
    if (opened) return;
    opened = true;
    const L = $('#loader');
    root.classList.add('loaded');
    if (L) {
      L.classList.add('open');
      setTimeout(() => L.remove(), 700);
    }
    setTimeout(() => $('.wm-fx') && $('.wm-fx').classList.add('cr'), 1800);
    setTimeout(() => root.classList.add('wm-in'), 1600);
  }
  function runLoader() {
    const L = $('#loader');
    if (!L) { openLoader(); return; }
    const pct = $('#ld-pct');
    const blocks = $$('.blk', L);
    const dur = 1600;
    const t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / dur);
      if (pct) pct.textContent = String(Math.round(k * 100)).padStart(3, '0');
      const n = Math.floor(k * blocks.length);
      blocks.forEach((b, i) => b.classList.toggle('on', i < n || k >= 1));
      if (k < 1) requestAnimationFrame(step); else openLoader();
    };
    requestAnimationFrame(step);
    setTimeout(openLoader, 1900); // seguro si rAF se pausa
  }

  /* ---------------- Wordmark: letras separadas ---------------- */
  function splitWordmark() {
    const fx = $('.wm-fx');
    if (!fx) return;
    const txt = fx.textContent.trim();
    fx.textContent = '';
    [...txt].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'wm-l';
      s.style.setProperty('--i', i);
      s.textContent = ch;
      fx.appendChild(s);
    });
  }

  /* ---------------- Divisores de greca (SVG con trazo que se dibuja) ---------------- */
  function buildDividers() {
    let d = 'M0 22';
    for (let x = 0; x < 1200; x += 40) d += `H${x + 10}V8H${x + 20}V22H${x + 30}V8H${x + 40}`;
    $$('.divider, .divider-f').forEach((el) => {
      el.innerHTML = `<svg viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path pathLength="1" d="${d}"/></svg>`;
    });
  }

  /* ---------------- Marquesinas y carruseles infinitos ---------------- */
  function buildLoops() {
    const make = (track, group) => {
      const copies = Math.max(1, Math.ceil(innerWidth / Math.max(1, group.offsetWidth)) + 1);
      $$('[data-clone]', track).forEach((n) => n.remove());
      for (let i = 0; i < copies; i++) {
        const c = group.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.dataset.clone = '1';
        $$('button, a', c).forEach((b) => b.setAttribute('tabindex', '-1'));
        track.appendChild(c);
      }
      track.style.setProperty('--shift', `-${group.offsetWidth}px`);
    };
    $$('.mq-track').forEach((t) => make(t, t.querySelector('.mq-group')));
    $$('.gal-track').forEach((t) => make(t, t.querySelector('.gal-group')));
  }

  /* ---------------- Reveal a prueba de fallos ---------------- */
  let revealList = [];
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.matches('.ficha')) $$('[data-count]', el).forEach(countUp);
  }
  function geometryReveal() {
    const vh = innerHeight;
    revealList = revealList.filter((el) => !el.classList.contains('in'));
    for (const el of revealList) {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) reveal(el);
    }
  }
  function setupReveal() {
    revealList = $$('.rv, .divider, .divider-f');
    if (reduce) { revealList.forEach(reveal); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealList.forEach((el) => io.observe(el));
    }
    let raf = 0;
    const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; geometryReveal(); }); };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    setTimeout(geometryReveal, 2000);
    setTimeout(geometryReveal, 3500);
    geometryReveal();
  }

  /* ---------------- Contadores ---------------- */
  function countUp(el) {
    const target = Number(el.dataset.count) || 0;
    if (reduce) { el.textContent = target; return; }
    if (hasAnime()) {
      const o = { v: 0 };
      window.anime({ targets: o, v: target, round: 1, duration: 1400, easing: 'easeOutExpo', update: () => { el.textContent = o.v; } });
    } else {
      const t0 = performance.now();
      const f = (t) => { const k = clamp((t - t0) / 1200); el.textContent = Math.round(target * k); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
  }

  /* ---------------- Partículas: brasas + pétalos ---------------- */
  function Embers(cv, opt) {
    const ctx = cv.getContext('2d');
    const small = innerWidth < 700;
    const count = small ? opt.mobile : opt.count;
    const petalsN = opt.petals ? (small ? 5 : 12) : 0;
    let w = 0, h = 0, dpr = 1, vis = false, last = 0, raf = 0;
    let cur = opt.color.slice(), target = opt.color.slice();
    const parts = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const mk = (init, petal) => ({
      petal, x: rnd(0, w), y: init ? rnd(0, h) : (petal ? -20 : h + 10),
      vy: petal ? rnd(14, 30) : -rnd(12, 40), ph: rnd(0, 6.28), amp: rnd(8, 26), sp: rnd(.4, 1.2),
      r: petal ? rnd(5, 9) : rnd(1, 3), a: rnd(.5, 1), rot: rnd(0, 6.28), vr: rnd(-1, 1),
      kind: Math.random() < .1 ? 2 : (Math.random() < .35 ? 1 : 0), t: rnd(0, 100)
    });
    const colorOf = (p) => {
      if (p.kind === 2) return [47, 212, 184];
      if (p.kind === 1) return [cur[0] + (255 - cur[0]) * .45, cur[1] + (240 - cur[1]) * .45, cur[2] + (190 - cur[2]) * .45];
      return cur;
    };
    function frame(t) {
      raf = 0;
      if (!vis) return;
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      for (let i = 0; i < 3; i++) cur[i] += (target[i] - cur[i]) * .03;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.t += dt * p.sp; p.rot += p.vr * dt;
        p.y += p.vy * dt;
        const x = p.x + Math.sin(p.t * 1.4 + p.ph) * p.amp;
        if (p.petal) {
          if (p.y > h + 20) { p.y = -20; p.x = rnd(0, w); }
          ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = .85;
          ctx.fillStyle = '#FF9A1F'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .5, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#E8730C'; ctx.beginPath(); ctx.ellipse(p.r * .2, 0, p.r * .4, p.r * .2, 0, 0, 6.28); ctx.fill();
          ctx.restore();
        } else {
          if (p.y < -10) { p.y = h + 10; p.x = rnd(0, w); }
          const c = colorOf(p);
          const tw = .55 + .45 * Math.sin(p.t * 3 + p.ph);
          const rgb = `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
          ctx.globalAlpha = p.a * tw * .28; ctx.fillStyle = `rgb(${rgb})`;
          ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.2, 0, 6.28); ctx.fill();
          ctx.globalAlpha = p.a * tw; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.28); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    resize();
    for (let i = 0; i < count; i++) parts.push(mk(true, false));
    for (let i = 0; i < petalsN; i++) parts.push(mk(true, true));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        vis = es[0].isIntersecting;
        if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      }).observe(cv);
    }
    addEventListener('resize', resize);
    return { setColor(hex) { const n = parseInt(hex.slice(1), 16); target = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } };
  }

  /* ---------------- Utilidades de color ---------------- */
  const hexToRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  /* ---------------- Motor de scroll: --p con inercia ---------------- */
  const scrubs = [];
  const progs = [];
  const callbacks = {};
  let heroEl, hudFill, hudTxt, hdr, lightSecs = [], waFloat;
  let lastHp = -1, lastTp = -1, clockTxt = '00:00', hudMode = 'clock', frameN = 0;
  const startT = Date.now();

  function setupScrub() {
    $$('[data-scrub]').forEach((el) => scrubs.push({ el, p: 0, dp: 0, last: -1 }));
    $$('[data-prog]').forEach((el) => progs.push({ el, last: -1 }));
    heroEl = $('#inicio');
    hdr = $('#hdr');
    hudTxt = $('#hud-txt');
    hudFill = $('.hud');
    lightSecs = $$('[data-light]');
    waFloat = $('#wa-float');
    setInterval(() => {
      const s = Math.floor((Date.now() - startT) / 1000);
      clockTxt = String(Math.floor(s / 60) % 100).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }

  let px = 0, py = 0, tpx = 0, tpy = 0; // parallax del hero
  function loop() {
    requestAnimationFrame(loop);
    frameN++;
    const vh = innerHeight;
    const sy = scrollY;

    // Hero
    if (heroEl) {
      const hh = heroEl.offsetHeight || vh;
      const hp = clamp(sy / hh);
      if (Math.abs(hp - lastHp) > 0.0005) { heroEl.style.setProperty('--hp', hp.toFixed(4)); lastHp = hp; }
      if (fine && hp < 1 && !reduce) {
        px += (tpx - px) * .08; py += (tpy - py) * .08;
        if (Math.abs(tpx - px) > .02 || Math.abs(tpy - py) > .02) {
          heroEl.style.setProperty('--px', px.toFixed(2));
          heroEl.style.setProperty('--py', py.toFixed(2));
        }
      }
      if (waFloat) waFloat.classList.toggle('show', hp > .55);
    }

    // Progreso total (HUD)
    const max = document.documentElement.scrollHeight - vh;
    const tp = max > 0 ? clamp(sy / max) : 0;
    if (Math.abs(tp - lastTp) > 0.0005 && hudFill) { hudFill.style.setProperty('--tp', tp.toFixed(4)); lastTp = tp; }

    // Secciones con scrub
    let inDescent = -1;
    for (const s of scrubs) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -vh * .5 || r.top > vh * 1.5) continue;
      const range = r.height - vh;
      s.p = range > 0 ? clamp(-r.top / range) : 0;
      if (reduce) s.dp = s.p; else { s.dp += (s.p - s.dp) * .1; if (Math.abs(s.p - s.dp) < .0005) s.dp = s.p; }
      if (Math.abs(s.dp - s.last) > .00005) {
        s.el.style.setProperty('--p', s.dp.toFixed(4));
        s.last = s.dp;
        const cb = callbacks[s.el.id];
        if (cb) cb(s.dp, s.el);
      }
      if (s.el.id === 'descenso' && r.top < vh * .5 && r.bottom > vh * .5) inDescent = Math.min(8, Math.floor(s.dp * 9));
    }
    // Secciones con progreso de paso (no sticky)
    for (const g of progs) {
      const r = g.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const p = clamp((vh - r.top) / (vh + r.height));
      if (Math.abs(p - g.last) > .001) { g.el.style.setProperty('--p', p.toFixed(4)); g.last = p; }
    }

    // HUD: nivel o reloj
    if (hudTxt) {
      const txt = inDescent >= 0 ? 'NIVEL ' + ROMAN[inDescent] : clockTxt;
      if (hudTxt.textContent !== txt) hudTxt.textContent = txt;
    }

    // Header sobre secciones claras
    if (hdr) {
      let onl = false;
      for (const s of lightSecs) { const r = s.getBoundingClientRect(); if (r.top <= 28 && r.bottom >= 28) { onl = true; break; } }
      if (hdr.classList.contains('on-light') !== onl) { hdr.classList.toggle('on-light', onl); document.body.classList.toggle('onl', onl); }
    }

    // Respaldo del reveal (por si el observador no actúa)
    if (frameN % 20 === 0) geometryReveal();
  }

  /* ---------------- Puntero: halo, parallax, tilts ---------------- */
  function setupPointer() {
    const hero = $('#inicio');
    const pacto = $('#pacto');
    const books = $('.books');
    if (fine && !reduce) {
      addEventListener('pointermove', (e) => {
        root.style.setProperty('--mx', e.clientX + 'px');
        root.style.setProperty('--my', e.clientY + 'px');
        tpx = (e.clientX / innerWidth - .5) * -28;
        tpy = (e.clientY / innerHeight - .5) * -18;
        if (hero) {
          hero.style.setProperty('--tx', ((e.clientX / innerWidth - .5) * 12).toFixed(2));
          hero.style.setProperty('--ty', ((e.clientY / innerHeight - .5) * 12).toFixed(2));
        }
        if (books) {
          books.style.setProperty('--bx', ((e.clientX / innerWidth - .5) * 30).toFixed(1));
          books.style.setProperty('--by', ((e.clientY / innerHeight - .5) * 20).toFixed(1));
        }
        if (pacto) {
          const r = pacto.getBoundingClientRect();
          pacto.style.setProperty('--lx', (e.clientX - r.left) + 'px');
          pacto.style.setProperty('--ly', (e.clientY - r.top) + 'px');
        }
      }, { passive: true });
      $$('[data-tilt],[data-tilt3]').forEach((el) => {
        const amp = Number(el.dataset.tilt || el.dataset.tilt3) || 8;
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.style.setProperty('--tx', ((x - .5) * 2 * amp).toFixed(2));
          el.style.setProperty('--ty', ((y - .5) * 2 * amp).toFixed(2));
          el.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
          el.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
        });
        el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); });
      });
    } else if (pacto && !reduce) {
      // Táctil: la linterna recorre sola una trayectoria lissajous
      const t0 = performance.now();
      const tick = (t) => {
        const r = pacto.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          const k = (t - t0) / 1000;
          pacto.style.setProperty('--lx', ((.5 + .38 * Math.sin(k * .8)) * r.width).toFixed(0) + 'px');
          pacto.style.setProperty('--ly', ((.5 + .34 * Math.sin(k * 1.3 + 1)) * innerHeight).toFixed(0) + 'px');
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* ---------------- El pacto: palabras que se encienden ---------------- */
  function setupPacto() {
    const p = $('#pacto-text');
    if (!p) return;
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      p.appendChild(s);
      if (i < words.length - 1) p.appendChild(document.createTextNode(' '));
      return s;
    });
    const n = spans.length;
    const upd = (pp) => {
      const k = clamp((pp - .05) / .6) * n;
      spans.forEach((s, i) => s.style.setProperty('--a', clamp(k - i).toFixed(3)));
    };
    callbacks.pacto = upd;
    upd(0);
  }

  /* ---------------- El descenso ---------------- */
  function setupDescent() {
    const sec = $('#descenso');
    if (!sec) return;
    const items = $$('.d-list .lvl', sec);
    const LV = items.map((li) => ({
      n: li.dataset.n, tint: li.dataset.tint,
      name: $('h3', li).textContent, mean: $('.d-mean', li).textContent, line: $('.d-line', li).textContent
    }));
    const bgs = $$('.d-bg', sec);
    const marks = $$('.meter li', sec);
    const sticky = $('.d-sticky', sec);
    const num = $('#d-num'), txt = $('#d-txt');
    const nm = $('#d-name'), mean = $('#d-mean'), line = $('#d-line');
    const flash = $('.d-flash', sec);
    const cta = $('.d-cta', sec);
    const cv = $('#d-embers');
    const em = cv ? Embers(cv, { count: 55, mobile: 26, color: hexToRgb(LV[0].tint) }) : null;
    let lvl = -1, timer = 0;

    function paint(i) {
      const L = LV[i];
      num.textContent = L.n; nm.textContent = L.name; mean.textContent = L.mean; line.textContent = L.line;
      num.classList.remove('sw'); txt.classList.remove('sw');
      if (hasAnime() && !reduce) {
        window.anime({ targets: '#d-txt > *', translateY: [16, 0], opacity: [0, 1], delay: window.anime.stagger(70), duration: 600, easing: 'easeOutCubic' });
      }
    }
    function setLevel(i) {
      if (i === lvl) return;
      const first = lvl < 0;
      lvl = i;
      sticky.style.setProperty('--tint', LV[i].tint);
      bgs.forEach((b, k) => b.classList.toggle('on', k === i));
      marks.forEach((m, k) => m.classList.toggle('on', k <= i));
      if (em) em.setColor(LV[i].tint);
      if (first || reduce) { paint(i); return; }
      num.classList.add('sw'); txt.classList.add('sw');
      clearTimeout(timer);
      timer = setTimeout(() => paint(i), 300);
      if (flash) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); }
    }
    callbacks.descenso = (p) => {
      setLevel(Math.min(8, Math.floor(p * 9)));
      if (cta) cta.classList.toggle('show', p > .9);
    };
    setLevel(0);
  }

  /* ---------------- Cultura: pista horizontal en escritorio ---------------- */
  function setupCultura() {
    const sec = $('#cultura');
    const track = $('#c-track');
    const view = $('.c-view', sec);
    const bar = sec && sec.style;
    if (!sec || !track) return;
    const mq = matchMedia('(min-width:900px)');
    const measure = () => {
      sec.classList.toggle('hs-on', mq.matches);
      if (mq.matches) {
        const tw = Math.max(0, track.scrollWidth - (innerWidth - innerWidth * .12));
        sec.style.setProperty('--tw', tw.toFixed(0));
      }
    };
    measure();
    addEventListener('resize', measure);
    mq.addEventListener && mq.addEventListener('change', measure);
    callbacks.cultura = (p) => { if (mq.matches) sec.style.setProperty('--cp', p.toFixed(4)); };
    if (view) view.addEventListener('scroll', () => {
      if (mq.matches) return;
      const m = view.scrollWidth - view.clientWidth;
      sec.style.setProperty('--cp', m > 0 ? (view.scrollLeft / m).toFixed(4) : 0);
    }, { passive: true });
    void bar;
  }

  /* ---------------- Lightbox ---------------- */
  function setupLightbox() {
    const dlg = $('#lb');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    const list = [];
    $$('.gal-group:not([data-clone]) [data-lb]').forEach((b) => list.push({ src: b.dataset.lb, cap: b.dataset.cap || '', alt: $('img', b).alt }));
    const img = $('#lb-img'), cap = $('#lb-cap');
    let idx = 0;
    const show = (i) => {
      idx = (i + list.length) % list.length;
      img.src = list[idx].src; img.alt = list[idx].alt; cap.textContent = list[idx].cap;
    };
    const open = (src) => {
      const i = list.findIndex((x) => x.src === src);
      show(i < 0 ? 0 : i);
      dlg.showModal();
    };
    $$('.gal').forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lb]');
      if (b) open(b.dataset.lb);
    }));
    $('.lb-x', dlg).addEventListener('click', () => dlg.close());
    $('.lb-p', dlg).addEventListener('click', () => show(idx - 1));
    $('.lb-n', dlg).addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let sx = 0;
    dlg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------------- Menú móvil ---------------- */
  function setupMenu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const set = (open) => {
      b.setAttribute('aria-expanded', open);
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.classList.toggle('open', open);
      m.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    $$('a', m).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* ---------------- Formulario → WhatsApp ---------------- */
  function setupForm() {
    const f = $('#form');
    if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = $('#f-nombre').value.trim();
      const err = $('#f-err');
      if (!nombre) { err.hidden = false; $('#f-nombre').focus(); return; }
      err.hidden = true;
      const inte = $('#f-int').value;
      const msg = $('#f-msg').value.trim();
      const text = `Hola, soy ${nombre}. ${inte}.${msg ? ' ' + msg : ''}`;
      window.open(waUrl(text), '_blank', 'noopener');
    });
  }

  /* ---------------- Arranque ---------------- */
  setupWhatsApp();
  try {
    root.classList.add('fx');
    if (reduce) root.classList.add('rm');
    splitWordmark();
    buildDividers();
    setupScrub();
    setupPacto();
    setupDescent();
    setupCultura();
    setupMenu();
    setupForm();
    setupLightbox();
    setupPointer();
    setupReveal();
    const heroCv = $('#embers');
    if (heroCv && !reduce) Embers(heroCv, { count: 60, mobile: 28, petals: true, color: [255, 154, 31] });
    const doLoops = () => buildLoops();
    if (document.readyState === 'complete') doLoops(); else addEventListener('load', doLoops);
    addEventListener('resize', () => { clearTimeout(doLoops.t); doLoops.t = setTimeout(doLoops, 250); });
    $$('.rm .rv').forEach(reveal);
    requestAnimationFrame(loop);
    runLoader();
    setTimeout(() => root.classList.add('loaded'), 3000); // seguro: el hero nunca queda oculto
  } catch (err) {
    // Si algo falla, se restaura la versión estática: todo visible.
    console.error('Mictlantecuhtli: modo estático por error de script', err);
    root.classList.remove('fx');
    const L = $('#loader'); if (L) L.remove();
  }
})();
