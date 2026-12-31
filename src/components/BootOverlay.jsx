import React from 'react';

export default function BootOverlay({ isDone, progress = 0, showEnter, onEnter }) {
  return (
    <div className={`boot ${isDone ? 'is-done' : ''}`} id="boot">
      <div className="boot__bar">
        <i id="bootFill" style={{ width: `${progress}%` }}></i>
      </div>
      <button
        className="boot__enter"
        id="bootEnter"
        hidden={!showEnter}
        onClick={onEnter}
      >
        <span>Enter</span>
      </button>
    </div>
  );
}

