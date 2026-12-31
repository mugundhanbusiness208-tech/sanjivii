import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../portfolioConfig.js';
import { smoothScrollTo } from '../lib/smoothScroll.js';

// Header bar, built entirely in code (no image assets):
//  - distressed red wordmark made with an SVG noise filter, glitches on hover
//  - nav with a sliding red indicator, letter-scramble hover and scroll-spy
//  - cursor-following glow, scanning light along the chamfered rule
//  - pulsing pips and a shining LEGEND pill

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+/<>=';
const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ScrambleLabel({ text, run }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!run || reduceMotion()) { setOut(text); return; }
    let frame = 0;
    let raf;
    const total = text.length * 3 + 6;
    const tick = () => {
      frame++;
      const settled = Math.floor((frame / total) * text.length);
      setOut(
        text
          .split('')
          .map((ch, i) =>
            i < settled || ch === ' '
              ? ch
              : GLYPHS[(Math.random() * GLYPHS.length) | 0]
          )
          .join('')
      );
      if (frame < total) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, text]);
  return <span aria-hidden="true">{out}</span>;
}

export default function Header({ onToggleMenu, menuOpen }) {
  const { name, roles, navigation, welcomeText } = portfolioConfig;

  const hdrRef = useRef(null);
  const listRef = useRef(null);
  const linkRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(-1);
  const [scrambleKey, setScrambleKey] = useState({});
  const [ind, setInd] = useState({ x: 0, w: 0, ready: false });

  // Slide the indicator under the hovered item, else under the active one.
  useLayoutEffect(() => {
    const place = () => {
      const i = hover >= 0 ? hover : active;
      const a = linkRefs.current[i];
      const ul = listRef.current;
      if (!a || !ul) return;
      const ar = a.getBoundingClientRect();
      const ur = ul.getBoundingClientRect();
      setInd({ x: ar.left - ur.left + ar.width / 2, w: ar.width, ready: true });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [hover, active]);

  // Scroll-spy: highlight the section currently in view.
  useEffect(() => {
    const targets = navigation.map((n) =>
      n.href.length > 1 ? document.querySelector(n.href) : null
    );
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let idx = 0;
      targets.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
      hdrRef.current?.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [navigation]);

  // Cursor-following glow along the bar.
  useEffect(() => {
    const hdr = hdrRef.current;
    if (!hdr || reduceMotion()) return;
    const onMove = (e) => {
      const r = hdr.getBoundingClientRect();
      const near = e.clientY < r.bottom + 60;
      hdr.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hdr.style.setProperty('--glow', near ? '1' : '0');
    };
    const onLeave = () => hdr.style.setProperty('--glow', '0');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const go = (e, href, i) => {
    e.preventDefault();
    if (i !== undefined) setActive(i);
    const el = href.length > 1 ? document.querySelector(href) : null;
    smoothScrollTo(el || 0);
  };

  const enter = (i) => {
    setHover(i);
    setScrambleKey((k) => ({ ...k, [i]: (k[i] || 0) + 1 }));
  };

  return (
    <header className="hdr" id="hdr" ref={hdrRef}>
      {/* Distress filter for the wordmark: noise punches small pits into the text */}
      <svg className="hdr__defs" aria-hidden="true" focusable="false">
        <filter id="hdrDistress" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 0 0 0 -1.55"
            result="pits"
          />
          <feComposite in="SourceGraphic" in2="pits" operator="in" result="worn" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="1" seed="3" result="streak" />
          <feColorMatrix
            in="streak"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 0.12"
            result="shade"
          />
          <feComposite in="shade" in2="worn" operator="in" result="shadeIn" />
          <feMerge>
            <feMergeNode in="worn" />
            <feMergeNode in="shadeIn" />
          </feMerge>
        </filter>
      </svg>

      <span className="hdr__bg" aria-hidden="true"></span>
      <span className="hdr__glow" aria-hidden="true"></span>

      {/* Chamfered HUD rule + a red light that scans along it */}
      <svg className="hdr__rule" id="hdrRule" aria-hidden="true" preserveAspectRatio="none">
        <polyline
          id="hdrRulePath"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          id="hdrRuleScan"
          className="hdr__scan"
          fill="none"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Left: wordmark */}
      <a className="hdr__mark" href="#" aria-label={`${name}, home`} onClick={(e) => go(e, '#', 0)}>
        <span className="mark-word" data-text={name}>{name}</span>
      </a>

      <span className="hdr__div" aria-hidden="true"></span>

      <p className="hdr__roles">
        {roles.map((role, i) => (
          <span key={i} style={{ '--r': i }}>{role}</span>
        ))}
      </p>

      {/* Center navigation */}
      <nav className="hdr__nav" aria-label="Primary">
        <ul ref={listRef} onMouseLeave={() => setHover(-1)}>
          {navigation.map((item, i) => (
            <li key={i}>
              <a
                ref={(el) => (linkRefs.current[i] = el)}
                href={item.href}
                className={i === active ? 'is-active' : ''}
                aria-current={i === active ? 'page' : undefined}
                aria-label={item.label}
                data-nav
                onMouseEnter={() => enter(i)}
                onFocus={() => enter(i)}
                onBlur={() => setHover(-1)}
                onClick={(e) => go(e, item.href, i)}
              >
                <ScrambleLabel text={item.label.toUpperCase()} run={scrambleKey[i]} />
              </a>
            </li>
          ))}
          <li
            className={`hdr__ind ${ind.ready ? 'is-ready' : ''}`}
            aria-hidden="true"
            style={{ '--ix': `${ind.x}px`, '--iw': `${ind.w}px` }}
          >
            <i className="hdr__ind-line"></i>
            <i className="hdr__ind-dot"></i>
          </li>
        </ul>
      </nav>

      <span className="hdr__div" aria-hidden="true"></span>

      {/* Right: welcome + pips */}
      <div className="hdr__welcome">
        <span className="hdr__welcome-text">{welcomeText}</span>
        <span className="hdr__pips" aria-hidden="true">
          <i></i><i></i><i></i>
        </span>
      </div>

      {/* Right: LEGEND pill */}
      <a className="hdr__legend" href="#fin" onClick={(e) => go(e, '#fin', navigation.length - 1)}>
        <span>•LEGEND•</span>
      </a>

      {/* Mobile burger */}
      <button
        className="hdr__burger"
        id="burger"
        aria-expanded={menuOpen}
        aria-controls="menu"
        onClick={onToggleMenu}
      >
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span className="sr-only">Menu</span>
      </button>
    </header>
  );
}
