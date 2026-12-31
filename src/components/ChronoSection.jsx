import React from 'react';

export default function ChronoSection() {
  return (
    <section className="chrono" id="chrono" aria-labelledby="chronoTitle">
      <div className="chrono__pin">
        <canvas id="chronoStage" aria-hidden="true"></canvas>

        <h2 className="chrono__title" id="chronoTitle">
          <span>A</span>
          <span>Journey</span>
          <span>Through</span>
          <span>Time</span>
        </h2>

        <p className="chrono__rail" aria-hidden="true">
          <i></i>
          <span>Ideas</span>
          <span>Experiences</span>
          <span>People</span>
          <span>Projects</span>
          <span>Me</span>
          <i></i>
        </p>

        <p className="chrono__hint" aria-hidden="true">
          Scroll<br />to travel<br />through time<i></i>
        </p>

        <p className="chrono__note chrono__note--bl" aria-hidden="true">
          Same<br />curiosity<br />a brighter<br />tomorrow
        </p>

        <p className="chrono__note chrono__note--br" aria-hidden="true">
          Still<br />designing<br />what's<br />next<i></i>
        </p>

        <div className="chrono__deck" id="chronoDeck"></div>

        <canvas id="chronoFront" aria-hidden="true"></canvas>
      </div>
    </section>
  );
}

