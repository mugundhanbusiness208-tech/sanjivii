// Scene three's lifecycle: build the cards, place them from the fitted
// geometry, map the pointer onto the timeline, and run only while on screen.
//
// The pointer mapping is the heart of this section. Cursor-x alone would be
// wrong: the timeline descends across the frame, so the same x means different
// years depending on how high the pointer is. Instead the cursor is projected
// onto the polyline through the card centres, giving a continuous position
// along the timeline that the clock hand reads directly.

import { createGL } from '../gl/renderer.js';
import { Chrono } from './chrono.js';
import { YEARS, timeAt } from './layout3.js';
import { T3 } from './timeline3.js';

export async function initChrono() {
  const section = document.getElementById('chrono');
  const canvas = document.getElementById('chronoStage');
  const deck = document.getElementById('chronoDeck');
  if (!section || !canvas || !deck) return null;

  const gl = createGL(canvas);
  if (!gl) {
    section.classList.add('is-fallback');
    return null;
  }

  // The figure's layer: a second, transparent context on the canvas stacked
  // over the card deck, so he stands in front of the timeline. Optional — if
  // the browser refuses another context he simply draws behind, as before.
  const frontCanvas = document.getElementById('chronoFront');
  const glFront = frontCanvas ? createGL(frontCanvas, { alpha: true }) : null;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // read LIVE, not captured at boot: a convertible flips this when it folds,
  // and a page restored under touch emulation would otherwise stay locked out
  const coarseMQ = matchMedia('(pointer: coarse)');
  const chrono = new Chrono(canvas, gl,
    glFront ? { canvas: frontCanvas, gl: glFront } : null);
  await chrono.load();

  function setTarget(u) {
    chrono.targetU = Math.max(0, Math.min(YEARS.length - 1, u));
  }

  // ---- cards -------------------------------------------------------------
  deck.innerHTML = '';
  const cards = YEARS.map((y, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'yr';
    el.dataset.i = String(i);
    el.setAttribute('aria-label', `${y.year} — ${y.key}`);
    el.innerHTML =
      `<span class="yr__frame">`
      + `<img class="yr__img" src="/years/${y.img}.jpg" alt="" `
      + `loading="lazy" decoding="async">`
      + `<span class="yr__body">`
      + `<span class="yr__year">${y.year}</span>`
      + `<span class="yr__key">${y.key}</span>`
      + `<span class="yr__lines">${y.lines.map((l) => `<i>${l}</i>`).join('')}</span>`
      + `</span>`
      + `<svg class="yr__go" viewBox="0 0 16 16" aria-hidden="true">`
      + `<path d="M4 12 L12 4 M6 4 H12 V10" fill="none" stroke="currentColor" `
      + `stroke-width="1.4"/></svg>`
      + `</span>`;
    deck.appendChild(el);
    return el;
  });

  // The year numerals are the tap targets on a phone, where only one card is
  // on stage at a time — so they are real buttons rather than decorative text.
  const labels = YEARS.map((y, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'yr-tag';
    el.textContent = String(y.year);
    el.tabIndex = -1;                 // the cards already carry the tab order
    el.setAttribute('aria-label', `Show ${y.year}`);
    el.addEventListener('click', () => setTarget(i));
    el.addEventListener('pointerenter', () => { if (!coarseMQ.matches) setTarget(i); });
    deck.appendChild(el);
    return el;
  });

  const state = { started: 0, running: false, visible: false, raf: 0, last: 0, t: 0 };

  // ---- placement ---------------------------------------------------------
  let detail = 1;                     // drops on a slow GPU, see frame()
  function place() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * detail;
    const L = chrono.resize(window.innerWidth, window.innerHeight, dpr);
    const portrait = L.portrait;

    for (let i = 0; i < cards.length; i++) {
      const c = L.cards[i];
      const el = cards[i];
      // The reference's cards are ~8-12% of frame width — faithful, but at
      // that size the body copy is unreadable on a real screen (it needed a 3x
      // zoom to read in the poster itself). They are scaled up just enough to
      // be legible while keeping the measured progression and spacing, so the
      // composition still reads as the reference.
      const w = portrait ? c.w : c.w * 1.62;
      el.style.width = `${w}px`;
      el.style.left = `${c.x}px`;
      el.style.top = `${c.y}px`;
      // cards lean with the rail; the tangent at 2021 is steep and at 2026
      // almost flat, which is exactly the lean the reference has
      const tilt = portrait ? 0 : (L.angles[i] - L.angles[L.angles.length - 1]) * 14;
      el.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
      el.style.setProperty('--depth', String(i));

      const n = L.nodes[i];
      labels[i].style.left = `${n[0]}px`;
      labels[i].style.top = `${n[1]}px`;
      labels[i].style.fontSize = portrait
        ? `${Math.max(18, Math.min(28, window.innerWidth * 0.065))}px`
        : `${Math.max(19, c.w * 0.30)}px`;
    }
    section.classList.toggle('is-portrait', portrait);
  }
  place();

  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  // ---- pointer -> time ---------------------------------------------------
  section.addEventListener('pointermove', (e) => {
    if (coarseMQ.matches) return;
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    chrono.pointer.tx = (px / r.width) * 2 - 1;
    chrono.pointer.ty = (py / r.height) * 2 - 1;
    chrono.pointer.inside = true;
    const { u, dist } = timeAt(chrono.layout, px, py);
    // far from the rail the visitor is not aiming at anything; hold the last
    // year rather than swinging the hand at stray movement
    if (dist < r.height * 0.55) setTarget(u);
  }, { passive: true });

  section.addEventListener('pointerleave', () => { chrono.pointer.inside = false; });

  // touch and keyboard: a card is a real button, so both come almost free
  cards.forEach((el, i) => {
    el.addEventListener('pointerenter', () => { if (!coarseMQ.matches) setTarget(i); });
    el.addEventListener('click', () => setTarget(i));
    el.addEventListener('focus', () => setTarget(i));
  });

  // ---- scroll -> time ----------------------------------------------------
  // The section is pinned (sticky) for its whole height. Scrolling through
  // that height walks the timeline card by card, 2023 -> ... -> Now, and the
  // page only moves on to the next section once the last card is reached.
  // A short hold at each end lets the first card settle before the walk
  // starts and the last card be read before the section releases.
  const HOLD_IN = 0.05;
  const HOLD_OUT = 0.08;
  let lastScrollU = -1;
  const scrollU = () => {
    const room = section.offsetHeight - window.innerHeight;
    if (room <= 0) return 0;
    const p = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / room));
    const k = Math.min(1, Math.max(0, (p - HOLD_IN) / (1 - HOLD_IN - HOLD_OUT)));
    return k * (YEARS.length - 1);
  };

  // ---- frame -------------------------------------------------------------
  let lastActive = -1;
  // Smooth beats sharp here: the room is soft light and the text is DOM, so a
  // machine that cannot hold ~60fps gets a lighter canvas, a step at a time.
  let slow = 0;
  let counted = 0;
  const pace = (ms) => {
    if (ms > 120) return;             // a tab switch, not a slow frame
    counted += 1;
    if (ms > 21) slow += 1;
    if (counted < 40) return;
    if (slow > 14 && detail > 0.5) {
      detail = Math.max(0.5, detail - 0.2);
      place();
    }
    counted = 0;
    slow = 0;
  };
  const frame = (now) => {
    if (!state.running) return;
    pace(now - state.last);
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    // scroll owns the timeline; a hover still works until the next scroll
    const su = scrollU();
    if (Math.abs(su - lastScrollU) > 0.002) {
      lastScrollU = su;
      setTarget(su);
    }
    // the opening plays at its own pace, but never holds up a visitor who is
    // already scrolling through the years: then it hurries to the end
    state.t += dt * (su > 0.05 && state.t < T3.live + 0.4 ? 4 : 1);
    const t = reduced ? T3.live + 2 : state.t;
    const s = chrono.render(t, dt);

    if (s) {
      if (s.live) section.classList.add('is-live');
      const put = (el, k, v) => { if (el[k] !== v) { el[k] = v; el.style.setProperty(k, v); } };
      for (let i = 0; i < cards.length; i++) {
        const near = 1 - Math.min(1, Math.abs(i - chrono.u));
        put(cards[i], '--in', s.cards[i].toFixed(3));
        put(cards[i], '--near', near.toFixed(3));
        put(labels[i], '--in', s.nodes[i].toFixed(3));
        put(labels[i], '--near', near.toFixed(3));
      }
      if (chrono.active !== lastActive) {
        lastActive = chrono.active;
        cards.forEach((el, i) => el.classList.toggle('is-active', i === chrono.active));
        labels.forEach((el, i) => el.classList.toggle('is-active', i === chrono.active));
        section.dataset.year = String(YEARS[chrono.active].year);
      }
    }
    state.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    state.last = performance.now();
    if (!state.started) state.started = performance.now();
    state.raf = requestAnimationFrame(frame);
  };
  const stop = () => { state.running = false; cancelAnimationFrame(state.raf); };

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      state.visible = e.isIntersecting;
      if (e.isIntersecting) start(); else stop();
    }
  // threshold 0: the section is several screens tall now (pinned scroll
  // travel), so a ratio threshold could never be reached on a short screen
  }, { threshold: 0 }).observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (state.visible) start();
  });

  // review hook, same contract as the other two scenes
  window.__shot3 = async (name = 'chrono', at = null) => {
    const t = at !== null ? at : (performance.now() - state.started) / 1000;
    chrono.render(t, 0.016);
    // flatten both layers, back canvas then front, exactly as stacked
    const flat = document.createElement('canvas');
    flat.width = canvas.width;
    flat.height = canvas.height;
    const c2 = flat.getContext('2d');
    c2.drawImage(canvas, 0, 0);
    if (chrono.front) c2.drawImage(chrono.front.canvas, 0, 0);
    const url = flat.toDataURL('image/png');
    await fetch(`/__shot?name=${encodeURIComponent(name)}`,
      { method: 'POST', body: url });
    return `${canvas.width}x${canvas.height} @ t=${t.toFixed(2)}`;
  };
  window.__chrono = chrono;

  return { chrono, section, setTarget };
}
