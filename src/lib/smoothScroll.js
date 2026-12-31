// Inertial smooth scrolling for mouse wheels and trackpads (dependency-free).
//
// It still uses the browser's native scroll position (window.scrollTo), so
// every position:sticky pin, IntersectionObserver and getBoundingClientRect
// in the scenes keeps working unchanged. Only the wheel input is smoothed:
// touch, keyboard, scrollbar dragging and find-in-page stay native.

const EASE = 7;          // higher = snappier, lower = floatier
const STOP = 0.4;        // px: close enough to the target to stop

let target = 0;
let current = 0;
let raf = 0;
let last = 0;
let enabled = false;

const maxY = () =>
  Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
const clamp = (v) => Math.min(maxY(), Math.max(0, v));

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  current += (target - current) * (1 - Math.exp(-EASE * dt));
  if (Math.abs(target - current) < STOP) current = target;
  window.scrollTo(0, current);
  if (current !== target) raf = requestAnimationFrame(tick);
  else raf = 0;
}

function run() {
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

function scrollableParent(el) {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (!(n instanceof Element)) continue;
    const s = getComputedStyle(n);
    if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) return n;
  }
  return null;
}

function onWheel(e) {
  if (e.ctrlKey || e.defaultPrevented) return;          // pinch / ctrl+wheel zoom
  if (scrollableParent(e.target)) return;               // let inner scrollers work
  e.preventDefault();
  let d = e.deltaY;
  if (e.deltaMode === 1) d *= 16;                        // lines
  else if (e.deltaMode === 2) d *= window.innerHeight;   // pages
  if (!raf) current = window.scrollY;                    // resync after native scrolls
  target = clamp(target + d);
  run();
}

function onScroll() {
  // our own scrollTo lands within a pixel of current; anything else is native
  if (raf && Math.abs(window.scrollY - current) < 2) return;
  // a native scroll (keyboard, scrollbar, touch): adopt it and cancel ours
  if (raf) { cancelAnimationFrame(raf); raf = 0; }
  current = target = window.scrollY;
}

export function initSmoothScroll() {
  if (enabled || typeof window === 'undefined') return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (reduced || touchOnly) return;
  enabled = true;
  current = target = window.scrollY;
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { target = clamp(target); }, { passive: true });
}

/** Glide to a y position (or an element's top) with the same easing. */
export function smoothScrollTo(to) {
  const y = typeof to === 'number'
    ? to
    : to.getBoundingClientRect().top + window.scrollY;
  if (!enabled) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }
  current = window.scrollY;
  target = clamp(y);
  run();
}
