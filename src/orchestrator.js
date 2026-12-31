// Boot, orchestration, the frame loop.
// Encapsulated controller with clean lifecycle management for React.

import { Stage } from './gl/stage.js';
import { Clip } from './lib/clip.js';
import { computeLayout } from './scene/layout.js';
import { buildWord, fontsReady } from './scene/type.js';
import { Furniture } from './scene/furniture.js';
import { sample, letterOrder, CUES, T } from './scene/timeline.js';
import { damp, clamp } from './lib/ease.js';
import { initUniverse } from './scene2/boot2.js';
import { initChrono } from './scene3/boot3.js';
import { initGallery } from './scene4/boot4.js';
import { initFinale } from './scene6/boot6.js';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const MEDIA = '/media/';
const MIN_BLACK = 620;

export class CinematicController {
  constructor({ onProgress, onAwaitGesture, onStarted, onDegrade }) {
    this.onProgress = onProgress || (() => {});
    this.onAwaitGesture = onAwaitGesture || (() => {});
    this.onStarted = onStarted || (() => {});
    this.onDegrade = onDegrade || (() => {});

    this.root = document.documentElement;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.stage = null;
    this.furniture = null;
    this.clips = {};
    this.layout = null;
    this.word = null;
    this.order = [];
    this.t0 = 0;
    this.fired = new Set();
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.running = false;
    this.rafId = 0;
    this.last = 0;
    this.heroOnScreen = true;

    this.boundResize = this.debounce(this.handleLayout.bind(this), 140);
    this.boundOrientation = () => setTimeout(this.handleLayout.bind(this), 220);
    this.boundPointerMove = this.handlePointerMove.bind(this);
    this.boundPointerLeave = this.handlePointerLeave.bind(this);
    this.boundVisibility = this.handleVisibility.bind(this);
    this.intersectionObserver = null;
  }

  async start(canvas) {
    if (!canvas) return;
    this.stage = new Stage(canvas);
    this.furniture = new Furniture(document);

    if (!this.stage.ok) return this.degrade('WebGL unavailable');

    let manifest;
    try {
      manifest = await fetch(`${MEDIA}manifest.json`).then((r) => r.json());
    } catch {
      return this.degrade('media manifest missing');
    }

    const steps = 4;
    let done = 0;
    const tick = () => {
      done++;
      this.onProgress(Math.min(100, Math.round((done / steps) * 100)));
    };

    const startedAt = performance.now();

    await Promise.all([
      fontsReady().then(tick),
      this.stage.loadTextures({
        grunge: '/tex/grunge.png',
        grain: '/tex/grain.png',
      }).then(tick),
    ]);

    const mk = (name, loopFade) => {
      const c = manifest.clips[name];
      return new Clip({
        src: [
          { url: MEDIA + c.webm, type: 'video/webm' },
          { url: MEDIA + c.mp4, type: 'video/mp4' },
        ],
        poster: MEDIA + c.poster,
        w: c.w,
        h: c.h,
        track: c.track,
        loopFade,
      });
    };
    this.clips.hero = mk('hero', 0.7);

    this.handleLayout();
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundOrientation);

    await this.clips.hero.whenReady();
    tick();

    const held = performance.now() - startedAt;
    if (held < MIN_BLACK) await this.wait(MIN_BLACK - held);

    const playing = await this.clips.hero.play();

    // Scene initializations
    initUniverse().then((u) => { this.universe = u; })
      .catch((e) => console.warn('[gireesh] universe unavailable:', e.message));
    initChrono().then((c) => { this.chrono = c; })
      .catch((e) => console.warn('[gireesh] chrono unavailable:', e.message));
    initGallery().then((g) => { this.gallery = g; })
      .catch((e) => console.warn('[gireesh] gallery unavailable:', e.message));
    initFinale().then((f) => { this.finale = f; })
      .catch((e) => console.warn('[gireesh] finale unavailable:', e.message));

    this.setupHeroIntersection();
    document.addEventListener('visibilitychange', this.boundVisibility);

    if (!playing) {
      this.onAwaitGesture();
      return;
    }

