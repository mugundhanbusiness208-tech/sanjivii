// Scene four's lifecycle: rebuild the reference as living layers, then run
// the assembly. The environment is canvas (gallery.js); the twelve project
// cards are DOM buttons wearing sprites cut from the reference itself. Each is
// a video screen: portfolioConfig.videos[i] is projected onto its glass, and
// without a video it keeps the sprite's own artwork. Everything is placed
// through one fitCover() mapping, so the layers agree to the pixel.
//
// Interaction model:
//   pointer  -> a damped -1..1 pair; the deck yaws a couple of degrees, each
//               card drifts by its depth (near flanks move most, the far row
//               least), the plate slides opposite
//   hover    -> the card lifts toward the camera; its siblings ease back; its
//               video previews, muted (the hero screen always previews)
//   click    -> the video opens large, with sound
//   scroll   -> past the intro, the whole universe dollies subtly toward you

import { createGL } from '../gl/renderer.js';
import { Gallery } from './gallery.js';
import { CARDS, PORTRAIT, fitWall, quadMatrix } from './layout4.js';
import { sample4, cardIn, popEase, T4 } from './timeline4.js';
import { portfolioConfig } from '../portfolioConfig.js';

const damp = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt));
const HERO = 2;                    // 'Build Without Limits', top centre

