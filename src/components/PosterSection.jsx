import React, { useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../portfolioConfig.js';

// Pinned, and driven by the scroll:
//   arrive  -> a phone showing the feed, three posters leaning beside it
//   scroll  -> they lift away while the ten feed cards rise into a grid
//   settle  -> the grid holds, then the page moves on to the next section
// Scrolling back plays it in reverse.

const { posters, name } = portfolioConfig;

const Icon = ({ d, className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const HEART = 'M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z';
const COMMENT = 'M20.5 11.6a8.3 8.3 0 0 1-12 7.4L3.5 20.5 5 15.6a8.3 8.3 0 1 1 15.5-4z';
const SHARE = 'M21 3L10 14M21 3l-7 18-4-7-7-4z';
const SAVE = 'M6 3.5h12v17l-6-4.6-6 4.6z';
const HOME = 'M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z';
const SEARCH = 'M15.5 15.5L20.5 20.5M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z';
const PLUS = 'M4.5 4.5h15v15h-15zM12 8.5v7M8.5 12h7';
const USER = 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-4 3.3-6 7.5-6s7.5 2 7.5 6';
const CAMERA = 'M3.5 7.5h4l1.5-2.5h6l1.5 2.5h4v12h-17zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z';

const Poster = ({ item }) => <img src={item.img} alt={item.title} draggable="false" decoding="async" />;

function Actions({ title }) {
  const [liked, setLiked] = useState(true);
  return (
    <div className="po-actions">
      <button type="button" className={`po-like${liked ? ' is-liked' : ''}`}
        aria-pressed={liked} aria-label={`Like ${title}`} onClick={() => setLiked(!liked)}>
        <Icon d={HEART} />
      </button>
      <Icon d={COMMENT} />
      <Icon d={SHARE} />
      <Icon d={SAVE} className="po-save" />
    </div>
  );
}

// leans toward the mouse
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 16}deg`);
};
const untilt = (e) => {
  e.currentTarget.style.removeProperty('--ry');
  e.currentTarget.style.removeProperty('--rx');
};

const UserRow = () => (
  <div className="po-user"><i>{name[0]}</i><b>{name}</b><span>&middot;&middot;&middot;</span></div>
);

function Phone({ item, stories }) {
  return (
    <div className="po-phone">
      <div className="po-phone__screen">
        <div className="po-phone__top"><Icon d={CAMERA} /><u /><Icon d={SHARE} /></div>
        <div className="po-stories" aria-hidden="true">
          {stories.map((s, i) => <span key={i}><img src={s.img} alt="" draggable="false" /></span>)}
        </div>
        <UserRow />
        <div className="po-phone__post"><Poster item={item} /></div>
        <Actions title={item.title} />
        <UserRow />
        <div className="po-phone__nav" aria-hidden="true">
          {[HOME, SEARCH, PLUS, HEART, USER].map((d) => <Icon key={d} d={d} />)}
        </div>
      </div>
    </div>
  );
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const span = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = (v) => 1 - (1 - v) ** 3;
const easeInOut = (v) => v * v * (3 - 2 * v);

export default function PosterSection() {
  const root = useRef(null);

  useEffect(() => {
    const section = root.current;
    const stage = section.querySelector('.po-stage');
    const spots = [...section.querySelectorAll('.po-spot')];
    const title = section.querySelector('.po-title');
    const rings = section.querySelectorAll('.po-back i');
    const feed = section.querySelector('.po-feed');
    const grid = section.querySelector('.po-grid');
    const cells = [...section.querySelectorAll('.po-cell')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let stageH = 0; let travel = 0; let cols = 5; let room = 1;
    const measure = () => {
      stageH = stage.clientHeight;
      travel = Math.max(0, grid.offsetHeight - stageH);   // upright screens: taller than the view
      cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      room = Math.max(1, section.offsetHeight - window.innerHeight);
    };

    const draw = (p) => {
      // the first view lifts away, each piece at its own pace
      spots.forEach((el, i) => {
        const t = span(p, 0.10 + i * 0.025, 0.44 + i * 0.025);
        const e = t * t * (1.6 - 0.6 * t);
        el.style.transform = reduced ? ''
          : `translate3d(0, ${(-e * stageH * 1.25).toFixed(1)}px, 0) rotate(${(e * (i ? 16 : -7)).toFixed(2)}deg)`;
        el.style.opacity = reduced ? (1 - t).toFixed(3) : '1';
        el.style.visibility = t >= 1 ? 'hidden' : 'visible';
      });
      // ...and the feed rises beneath it, card by card
      const wave = travel ? 0.022 : 0.026;
      cells.forEach((el, i) => {
        const col = i % cols;
        const order = Math.floor(i / cols) * (travel ? 2 : 3) + Math.abs(col - (cols - 1) / 2);
        const t = span(p, 0.22 + order * wave, 0.52 + order * wave);
        const left = 1 - easeOut(t);
        const lean = (col - (cols - 1) / 2) * 7;
        el.style.transform = reduced ? ''
          : `translate3d(0, ${(left * (stageH * 1.15)).toFixed(1)}px, 0) rotateX(${(-left * 42).toFixed(2)}deg) rotate(${(left * lean).toFixed(2)}deg)`;
        el.style.opacity = reduced ? t.toFixed(3) : '1';
      });
      feed.style.visibility = p > 0.2 ? 'visible' : 'hidden';
      grid.style.transform = `translate3d(0, ${(-travel * easeInOut(span(p, 0.52, 0.95))).toFixed(1)}px, 0)`;
      // the caption gives way to the cards; the rings behind open up
      title.style.opacity = (1 - span(p, 0.08, 0.22)).toFixed(3);
      rings[0].style.transform = `scale(${(0.86 + p * 0.5).toFixed(4)})`;
      rings[1].style.transform = `scale(${(1.3 + p * 0.7).toFixed(4)})`;
    };

    let raf = 0; let shown = -1; let last = 0; let visible = false;
    const target = () => clamp01(-section.getBoundingClientRect().top / room);
    const tick = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const want = target();
      const next = shown < 0 || reduced ? want : shown + (want - shown) * (1 - Math.exp(-11 * dt));
      shown = Math.abs(want - next) < 0.0004 ? want : next;
      draw(shown);
      if (visible && shown !== want) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const resize = () => { measure(); draw(shown < 0 ? target() : shown); wake(); };

    measure();
    draw(target());
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    ro.observe(section);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      section.classList.toggle('is-visible', visible);
      wake();
    }, { threshold: 0 });
    io.observe(section);
    // the entrance plays when the pinned view is really on screen
    const enter = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) section.classList.add('is-in');
    }, { threshold: 0.4 });
    enter.observe(section.querySelector('.po-pin'));
    window.addEventListener('scroll', wake, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); enter.disconnect();
      window.removeEventListener('scroll', wake);
    };
  }, []);

  const [lead, ...side] = posters.featured;

  return (
    <section ref={root} id="posters" className="posters" aria-labelledby="postersTitle">
      <div className="po-pin">
        <div className="po-back" aria-hidden="true"><i /><i /></div>
        <h2 className="po-title" id="postersTitle">{posters.title}</h2>

        <div className="po-stage">
          <div className="po-first">
            <div className="po-spot po-spot--phone">
              <div className="po-in"><Phone item={lead} stories={posters.feed.slice(0, 5)} /></div>
            </div>
            {side.map((p, i) => (
              <div className={`po-spot po-spot--${i + 1}`} key={p.img} style={{ '--i': i + 1 }}>
                <div className="po-in">
                  <div className="po-float">
                    <div className="po-tilt po-poster" onPointerMove={tilt} onPointerLeave={untilt}>
                      <Poster item={p} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="po-feed">
            <div className="po-grid">
              {posters.feed.map((p, i) => (
                <div className="po-cell" key={p.img} style={{ '--i': i }}>
                  <div className="po-float">
                    <div className="po-tilt po-poster" onPointerMove={tilt} onPointerLeave={untilt}>
                      <Poster item={p} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
