// Centralized configuration file to easily edit your portfolio details

export const portfolioConfig = {
  name: 'SANJIVI',          // header logo + the giant hero wordmark
  fullName: 'Sanjivi S',
  titles: ['Graphic Designer', 'Video Editor'],   // hero chips
  roles: ['Graphic Designer', 'Video Editor', 'Brand Identity'],

  // ---- from the resume ------------------------------------------------------
  contact: {
    location: 'Pondicherry',
    phone: '9342655515',
    email: 'sanjivi0506@gmail.com',
  },

  // "A Journey Through Time" — the six cards on the timeline, in order.
  // year = the big numeral on the timeline, key = card heading,
  // lines = 2-3 short lines under it. img keeps each card's artwork.
  journey: [
    {
      year: '2023', img: 2021, key: 'Education',
      lines: ['B.Com', 'Corporate Secretaryship', '2023 – 2026'],
    },
    {
      year: '2025', img: 2022, key: 'Freelance',
      lines: ['Freelance Graphic Designer', 'Logos · Posters · Branding', '2025 – Present'],
    },
    {
      year: '2025', img: 2023, key: 'Brand Identity',
      lines: ['Logo · Typography', 'Colour palettes', 'Brand collateral'],
    },
    {
      year: '2025', img: 2024, key: 'Video Editing',
      lines: ['Short-form promos', 'Social media videos', 'Adobe Premiere Pro'],
    },
    {
      year: '2026', img: 2025, key: 'ROVAQ',
      lines: ['Complete brand identity', 'Research · Mood boards', 'Visual guidelines'],
    },
    {
      year: 'Now', img: 2026, key: 'Today',
      lines: ['1 year experience', 'Concept to delivery', 'On-time projects'],
    },
  ],
  welcomeText: 'Welcome to my world',
  yearTag: 'MMXXVI',
  copyrightYear: '2026',

  navigation: [
    { label: 'Home', href: '#' },
    { label: 'Work', href: '#gallery' },
    { label: 'About', href: '#universe' },
    { label: 'Journal', href: '#chrono' },
    { label: 'Contact', href: '#fin' }
  ],

  social: [
    { name: 'Behance', url: 'https://www.behance.net/sanjivisaravan' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/sanjivi-s-0054a4361/' }

  ],

  scene2: {
    number: 'Scene 04 · Sanjivi S',
    title: 'The Creative Universe',
    // design tools from the resume
    subtitle: 'Photoshop · Illustrator · Premiere Pro · Canva'
  },

  scene3: {
    title: 'A Journey Through Time',
    rail: ['Ideas', 'Experiences', 'People', 'Projects', 'Me'],
    hint: 'Move to travel through time'
  },

  scene4: {
    title: 'Projects',
    tagline: 'Ideas · Interfaces · Experiences · Real Impact'
  },

  // The Projects videos (files in public/videos/). The first twelve are the
  // screens on the wall. poster is the still shown until the video plays.
  // start = the second the preview begins at (its hook, same as the still).
  // focus: the wide screens crop these upright reels; 0 keeps the top of the
  // picture in view, 100 the bottom.
  videos: [
    { title: 'PY Bucket Biryani: New Spot', src: '/videos/bucket-biryani-spot.mp4', poster: '/videos/bucket-biryani-spot.jpg', start: 5.6, focus: 50 },   // upper left
    { title: 'Car Wheel Alignment', src: '/videos/wheel-alignment.mp4', poster: '/videos/wheel-alignment.jpg', start: 9.9, focus: 45 },   // left
    { title: 'Sheru Bhai at Sri Guru Electronics', src: '/videos/sheru-bhai.mp4', poster: '/videos/sheru-bhai.jpg', start: 7.4, focus: 26 },   // top centre, the big one (plays by itself)
    { title: 'Ravi Departmental Store: Daily Needs', src: '/videos/ravi-daily-needs.mp4', poster: '/videos/ravi-daily-needs.jpg', start: 5.8, focus: 64 },   // upper right
    { title: 'Anbu Traders & Anbu Paints', src: '/videos/anbu-paints.mp4', poster: '/videos/anbu-paints.jpg', start: 6.7, focus: 48 },   // small row 1
    { title: 'Pondy Boating for Kids', src: '/videos/kids-boating.mp4', poster: '/videos/kids-boating.jpg', start: 15.2, focus: 28 },   // small row 2
    { title: 'PY Bucket Biryani: Grand Opening', src: '/videos/biryani-grand-opening.mp4', poster: '/videos/biryani-grand-opening.jpg', start: 6.3, focus: 35 },   // small row 3
    { title: 'Assam Tea: Full Energy', src: '/videos/assam-tea-energy.mp4', poster: '/videos/assam-tea-energy.jpg', start: 1.5, focus: 50 },   // small row 4
    { title: 'Sri Guru Electronics: Festive Deals', src: '/videos/sri-guru-appliances.mp4', poster: '/videos/sri-guru-appliances.jpg', start: 14.7, focus: 68 },   // small row 5
    { title: 'Ravi Departmental Store: Family Needs', src: '/videos/ravi-lion.mp4', poster: '/videos/ravi-lion.jpg', start: 13.5, focus: 22 },   // right
    { title: 'Good Tea, Good Business', src: '/videos/good-tea.mp4', poster: '/videos/good-tea.jpg', start: 28.8, focus: 72 },   // lower left
    { title: 'Ravi Christmas Offers', src: '/videos/ravi-christmas.mp4', poster: '/videos/ravi-christmas.jpg', start: 7.0, focus: 30 },   // lower right
    // more videos: reached with the arrows in the player
    { title: 'Asian Paints Colour Cube', src: '/videos/colour-cube.mp4', poster: '/videos/colour-cube.jpg', focus: 30 },
    { title: 'Saha Assam Tea', src: '/videos/saha-assam-tea.mp4', poster: '/videos/saha-assam-tea.jpg', focus: 45 },
    { title: 'AC Offer: Sri Guru Air Systems', src: '/videos/ac-offer.mp4', poster: '/videos/ac-offer.jpg', focus: 40 },
    { title: 'Ravi Ayudha Pooja Offer', src: '/videos/ravi-ayudha-pooja.mp4', poster: '/videos/ravi-ayudha-pooja.jpg', focus: 45 },
    { title: 'Ravi Diwali Offer', src: '/videos/ravi-diwali.mp4', poster: '/videos/ravi-diwali.jpg', focus: 60 },
    { title: 'LED TV: Rs.1,000 Down Payment', src: '/videos/tv-down-payment.mp4', poster: '/videos/tv-down-payment.jpg', focus: 40 },
    { title: 'LED TV: Every Size', src: '/videos/tv-sizes.mp4', poster: '/videos/tv-sizes.jpg', focus: 40 },
  ],

  // The poster section. The images live in public/posters/ (4:5 portrait,
  // 1080x1350 is ideal). These are samples: replace a file with a real poster
  // of the same name, or point img at a new file.
  posters: {
    title: 'Poster Design',
    // first view: the first one is on the phone, the other three stand beside it
    featured: [
      { title: 'Turn Up Your Experience', img: '/posters/poster-01.jpg' },
      { title: 'Compact Design', img: '/posters/poster-02.jpg' },
      { title: 'Bloody Speed', img: '/posters/poster-05.jpg' },
      { title: 'World Heart Day', img: '/posters/poster-07.jpg' },
    ],
    // the four cards that rise as you scroll (single 4-column row)
    feed: [
      { title: 'Smart Watch', img: '/posters/poster-03.jpg' },
      { title: 'Level Up Your Setup', img: '/posters/poster-04.jpg' },
      { title: 'Bloody Speed', img: '/posters/poster-05.jpg' },
      { title: 'High Fidelity', img: '/posters/poster-06.jpg' },
    ]
  },

  finale: {
    quote: 'Good Design Smokes Louder.',
    caps: [
      'Ideas · Designs · Experiences · Real Impact',
      'A Designer’s World',
      'Same Passion · A Brighter Tomorrow',
      'Design · Build · Explore · Repeat'
    ]
  }
};

