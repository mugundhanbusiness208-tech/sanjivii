import React, { useEffect } from 'react';
import { portfolioConfig } from '../portfolioConfig.js';

export default function MobileMenu({ isOpen, onClose }) {
  const { navigation, welcomeText } = portfolioConfig;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <nav
      className="menu"
      id="menu"
      aria-label="Primary, expanded"
      hidden={!isOpen}
      onClick={(e) => {
        if (e.target.closest('a')) onClose();
      }}
    >
      <ul>
        {navigation.map((item, i) => (
          <li key={i}>
            <a
              href={item.href}
              className={i === 0 ? 'is-active' : ''}
              data-nav
              style={{ '--i': i }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="menu__tag">••• {welcomeText} •••</p>
    </nav>
  );
}