export async function initGallery() {
  const section = document.getElementById('gallery');
  const canvas = document.getElementById('galleryStage');
  const deck = document.getElementById('galleryDeck');
  const dialog = document.getElementById('galleryPlayer');
  if (!section || !canvas || !deck || !dialog) return null;

  // without WebGL the screens still work, over a still picture of the room
  const gl = createGL(canvas);
  let gallery = null;
  if (gl) {
    gallery = new Gallery(canvas, gl);
    await gallery.load();
  } else {
    section.classList.add('is-fallback');
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = [...section.querySelectorAll('.g-label')];
  const num = document.getElementById('galleryNum');

  // ---- cards ---------------------------------------------------------------
  // far row surfaces first: entrance order is depth-sorted, back to front
  const order = CARDS.map((c, i) => i)
    .sort((a, b) => CARDS[b].depth - CARDS[a].depth);
  const rank = [];
  order.forEach((ci, k) => { rank[ci] = k; });

  const videos = CARDS.map((c, i) => ({ title: c.title, src: '', ...portfolioConfig.videos[i] }))
    .concat(portfolioConfig.videos.slice(CARDS.length));   // the rest: player only
  const films = [];
  deck.innerHTML = '';
  const cards = CARDS.map((c, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'g-card';
    el.dataset.i = String(i);
    el.setAttribute('aria-label', `Play video: ${videos[i].title}`);
    el.style.setProperty('--tint',
      `rgba(${c.tint.map((v, k) => k < 3 ? Math.round(v * 255) : v)}, 0.5)`);
    el.style.zIndex = String(10 + Math.round((1 - c.depth) * 20));
    el.style.setProperty('--i', String(i));   // float dephasing
    el.innerHTML = `<span class="g-card__in">`
      + `<img src="/projects/${c.id}.png" alt="" `
      + `draggable="false" loading="eager" decoding="async"></span><span class="g-card__hit"></span>`;
    el.lastChild.style.clipPath = `polygon(${c.screen
      .map(([x, y]) => `${(x / c.box[2]) * 100}% ${(y / c.box[3]) * 100}%`).join(',')})`;
    if (videos[i].src) {
      // the glass is laid out in sprite pixels and scaled with the card
      const glass = document.createElement('span');
      glass.className = 'g-card__glass';
      const film = document.createElement('video');
      const [q0, q1, , q3] = c.screen;
      const fw = 640;
      const fh = Math.round(fw * Math.hypot(q3[0] - q0[0], q3[1] - q0[1])
        / Math.hypot(q1[0] - q0[0], q1[1] - q0[1]));
      // a real video brings its own lit frame, so picture and frame always match
      el.classList.add('has-film');
      el.style.setProperty('--rim', c.rim);
      const pane = document.createElement('span');
      pane.className = 'g-card__pane';
      pane.style.width = `${fw}px`;
      pane.style.height = `${fh}px`;
      pane.style.transform = quadMatrix(fw, fh, c.screen);
      film.muted = true;
      film.loop = true;
      film.playsInline = true;
      film.preload = 'metadata';
      film.style.objectPosition = `50% ${videos[i].focus ?? 50}%`;
      if (videos[i].poster) film.poster = videos[i].poster;
      // open on the hook, not on the first (often black) frame
      film.src = videos[i].src + (videos[i].start ? `#t=${videos[i].start}` : '');
      pane.appendChild(film);
      glass.appendChild(pane);
      el.firstChild.appendChild(glass);
      films[i] = film;
    }
    deck.appendChild(el);
    return el;
  });

  // ---- placement -----------------------------------------------------------
  let portrait = false;
  function place() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (gallery) gallery.resize(w, h, dpr);
    const f = fitWall(w, h, Math.max(20, h * 0.035));
    portrait = w / h < 0.75;
    section.classList.toggle('is-portrait', portrait);

    for (let i = 0; i < cards.length; i++) {
      const c = CARDS[i];
      const el = cards[i];
      if (portrait) {
        const p = PORTRAIT.get(i);
        if (!p) { el.style.display = 'none'; continue; }
        el.style.display = '';
        const cw = p.w * w;
        const ch = cw * c.box[3] / c.box[2];
        el.style.width = `${cw}px`;
        el.style.height = `${ch}px`;
        el.style.left = `${p.cx * w - cw / 2}px`;
        el.style.top = `${p.cy * h - ch / 2}px`;
      } else {
        el.style.display = '';
        el.style.width = `${c.box[2] * f.s}px`;
        el.style.height = `${c.box[3] * f.s}px`;
        el.style.left = `${c.box[0] * f.s + f.ox}px`;
        el.style.top = `${c.box[1] * f.s + f.oy}px`;
      }
    }

    // the 01 index belongs to the composition, right above the center hero screen
    if (num && !portrait) {
      num.style.left = `${604 * f.s + f.ox}px`;
      num.style.top = `${54 * f.s + f.oy}px`;
      num.style.fontSize = `${Math.max(10, 15 * f.s)}px`;
    }

    cards.forEach((el, i) => {
      const glass = el.querySelector('.g-card__glass');
      if (glass) glass.style.transform = `scale(${parseFloat(el.style.width) / CARDS[i].box[2]})`;
    });
  }
  place();
  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  // ---- state ----------------------------------------------------------------
  const state = { started: 0, running: false, visible: false, raf: 0, last: 0, set: false, live: false };

  // ---- pointer -------------------------------------------------------------
  const ptr = { tx: 0, ty: 0, x: 0, y: 0, inside: false };
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    ptr.inside = true;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { ptr.inside = false; });

  // ---- videos --------------------------------------------------------------
  // The hero previews by itself; any other screen only while pointed at, so at
  // most two decode at once.
  let hot = -1;
  const preview = () => {
    const on = state.running && state.live && !dialog.open;
    films.forEach((film, i) => {
      const want = on && (i === hot || (i === HERO && !reduced));
      if (want === !film.paused) return;
      if (want) {
        film.play().catch(() => {});
      } else {
        film.pause();
        // back to the still, never frozen on a dark or blurred frame
        if (i !== HERO && film.poster) film.load();
      }
    });
  };
  const cardAt = (e) => {
    const el = e.target.closest && e.target.closest('.g-card');
    return el ? cards.indexOf(el) : -1;
  };
  deck.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') { hot = cardAt(e); preview(); }
  });
  deck.addEventListener('pointerleave', () => { hot = -1; preview(); });
  deck.addEventListener('focusin', (e) => { hot = cardAt(e); preview(); });
  deck.addEventListener('focusout', () => { hot = -1; preview(); });

  // the player: any screen, large, with sound; arrows walk through them all
  const player = dialog.querySelector('video');
  const caption = dialog.querySelector('.g-player__bar p');
  let shown = 0;
  const show = (i) => {
    shown = (i + videos.length) % videos.length;
    const v = videos[shown];
    dialog.classList.toggle('is-empty', !v.src);
    dialog.setAttribute('aria-label', v.title);
    caption.textContent = v.title;
    player.pause();
    if (v.src) {
      player.muted = false;
      player.poster = v.poster || '';
      player.preload = 'auto';
      player.playsInline = true;
      player.src = v.src;
      player.load();
      const tryPlay = () => {
        player.play().catch(() => {
          player.muted = true;
          player.play().catch(() => {});
        });
      };
      if (player.readyState >= 2) tryPlay();
      else player.addEventListener('canplay', tryPlay, { once: true });
    } else {
      player.removeAttribute('src');
      player.load();
    }
  };
  cards.forEach((el, i) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!dialog.open) dialog.showModal();
      show(i);
      preview();
    });
  });
  dialog.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-go]');
    if (nav) show(shown + Number(nav.dataset.go));
    else if (!e.target.closest('.g-player__screen, .g-player__bar')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
    preview();
  });
  // the page must not scroll away behind an open player
  dialog.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

  // hover: the deck learns something is hot so siblings can ease back
  deck.addEventListener('pointerover', (e) => {
    if (e.target.closest('.g-card')) deck.classList.add('is-hot');
  });
  deck.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest('.g-card')) {
      deck.classList.remove('is-hot');
    }
  });

  // ---- the clock -----------------------------------------------------------
  const frame = (now) => {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    const t = reduced ? T4.live + 2 : (now - state.started) / 1000;
    const s = sample4(t);

    // scroll dolly: progress of the pin through its extra scroll room
    const r = section.getBoundingClientRect();
    const room = section.offsetHeight - window.innerHeight;
    const sp = room > 4 ? Math.min(1, Math.max(0, -r.top / room)) : 0;

    ptr.x = damp(ptr.x, ptr.inside ? ptr.tx : 0, 2.8, dt);
    ptr.y = damp(ptr.y, ptr.inside ? ptr.ty : 0, 2.8, dt);
    if (gallery) {
      gallery.par.x = ptr.x;
      gallery.par.y = ptr.y;
      gallery.dolly = sp;
      gallery.render(t, s);
    }

    // the deck yaws with the pointer - the "looking around the room" degree
    const live = s.live ? 1 : 0;
    deck.style.transform =
      `rotateY(${(ptr.x * 2.1 * live).toFixed(3)}deg) `
      + `rotateX(${(-ptr.y * 1.4 * live).toFixed(3)}deg) `
      + `scale(${(1 + sp * 0.045).toFixed(4)})`;

    for (let i = 0; i < cards.length; i++) {
      if (portrait && !PORTRAIT.get(i)) continue;
      const el = cards[i];
      const d = CARDS[i].depth;
      const e = popEase(cardIn(s.deck, rank[i], cards.length));
      const inv = 1 - e;
      const ang = inv * (i < 3 ? -1 : 1) * 1.65;
      const swirlX = Math.sin(ang) * inv * (window.innerWidth * 0.14);
      const swirlY = (1 - Math.cos(ang)) * inv * (window.innerHeight * 0.22) + inv * (0.28 * window.innerHeight);
      const str = (6 + (1 - d) * 26) * live;
      const tx = ptr.x * str + swirlX;
      const ty = ptr.y * str * 0.55 + swirlY;
      el.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) `
        + `rotateY(${(inv * (i < 3 ? -42 : 42)).toFixed(2)}deg) `
        + `rotateX(${(inv * -18).toFixed(2)}deg) `
        + `rotateZ(${(inv * (i % 2 ? 9 : -9)).toFixed(2)}deg) `
        + `scale(${(0.76 + e * 0.24).toFixed(4)})`;
      const op = Math.min(1, Math.max(0, e * 2.2));
      el.style.opacity = op.toFixed(3);
    }

    if (s.labels > 0 && !state.set) {
      state.set = true;
      section.classList.add('is-labels');
    }
    if (s.live && !state.live) {
      state.live = true;
      section.classList.add('is-live');
      preview();
    }

    state.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    state.last = performance.now();
    if (!state.started) {
      state.started = performance.now();
      // the wall is wanted now: let screens without a still show a first frame
      films.forEach((film) => { if (!film.poster) film.preload = 'metadata'; });
    }
    state.raf = requestAnimationFrame(frame);
    preview();
  };
  const stop = () => { state.running = false; cancelAnimationFrame(state.raf); preview(); };
  // back to the dark room, so the entrance plays again on the next visit
  const rewind = () => {
    state.started = 0;
    state.set = false;
    state.live = false;
    section.classList.remove('is-labels', 'is-live');
    cards.forEach((el) => { el.style.opacity = '0'; });
    if (gallery) gallery.render(0, sample4(0));
  };

  // Watches the pinned view: the show starts once about half of it is on
  // screen, and only rewinds when none of it is.
  new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1];
    state.visible = e.isIntersecting && (e.intersectionRatio >= 0.45 || state.started > 0);
    if (state.visible) start();
    else {
      stop();
      if (!e.isIntersecting && !reduced) rewind();
    }
  }, { threshold: [0, 0.45] }).observe(section.querySelector('.gallery__pin'));

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (state.visible) start();
  });

  labels.forEach((el, i) => el.style.setProperty('--li', String(i)));

  return { gallery, section };
}
