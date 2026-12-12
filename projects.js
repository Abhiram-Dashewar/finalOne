/* =========================================================
   projects.js — data, demo artwork and HTML rendering
   Produces markup only. No event binding lives here.
   ========================================================= */
(function (window) {
  'use strict';

  /* ---------- small helpers ---------- */
  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function escapeXml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatPrice(value) {
    var number = Number(value);
    if (!isFinite(number) || number < 0) number = 0;
    return '\u20B9' + number.toLocaleString('en-IN');
  }

  function normalizePhone(phone) {
    var digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) return '91' + digits;
    if (digits.length === 11 && digits.charAt(0) === '0') return '91' + digits.slice(1);
    if (digits.length === 12 && digits.indexOf('91') === 0) return digits;
    return digits;
  }

  function formatPhone(phone) {
    var digits = normalizePhone(phone);
    if (digits.length === 12 && digits.indexOf('91') === 0) {
      return '+91 ' + digits.slice(2, 7) + ' ' + digits.slice(7);
    }
    return String(phone || '');
  }

  function telLink(project) {
    return 'tel:+' + normalizePhone(project.phone);
  }

  function whatsappLink(project) {
    var message = 'Hi ' + project.seller + ', I found your project "' +
      project.title + '" on Onyx & Gilded and I am interested. Is it still available?';
    return 'https://wa.me/' + normalizePhone(project.phone) + '?text=' + encodeURIComponent(message);
  }

  function createId() {
    return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  /* ---------- demo artwork (inline SVG data URI) ---------- */
  function artwork(label, note, variant) {
    var tones = [
      ['#12100E', '#2A231C'],
      ['#2A231C', '#12100E'],
      ['#3B2F25', '#171310']
    ];
    var tone = tones[variant % tones.length];
    var cx = [620, 180, 400][variant % 3];
    var cy = [118, 372, 250][variant % 3];

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">' +
        '<defs>' +
          '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="' + tone[0] + '"/>' +
            '<stop offset="1" stop-color="' + tone[1] + '"/>' +
          '</linearGradient>' +
          '<pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">' +
            '<path d="M50 0H0V50" fill="none" stroke="#C9A96E" stroke-opacity="0.15" stroke-width="1"/>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="800" height="500" fill="url(#bg)"/>' +
        '<rect width="800" height="500" fill="url(#grid)"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="150" fill="#C9A96E" fill-opacity="0.13"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="96" fill="none" stroke="#C9A96E" stroke-opacity="0.45" stroke-width="2"/>' +
        '<rect x="48" y="52" width="64" height="4" fill="#C9A96E"/>' +
        '<text x="48" y="112" font-family="Helvetica, Arial, sans-serif" font-size="16" letter-spacing="4" fill="#C9A96E">' +
          escapeXml(note) +
        '</text>' +
        '<text x="48" y="392" font-family="Helvetica, Arial, sans-serif" font-size="42" font-weight="700" fill="#E8E0D0">' +
          escapeXml(label) +
        '</text>' +
        '<text x="48" y="436" font-family="Helvetica, Arial, sans-serif" font-size="14" letter-spacing="3" fill="#E8E0D0" fill-opacity="0.5">' +
          'ONYX &amp; GILDED' +
        '</text>' +
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  var FALLBACK_IMAGE = artwork('PROJECT', 'PREVIEW', 0);

  /* ---------- demo projects ---------- */
  function makeDemo(index, options) {
    var shots = options.shots || ['OVERVIEW', 'DETAIL', 'SPEC SHEET'];
    return {
      id: 'demo-' + index,
      source: 'demo',
      title: options.title,
      category: options.category,
      price: options.price,
      description: options.description,
      components: options.components,
      seller: options.seller,
      phone: options.phone,
      createdAt: options.createdAt,
      images: shots.map(function (shot, i) { return artwork(options.label, shot, i); })
    };
  }

  var DEMO_PROJECTS = [
    makeDemo(1, {
      label: 'LINE BOT',
      title: 'Autonomous Line-Following Robot',
      category: 'Hardware',
      price: 2499,
      description: 'A tuned line-following robot that uses a five-channel IR array and PID control to glide along tight tracks without overshooting. Comes with the full Arduino sketch, a labelled wiring diagram and a 3D-printable chassis file.',
      components: ['Arduino Uno R3', '5-channel IR array', 'L298N motor driver', 'BO motors', '7.4V Li-ion pack'],
      seller: 'Ananya Sharma',
      phone: '9876543210',
      createdAt: '2025-11-02T10:20:00.000Z'
    }),
    makeDemo(2, {
      label: 'SMART HOME',
      title: 'ESP32 Smart Home Automation Kit',
      category: 'Hardware',
      price: 3999,
      description: 'Control four home appliances from your phone with this ESP32-based relay board. Includes a local web dashboard, a Blynk integration guide, DHT22 temperature and humidity readouts, and a laser-cut enclosure.',
      components: ['ESP32 DevKit', '4-channel relay board', 'DHT22 sensor', 'Blynk IoT', 'Laser-cut enclosure'],
      seller: 'Rohit Verma',
      phone: '9820456712',
      createdAt: '2025-10-18T09:00:00.000Z'
    }),
    makeDemo(3, {
      label: 'RESUME AI',
      title: 'AI Resume Screening Tool',
      category: 'Software',
      price: 1499,
      description: 'A Flask app that scores resumes against a job description using TF-IDF and scikit-learn classifiers. Ships with a sample dataset, a clean results dashboard and a documented API endpoint you can extend.',
      components: ['Python', 'scikit-learn', 'Flask', 'pandas', 'HTML/CSS'],
      seller: 'Sneha Iyer',
      phone: '9001234567',
      createdAt: '2025-11-14T14:30:00.000Z'
    }),
    makeDemo(4, {
      label: 'LOST&FOUND',
      title: 'Campus Lost & Found Web App',
      category: 'Software',
      price: 1999,
      description: 'A full-stack lost-and-found portal where students post items and claim them with a verification code. Includes image uploads, admin moderation, a searchable item feed and email notifications.',
      components: ['Node.js', 'Express', 'MongoDB', 'Cloudinary', 'HTML/CSS/JS'],
      seller: 'Karthik Rao',
      phone: '9988776655',
      createdAt: '2025-09-27T11:45:00.000Z'
    }),
    makeDemo(5, {
      label: 'SOIL SENSE',
      title: 'IoT Soil Moisture Monitor',
      category: 'Hardware',
      price: 1299,
      description: 'Solar-powered soil sensor that pushes moisture readings to a dashboard every fifteen minutes. NodeMCU based, with an OLED readout and a low-power deep-sleep configuration for weeks of uptime.',
      components: ['NodeMCU ESP8266', 'Capacitive soil sensor', 'OLED display', 'Solar panel', 'Blynk'],
      seller: 'Meera Nair',
      phone: '9445566778',
      createdAt: '2025-08-11T08:15:00.000Z'
    }),
    makeDemo(6, {
      label: 'SHOPKIT',
      title: 'Full-Stack E-Commerce Starter',
      category: 'Software',
      price: 4499,
      description: 'A production-ready storefront starter with cart, checkout and Razorpay sandbox integration. Includes a REST API, JWT authentication, an admin panel for products and a documented folder structure.',
      components: ['React', 'Node.js', 'Express', 'MongoDB', 'Razorpay'],
      seller: 'Aditya Singh',
      phone: '9812345670',
      createdAt: '2025-11-20T16:10:00.000Z'
    }),
    makeDemo(7, {
      label: 'ROBO ARM',
      title: 'Gesture-Controlled Robotic Arm',
      category: 'Hardware',
      price: 5999,
      description: 'A five-axis arm that mirrors your hand movements using flex sensors and an accelerometer. Servo calibration notes, the acrylic frame drawings and the full control sketch are included.',
      components: ['Arduino Mega', 'Flex sensors', '5x servo motors', 'MPU6050', 'Acrylic frame'],
      seller: 'Fatima Khan',
      phone: '9701122334',
      createdAt: '2025-10-05T13:00:00.000Z'
    }),
    makeDemo(8, {
      label: 'FACE ATTEND',
      title: 'Face Recognition Attendance System',
      category: 'Software',
      price: 2999,
      description: 'A desktop app that marks attendance from a live webcam feed using face embeddings. Stores records in SQLite and exports daily CSV reports for each class.',
      components: ['Python', 'OpenCV', 'face_recognition', 'Tkinter', 'SQLite'],
      seller: 'Vikram Patel',
      phone: '9098765432',
      createdAt: '2025-07-19T10:40:00.000Z'
    }),
    makeDemo(9, {
      label: 'SOLAR CHARGE',
      title: 'Solar-Powered Phone Charger',
      category: 'Hardware',
      price: 899,
      description: 'A compact solar charger that tops up a phone from a 6V panel with 18650 backup cells. Includes the TP4056 charging circuit, a boost converter layout and a printable case.',
      components: ['6V solar panel', 'TP4056 module', '18650 cells', 'Boost converter', 'USB port'],
      seller: 'Divya Menon',
      phone: '9611223344',
      createdAt: '2025-06-23T07:25:00.000Z'
    }),
    makeDemo(10, {
      label: 'SENTIMENT',
      title: 'Sentiment Analysis Dashboard',
      category: 'Software',
      price: 2199,
      description: 'A Streamlit dashboard that classifies product reviews as positive, neutral or negative and plots trends over time. Ships with a cleaned dataset and a reusable NLTK pipeline.',
      components: ['Python', 'NLTK', 'Streamlit', 'Plotly', 'pandas'],
      seller: 'Arjun Reddy',
      phone: '9880011223',
      createdAt: '2025-11-08T18:05:00.000Z'
    })
  ];

  /* ---------- data access ---------- */
  function getUserProjects() {
    return window.StorageService.loadProjects();
  }

  function getAll() {
    return getUserProjects().concat(DEMO_PROJECTS);
  }

  function getById(id) {
    var all = getAll();
    for (var i = 0; i < all.length; i += 1) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function countByCategory() {
    var all = getAll();
    var counts = { all: all.length, hardware: 0, software: 0 };
    all.forEach(function (project) {
      var key = String(project.category || '').toLowerCase();
      if (key === 'hardware') counts.hardware += 1;
      if (key === 'software') counts.software += 1;
    });
    return counts;
  }

  /* ---------- icons ---------- */
  var ICON_TRASH =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V5h6v2"/>' +
    '<path d="M6 7l1 13h10l1-13"/></svg>';

  var ICON_PHONE =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M5 4h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>';

  var ICON_WHATSAPP =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L4 20l1.2-4.3A8.5 8.5 0 1 1 21 11.5Z"/>' +
    '<path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/></svg>';

  /* ---------- rendering ---------- */
  function cardHTML(project, isHighlighted) {
    var isUser = project.source === 'user';
    var cover = (project.images && project.images[0]) || FALLBACK_IMAGE;
    var components = (project.components || []).filter(Boolean).slice(0, 3);

    var tags = components.length
      ? '<ul class="card__tags">' + components.map(function (item) {
          return '<li>' + escapeHtml(item) + '</li>';
        }).join('') + '</ul>'
      : '';

    var deleteButton = isUser
      ? '<button type="button" class="card__delete" data-action="delete" data-id="' +
        escapeAttr(project.id) + '" aria-label="Delete ' + escapeAttr(project.title) + '">' +
        ICON_TRASH + '</button>'
      : '';

    return '' +
      '<article class="project-card' + (isHighlighted ? ' is-highlighted' : '') + '"' +
      ' data-id="' + escapeAttr(project.id) + '" tabindex="-1">' +
        '<div class="card__media">' +
          '<img src="' + escapeAttr(cover) + '" alt="' + escapeAttr(project.title) + ' preview" loading="lazy">' +
          '<span class="chip chip--float">' + escapeHtml(project.category) + '</span>' +
          '<span class="badge badge--float ' + (isUser ? 'badge--user' : 'badge--demo') + '">' +
            (isUser ? 'Your listing' : 'Demo') + '</span>' +
          deleteButton +
        '</div>' +
        '<div class="card__body">' +
          '<h3 class="card__title">' + escapeHtml(project.title) + '</h3>' +
          '<p class="card__desc">' + escapeHtml(project.description) + '</p>' +
          tags +
          '<div class="card__footer">' +
            '<span class="card__price">' + formatPrice(project.price) + '</span>' +
            '<button type="button" class="btn btn--dark btn--sm" data-action="view" data-id="' +
              escapeAttr(project.id) + '">View Details</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function detailsHTML(project) {
    var images = (Array.isArray(project.images) && project.images.length)
      ? project.images
      : [FALLBACK_IMAGE];
    var isUser = project.source === 'user';
    var components = (project.components || []).filter(Boolean);

    var thumbs = images.map(function (src, index) {
      return '<button type="button" class="gallery__thumb' + (index === 0 ? ' is-active' : '') + '"' +
        ' data-thumb="' + index + '" aria-label="Show image ' + (index + 1) + '">' +
        '<img src="' + escapeAttr(src) + '" alt=""></button>';
    }).join('');

    var componentBlock = components.length
      ? '<div class="details__section"><h3>Components &amp; technologies</h3>' +
        '<ul class="tag-list">' + components.map(function (item) {
          return '<li>' + escapeHtml(item) + '</li>';
        }).join('') + '</ul></div>'
      : '';

    var deleteButton = isUser
      ? '<button type="button" class="btn btn--danger-ghost" data-action="delete" data-id="' +
        escapeAttr(project.id) + '">Delete this listing</button>'
      : '';

    return '' +
      '<div class="details">' +
        '<div class="details__gallery">' +
          '<div class="gallery__main">' +
            '<img id="galleryMain" src="' + escapeAttr(images[0]) + '" alt="' +
              escapeAttr(project.title) + ' — main image">' +
          '</div>' +
          (images.length > 1 ? '<div class="gallery__thumbs">' + thumbs + '</div>' : '') +
          '<p class="gallery__hint">' + images.length + ' image' + (images.length === 1 ? '' : 's') +
            ' · ' + (isUser ? 'Your listing' : 'Demo listing') + '</p>' +
        '</div>' +

        '<div class="details__info">' +
          '<div class="details__tags">' +
            '<span class="chip chip--static">' + escapeHtml(project.category) + '</span>' +
            '<span class="badge ' + (isUser ? 'badge--user' : 'badge--demo') + '">' +
              (isUser ? 'Your listing' : 'Demo') + '</span>' +
          '</div>' +
          '<h2 class="details__title">' + escapeHtml(project.title) + '</h2>' +
          '<p class="details__price">' + formatPrice(project.price) + '</p>' +
          '<p class="details__desc">' + escapeHtml(project.description) + '</p>' +
          componentBlock +
          '<div class="seller">' +
            '<span class="seller__avatar" aria-hidden="true">' +
              escapeHtml(String(project.seller || '?').charAt(0).toUpperCase()) + '</span>' +
            '<span class="seller__meta">' +
              '<span class="seller__label">Seller</span>' +
              '<span class="seller__name">' + escapeHtml(project.seller) + '</span>' +
            '</span>' +
            '<span class="seller__phone">' + escapeHtml(formatPhone(project.phone)) + '</span>' +
          '</div>' +
          '<div class="details__actions">' +
            '<a class="btn btn--gold" href="' + escapeAttr(telLink(project)) + '">' +
              ICON_PHONE + ' Call Seller</a>' +
            '<a class="btn btn--outline-dark" href="' + escapeAttr(whatsappLink(project)) + '"' +
              ' target="_blank" rel="noopener noreferrer">' + ICON_WHATSAPP + ' WhatsApp</a>' +
          '</div>' +
          '<p class="details__note">Contact the seller directly. Onyx &amp; Gilded does not process ' +
            'payments or handle delivery in this prototype.</p>' +
          deleteButton +
        '</div>' +
      '</div>';
  }

  window.ProjectData = {
    DEMO_PROJECTS: DEMO_PROJECTS,
    FALLBACK_IMAGE: FALLBACK_IMAGE,
    getAll: getAll,
    getUserProjects: getUserProjects,
    getById: getById,
    countByCategory: countByCategory,
    cardHTML: cardHTML,
    detailsHTML: detailsHTML,
    formatPrice: formatPrice,
    formatPhone: formatPhone,
    normalizePhone: normalizePhone,
    telLink: telLink,
    whatsappLink: whatsappLink,
    createId: createId,
    escapeHtml: escapeHtml
  };
})(window);