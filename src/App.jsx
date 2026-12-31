import React, { useState, useEffect, useRef } from 'react';
import HeroSection from './components/HeroSection.jsx';
import UniverseSection from './components/UniverseSection.jsx';
import ChronoSection from './components/ChronoSection.jsx';
import GallerySection from './components/GallerySection.jsx';
import PosterSection from './components/PosterSection.jsx';
import FinaleSection from './components/FinaleSection.jsx';
import { CinematicController } from './orchestrator.js';
import { initSmoothScroll } from './lib/smoothScroll.js';

import './styles/app.css';
import './styles/universe.css';
import './styles/chrono.css';
import './styles/projects.css';
import './styles/posters.css';
import './styles/finale.css';

export default function App() {
  const canvasRef = useRef(null);
  const controllerRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bootDone, setBootDone] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);
  const [showEnter, setShowEnter] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => { initSmoothScroll(); }, []);

  useEffect(() => {
    const controller = new CinematicController({
      onProgress: (p) => setBootProgress(p),
      onAwaitGesture: () => setShowEnter(true),
      onStarted: () => setBootDone(true),
      onDegrade: (reason) => {
        console.warn('Degraded:', reason);
        setFallback(true);
        setBootDone(true);
      }
    });

    controllerRef.current = controller;

    if (canvasRef.current) {
      controller.start(canvasRef.current);
    }

    return () => {
      controller.destroy();
    };
  }, []);

  const handleToggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    document.documentElement.classList.toggle('is-menu', next);
  };

  const handleCloseMenu = () => {
    setMenuOpen(false);
    document.documentElement.classList.remove('is-menu');
  };

  const handleEnter = async () => {
    setShowEnter(false);
    if (controllerRef.current) {
      await controllerRef.current.resumeAutoplay();
    }
  };

  return (
    <>
      <h1 className="sr-only">
        Sanjivi S — Graphic Designer and Video Editor from Pondicherry. Welcome to my world.
      </h1>

      <HeroSection
        canvasRef={canvasRef}
        menuOpen={menuOpen}
        onToggleMenu={handleToggleMenu}
        onCloseMenu={handleCloseMenu}
        bootDone={bootDone}
        bootProgress={bootProgress}
        showEnter={showEnter}
        onEnter={handleEnter}
      />

      {fallback && (
        <div className="fallback">
          <p>SANJIVI</p>
          <small>Welcome to my world</small>
        </div>
      )}

      <main className="flow">
        <div className="hero-spacer" aria-hidden="true"></div>
        {/* work first: videos, then posters; then the tools, the story, contact */}
        <GallerySection />
        <PosterSection />
        <UniverseSection />
        <ChronoSection />
        <FinaleSection />
      </main>
    </>
  );
}

