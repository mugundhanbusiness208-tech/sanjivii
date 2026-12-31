import React from 'react';

export default function GallerySection() {
  return (
    <section className="gallery" id="gallery" aria-labelledby="galleryTitle">
      <div className="gallery__pin">
        <canvas id="galleryStage" aria-hidden="true"></canvas>

        <div className="gallery__world">
          <div className="gallery__deck" id="galleryDeck"></div>
        </div>

        <h2 className="g-label g-label--projects" id="galleryTitle">Projects</h2>
        <p className="g-label g-label--ideas" aria-hidden="true">
          Logos<br />Brand Identity<br />Social Creatives<br /><b>Real Impact</b>
        </p>
        <p className="g-label g-label--scroll" aria-hidden="true">
          Scroll<br />Explore<br />Interact
        </p>
        <p className="g-label g-label--real" aria-hidden="true">
          Real<br />Projects<br />Real<br />Stories
        </p>
        <p className="g-label g-label--tomorrow" aria-hidden="true">
          Designing<br />A Brighter<br />Tomorrow
        </p>
        <span className="g-label g-label--num" id="galleryNum" aria-hidden="true">
          01
        </span>
      </div>

      <dialog className="g-player" id="galleryPlayer">
        <div className="g-player__screen">
          <video controls playsInline></video>
          <p className="g-player__soon">Video coming soon</p>
        </div>
        <div className="g-player__bar">
          <button type="button" data-go="-1" aria-label="Previous video">&#8249;</button>
          <p aria-live="polite"></p>
          <button type="button" data-go="1" aria-label="Next video">&#8250;</button>
        </div>
        <button type="button" className="g-player__close" aria-label="Close video">&times;</button>
      </dialog>
    </section>
  );
}

