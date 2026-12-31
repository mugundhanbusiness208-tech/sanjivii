import React from 'react';
import { portfolioConfig } from '../portfolioConfig.js';

export default function UniverseSection() {
  const { number, title, subtitle } = portfolioConfig.scene2;
  const words = title.split(" ");
  const cut = Math.ceil(words.length / 2);
  return (
    <section className="universe" id="universe" aria-labelledby="uniTitle">
      <header className="universe__title" id="uniTitle">
        <p className="universe__over">{number}</p>
        <h2 className="universe__name">
          {words.slice(0, cut).join(" ")}<br />{words.slice(cut).join(" ")}
        </h2>
        <p className="universe__sub">{subtitle}</p>
      </header>

      <ul className="sr-only">
        <li>Adobe Photoshop</li><li>Adobe Illustrator</li>
        <li>Adobe Premiere Pro</li><li>Canva</li>
      </ul>

      <video
        id="uniFilm"
        muted
        playsInline
        loop
        preload="metadata"
        disablePictureInPicture
        aria-hidden="true"
      >
        <source src="/media/tools_video.mp4" type="video/mp4" />
      </video>
      <div className="universe__veil" id="uniVeil" aria-hidden="true"></div>
    </section>
  );
}

