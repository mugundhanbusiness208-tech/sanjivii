import React, { useState } from 'react';
import { portfolioConfig } from '../portfolioConfig.js';

const SERVICE_OPTIONS = {
  'Video Editing': [
    'Instagram Reels / Shorts',
    'Product Promo / Ad',
    'Brand Story / Commercial',
    'YouTube / Event Edit',
  ],
  'Poster Design': [
    'Product / Social Media Poster',
    'Brand Identity / Logo',
    'Event / Offer Flyer',
    'Custom Creative',
  ],
  'Video + Poster': [
    'Social Media Campaign',
    'Product Launch Package',
    'Complete Brand Kit',
  ],
};

export default function FinaleSection() {
  const { name, fullName = name, social, copyrightYear, contact = {} } = portfolioConfig;
  const [open, setOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [service, setService] = useState('Video Editing');
  const [style, setStyle] = useState(SERVICE_OPTIONS['Video Editing'][0]);
  const [notes, setNotes] = useState('');

  const handleServiceChange = (next) => {
    setService(next);
    setStyle(SERVICE_OPTIONS[next][0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const phone = `91${contact.phone || '9342655515'}`;
    const lines = [
      `Hi ${fullName}! I'd like to book a project:`,
      clientName.trim() ? `• Name: ${clientName.trim()}` : null,
      `• Service: ${service}`,
      `• Type: ${style}`,
      notes.trim() ? `• Details: ${notes.trim()}` : null,
    ].filter(Boolean);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  return (
    <footer className="fin" id="fin" aria-label="Closing">
      <div className="fin__pin">
        <h2 className="sr-only">{name}</h2>

        <div className="fin__stage1" id="finStage1">
          <canvas id="finBack" aria-hidden="true"></canvas>
          <canvas id="finMan" aria-hidden="true"></canvas>

          <p className="f-cap f-cap--tl" aria-hidden="true">
            Ideas<br />Designs<br />Experiences<br />Real Impact
          </p>
          <blockquote className="f-cap f-cap--quote">
            &ldquo;Good<br />Design<br />Smokes<br />Louder.&rdquo;
          </blockquote>
          <p className="f-cap f-cap--blw" aria-hidden="true">
            A<br />Designer&rsquo;s<br />World
          </p>
          <p className="f-cap f-cap--tr" aria-hidden="true">
            Same<br />Passion<br />A Brighter<br />Tomorrow
          </p>
          <p className="f-cap f-cap--br" aria-hidden="true">
            Design<br />Build<br />Explore<br />Repeat
          </p>
        </div>

        <div className="fin__dim" id="finDim" aria-hidden="true"></div>

        <figure className="fin__frame2" id="finFrame2" aria-hidden="true" hidden>
          <img id="finFrame2Img" alt="" draggable="false" decoding="async" />
        </figure>

        <div className="fin__bar">
          <div className="fin__contact">
            <span className="fin__label">Contact</span>
            {contact.email && (
              <a className="fin__line" href={`mailto:${contact.email}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3z M3 7l9 6 9-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                <span className="fin__email">{contact.email}</span>
              </a>
            )}
            {contact.phone && (
              <a className="fin__line" href={`tel:+91${contact.phone}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.6 3.4-1.7 2.2a12 12 0 0 0 7.4 7.4l2.2-1.7 3.4 2.6-1.3 3A3 3 0 0 1 16 21C8.8 20.6 3.4 15.2 3 8a3 3 0 0 1 1.6-3.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                <span>+91 {contact.phone.slice(0, 5)} {contact.phone.slice(5)}</span>
              </a>
            )}
            <button type="button" className="fin__book" onClick={() => setOpen(true)}>
              Book Now
            </button>
          </div>
          <nav className="fin__soc" aria-label="Social">
            {social.map((item, i) => (
              <a
                key={i}
                href={item.url}
                {...(item.url.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {item.name}
              </a>
            ))}
          </nav>
          <small className="fin__c">&copy; {copyrightYear} {fullName}{contact.location ? ` · ${contact.location}` : ''} &mdash; All rights reserved</small>
        </div>
      </div>

      {open && (
        <div className="fin-modal" role="dialog" aria-modal="true" aria-labelledby="finModalTitle"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <form className="fin-modal__card" onSubmit={handleSubmit}>
            <div className="fin-modal__slate" aria-hidden="true">
              <span className="fin-modal__rec"><i></i>REC &middot; STUDIO BOOKING</span>
              <span className="fin-modal__tc">24FPS &middot; 4K</span>
            </div>
            <button type="button" className="fin-modal__close" aria-label="Close" onClick={() => setOpen(false)}>&times;</button>
            <h3 className="fin-modal__title" id="finModalTitle">Book {fullName}</h3>
            <p className="fin-modal__sub">Select your project type and send directly to WhatsApp.</p>

            <label className="fin-modal__field">
              <span>Your Name</span>
              <input
                type="text"
                placeholder="Enter your name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
              />
            </label>

            <div className="fin-modal__field">
              <span>Service</span>
              <div className="fin-modal__pills">
                {Object.keys(SERVICE_OPTIONS).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`fin-modal__pill${service === opt ? ' is-on' : ''}`}
                    onClick={() => handleServiceChange(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="fin-modal__field">
              <span>Format / Style</span>
              <div className="fin-modal__pills">
                {SERVICE_OPTIONS[service].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`fin-modal__pill${style === item ? ' is-on' : ''}`}
                    onClick={() => setStyle(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <label className="fin-modal__field">
              <span>Project Brief (Optional)</span>
              <textarea
                rows="3"
                placeholder="Share your concept, quantity, or deadline..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>

            <button type="submit" className="fin-modal__submit">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.6.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6-.2.2-.4.4-.5.6-.2.2-.4.4-.2.7.2.4.9 1.5 1.9 2.4 1.3 1.2 2.4 1.5 2.8 1.7.3.1.5.1.7-.1.2-.2.9-1 1.1-1.4.2-.4.5-.3.8-.2.3.1 2.1 1 2.4 1.2.4.2.6.3.7.4.1.2.1.9-.1 1.5z" fill="currentColor" /></svg>
              <span>Send via WhatsApp</span>
            </button>
          </form>
        </div>
      )}
    </footer>
  );
}