    this.begin();
  }

  async resumeAutoplay() {
    if (this.clips.hero) {
      await this.clips.hero.play();
      this.begin();
    }
  }

  begin() {
    this.root.classList.remove('is-booting');
    this.t0 = performance.now();
    this.running = true;
    this.bindPointer();
    this.onStarted();

    const q = new URLSearchParams(location.search).get('t');
    if (q !== null) {
      const at = q === 'end' ? T.settled : parseFloat(q);
      if (Number.isFinite(at)) {
        this.t0 = performance.now() - at * 1000;
        for (const [when, name] of CUES) {
          if (at >= when) {
            this.fired.add(name);
            this.root.classList.add(`is-${name}`);
          }
        }
      }
    }

    if (this.reduced) {
      this.t0 = performance.now() - T.settled * 1000;
      for (const [, name] of CUES) this.root.classList.add(`is-${name}`);
      const c = this.clips.hero;
      const still = () => {
        c.pause();
        this.renderStill();
        window.addEventListener('resize', this.debounce(this.renderStill.bind(this), 160));
      };
      c.el.addEventListener('seeked', still, { once: true });
      c.el.currentTime = Math.min(6, (c.duration || 8) * 0.6);
      return;
    }

    this.rafId = requestAnimationFrame(this.frame.bind(this));
  }

  handleLayout() {
    if (!this.stage || !this.furniture) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const L = computeLayout(w, h);
    this.layout = L;
    this.stage.resize(L);

    const capPx = Math.round(L.word.capH * L.dpr);
    if (!this.word || Math.abs(this.word.capPx - capPx) > 2) {
      const word = buildWord(capPx, this.stage.maxTexture);
      word.capPx = capPx;
      this.word = word;
      this.stage.setWord(word);
      this.order = letterOrder(word.letters);
    }
    this.furniture.apply(L);
  }

  bindPointer() {
    if (this.reduced || matchMedia('(pointer: coarse)').matches) return;
    window.addEventListener('pointermove', this.boundPointerMove, { passive: true });
    window.addEventListener('pointerleave', this.boundPointerLeave);
  }

  handlePointerMove(e) {
    this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }

  handlePointerLeave() {
    this.pointer.tx = 0;
    this.pointer.ty = 0;
  }

  frame(now) {
    if (!this.running) return;
    // the hero is scrolled away: skip the full-screen WebGL draw entirely so
    // the sections below get the whole GPU budget (main cause of scroll lag)
    if (this.heroOnScreen === false) {
      this.last = now;
      this.rafId = requestAnimationFrame(this.frame.bind(this));
      return;
    }
    const t = (now - this.t0) / 1000;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;

    for (const [at, name] of CUES) {
      if (t >= at && !this.fired.has(name)) {
        this.fired.add(name);
        this.root.classList.add(`is-${name}`);
      }
    }

    const p = this.pointer;
    p.x = damp(p.x, p.tx, 3.1, dt);
    p.y = damp(p.y, p.ty, 3.1, dt);

    const gate = clamp((t - T.settled + 0.9) / 1.2);
    this.stage.parallax.x = p.x * gate;
    this.stage.parallax.y = p.y * gate;

    const state = sample(t, this.word.letters.length, this.order);

    if (state.settled) {
      const b = Math.sin(t * 0.42) * 0.5 + Math.sin(t * 0.27 + 1.3) * 0.5;
      for (const l of state.letters) l.dy = b * 0.0035;
    }

    this.stage.render(state, t, this.clips);
    this.rafId = requestAnimationFrame(this.frame.bind(this));
  }

  setupHeroIntersection() {
    const heroWrap = document.querySelector('.stage-wrap');
    const spacer = document.querySelector('.hero-spacer');
    if (heroWrap && spacer && 'IntersectionObserver' in window) {
      this.intersectionObserver = new IntersectionObserver(([e]) => {
        const c = this.clips.hero;
        if (!c) return;
        this.heroOnScreen = e.isIntersecting;
        if (e.isIntersecting) {
          c.play();
          heroWrap.style.visibility = '';
        } else {
          c.pause();
          heroWrap.style.visibility = 'hidden';
        }
      }, { threshold: 0 });
      this.intersectionObserver.observe(spacer);
    }
  }

  handleVisibility() {
    const hidden = document.visibilityState === 'hidden';
    for (const c of Object.values(this.clips)) {
      if (!c) continue;
      if (hidden) c.pause();
      else if (this.heroOnScreen !== false) c.play();
    }
  }

  renderStill() {
    this.handleLayout();
    if (!this.word) return;
    const state = sample(T.settled + 1, this.word.letters.length, this.order);
    this.stage.render(state, T.settled + 1, this.clips);
  }

  degrade(reason) {
    console.warn('[gireesh] falling back:', reason);
    this.root.classList.remove('is-booting');
    this.root.classList.add('is-fallback');
    for (const [, name] of CUES) this.root.classList.add(`is-${name}`);
    this.onDegrade(reason);
  }

  destroy() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('orientationchange', this.boundOrientation);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerleave', this.boundPointerLeave);
    document.removeEventListener('visibilitychange', this.boundVisibility);
    if (this.intersectionObserver) this.intersectionObserver.disconnect();
    for (const c of Object.values(this.clips)) {
      if (c && c.pause) c.pause();
    }
  }

  wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  debounce(fn, ms) {
    let id;
    return (...a) => {
      clearTimeout(id);
      id = setTimeout(() => fn(...a), ms);
    };
  }
}

