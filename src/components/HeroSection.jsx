import React from 'react';
import Header from './Header.jsx';
import MobileMenu from './MobileMenu.jsx';
import BootOverlay from './BootOverlay.jsx';
import { portfolioConfig } from '../portfolioConfig.js';

export default function HeroSection({
  canvasRef,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  bootDone,
  bootProgress,
  showEnter,
  onEnter
}) {
  const { welcomeText, name, titles = [] } = portfolioConfig;

  return (
    <>
    {/* header + menu live outside the stage so the scrolling sections never cover them */}
    <Header onToggleMenu={onToggleMenu} menuOpen={menuOpen} />
    <MobileMenu isOpen={menuOpen} onClose={onCloseMenu} />

    <div className="stage-wrap">
      <canvas id="stage" ref={canvasRef} aria-hidden="true"></canvas>

      <div className="furniture" aria-hidden="true">
        <p className="welcome" id="welcome">
          <b className="welcome__dots">•••</b>
          <span className="welcome__text">{welcomeText}</span>
          <b className="welcome__dots">•••</b>
        </p>

        <p className="chip chip--artist" id="chipArtist">
          <span>•{titles[0] || name}•</span>
        </p>
        <p className="chip chip--legend" id="chipLegend">
          <span>•{titles[1] || 'Legend'}•</span>
        </p>

        <div className="arrows arrows--l" id="arrowsL"></div>
        <div className="arrows arrows--r" id="arrowsR"></div>
        <div className="grid-dots grid-dots--br" id="dotsBR"></div>
      </div>

      <BootOverlay
        isDone={bootDone}
        progress={bootProgress}
        showEnter={showEnter}
        onEnter={onEnter}
      />
    </div>
    </>
  );
}