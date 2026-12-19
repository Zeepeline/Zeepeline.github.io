/* ==========================================================================
   Portfolio project data — Herlambang Kurniawan
   Plain global (window.PORTFOLIO_PROJECTS) so it works on file:// and
   GitHub Pages with no CORS / ES-module restrictions.
   Every screenshot path below is verified to exist under assets/screenshots/.
   ========================================================================== */
(function () {
  'use strict';

  var SHOT = 'assets/screenshots/';

  /* ---------- tiny SVG helpers (diagrams are self-contained, theme-proof) ---------- */
  var FONT = "font-family=\"'Inter','Segoe UI',system-ui,sans-serif\"";

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var UID = '';
  function svgOpen(w, h, title, desc, uid) {
    UID = uid;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" ' +
      'aria-label="' + esc(title) + '" preserveAspectRatio="xMidYMid meet" ' + FONT + '>' +
      '<title>' + esc(title) + '</title><desc>' + esc(desc) + '</desc>' +
      '<defs>' +
      '<marker id="ah-' + uid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0 0L10 5L0 10z" fill="#94a3b8"/></marker>' +
      '<linearGradient id="bg-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>' +
      '</defs>' +
      '<rect width="' + w + '" height="' + h + '" rx="16" fill="url(#bg-' + uid + ')"/>';
  }

  function text(x, y, str, size, fill, weight, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '" font-weight="' +
      (weight || 500) + '" text-anchor="' + (anchor || 'middle') + '">' + esc(str) + '</text>';
  }

  function box(x, y, w, h, color, title, lines) {
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" ' +
      'fill="' + color + '" fill-opacity="0.16" stroke="' + color + '" stroke-width="1.6"/>';
    var cx = x + w / 2;
    var total = 1 + (lines ? lines.length : 0);
    var lineH = 15;
    var startY = y + h / 2 - ((total - 1) * lineH) / 2 + 4;
    out += text(cx, startY, title, 12.5, '#f8fafc', 700);
    (lines || []).forEach(function (l, i) {
      out += text(cx, startY + (i + 1) * lineH, l, 10.5, '#cbd5e1', 500);
    });
    return out;
  }

  function arrow(x1, y1, x2, y2, both, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#94a3b8" ' +
      'stroke-width="1.8" marker-end="url(#ah-' + UID + ')"' + (both ? ' marker-start="url(#ah-' + UID + ')"' : '') +
      (dashed ? ' stroke-dasharray="5 4"' : '') + '/>';
  }

  function path(d, both) {
    return '<path d="' + d + '" fill="none" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#ah-' + UID + ')"' +
      (both ? ' marker-start="url(#ah-' + UID + ')"' : '') + '/>';
  }

  var C = {
    blue: '#38bdf8', violet: '#a78bfa', green: '#4ade80', amber: '#fbbf24',
    pink: '#f472b6', red: '#fb7185', teal: '#2dd4bf', orange: '#fb923c'
  };

  /* ---------- Dokfin: monorepo + self-hosted OTA patching ---------- */
  var dokfinSvg = (function () {
    var s = svgOpen(790, 430,
      'Dokfin multi-platform monorepo and self-hosted OTA binary patching architecture',
      'Thirty plus Clean Architecture BLoC modules feed a pure Dart bsdiff and bspatch delta, verified with RSA-2048 and SHA-256, loaded by a native Kotlin loader using aot-shared-library-name, targeting Android, iOS, macOS and Windows.', 'dk');
    s += text(395, 32, 'Dokfin — Multi-Platform Monorepo & Self-Hosted OTA Binary Patching', 15, '#f8fafc', 700);
    s += text(395, 52, 'Melos workspace  •  one Flutter codebase  •  no third-party code-push vendor', 11, '#94a3b8', 500);

    // Row 1
    var y = 78, h = 100, w = 168, xs = [20, 218, 416, 614];
    s += box(xs[0], y, w, h, C.blue, '30+ Modules', ['Clean Architecture', 'BLoC / Cubit', 'GoRouter • GetIt']);
    s += box(xs[1], y, w, h, C.violet, 'Delta Builder', ['Pure-Dart', 'bsdiff / bspatch', 'compressed patch']);
    s += box(xs[2], y, w, h, C.amber, 'Verification', ['RSA-2048 signature', 'SHA-256 integrity', 'reject on mismatch']);
    s += box(xs[3], y, w, h, C.green, 'Native Loader', ['Kotlin / platform shim', '--aot-shared-library-', 'name  → patched libapp.so']);
    for (var i = 0; i < 3; i++) s += arrow(xs[i] + w + 2, y + h / 2, xs[i + 1] - 2, y + h / 2);

    // Self-hosted server band
    s += '<rect x="218" y="198" width="366" height="40" rx="8" fill="#0b1220" stroke="#475569" stroke-dasharray="5 4"/>';
    s += text(401, 223, 'Self-hosted OTA server • manifest + signed patches', 11.5, '#cbd5e1', 600);
    s += arrow(302, 180, 302, 197, true, true);
    s += arrow(500, 180, 500, 197, true, true);

    // bus to platforms
    s += path('M698 180 L698 268 L395 268');
    s += '<line x1="395" y1="268" x2="395" y2="286" stroke="#94a3b8" stroke-width="1.8"/>';
    var px = [20, 218, 416, 614], py = 300, pw = 150, ph = 70;
    var plats = [['Android', 'Play • sideload', C.green], ['iOS', 'TestFlight', C.blue],
      ['macOS', 'TestFlight signing', C.violet], ['Windows', 'Desktop build', C.pink]];
    s += '<line x1="95" y1="286" x2="689" y2="286" stroke="#94a3b8" stroke-width="1.8"/>';
    plats.forEach(function (p, i) {
      var cx = px[i] + pw / 2 + (i === 3 ? 20 : i === 0 ? 0 : 0);
      var bx = px[i] + (i === 3 ? 20 : 0);
      s += '<line x1="' + (bx + pw / 2) + '" y1="286" x2="' + (bx + pw / 2) + '" y2="' + (py - 2) + '" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#ah-' + UID + ')"/>';
      s += box(bx, py, pw, ph, p[2], p[0], [p[1]]);
    });
    s += text(395, 408, 'Observability: PostHog analytics • Sentry crash reporting  |  230+ unit / BLoC / widget tests gate every release', 10.5, '#94a3b8', 500);
    return s + '</svg>';
  })();

  /* ---------- SoundWave: Flutter <-> embedded Python worker ---------- */
  var soundwaveSvg = (function () {
    var s = svgOpen(790, 400,
      'SoundWave architecture: Flutter UI and audio service with embedded Python 3.11 worker',
      'Flutter UI with BLoC and a just_audio Audio Service communicate with an embedded Python 3.11 background worker via SeriousPython, which drives yt-dlp, FFmpeg-Kit, local RAG and Gemini smart notifications.', 'sw');
    s += text(395, 32, 'SoundWave — Flutter UI + Embedded Python 3.11 Worker', 15, '#f8fafc', 700);
    s += text(395, 52, 'Offline-first audio • on-device AI pipeline • no backend required', 11, '#94a3b8', 500);

    // Left: Flutter
    s += '<rect x="20" y="76" width="230" height="290" rx="12" fill="#38bdf8" fill-opacity="0.07" stroke="#38bdf8" stroke-dasharray="6 4"/>';
    s += text(135, 98, 'FLUTTER APP', 11, '#38bdf8', 700);
    s += box(36, 112, 198, 70, C.blue, 'Flutter UI', ['BLoC • Clean Architecture', 'synced lyrics (lrclib)']);
    s += box(36, 202, 198, 70, C.violet, 'Audio Service', ['just_audio • background', 'deep-sleep fallback engine']);
    s += box(36, 292, 198, 56, C.teal, 'Hive', ['offline library & cache']);
    s += arrow(135, 184, 135, 200, true);
    s += arrow(135, 274, 135, 290, true);

    // Middle: bridge
    s += box(290, 168, 150, 90, C.amber, 'Local HTTP / IPC', ['dynamic port', 'recovery']);
    s += arrow(236, 237, 288, 224, true);
    s += arrow(236, 147, 288, 200, true);

    // Right: Python worker
    s += '<rect x="480" y="76" width="290" height="290" rx="12" fill="#a78bfa" fill-opacity="0.07" stroke="#a78bfa" stroke-dasharray="6 4"/>';
    s += text(625, 98, 'EMBEDDED PYTHON 3.11  (SeriousPython)', 11, '#a78bfa', 700);
    var rx = 496, rw = 258;
    s += box(rx, 112, rw, 44, C.green, 'yt-dlp', ['stream & metadata extraction']);
    s += box(rx, 168, rw, 44, C.orange, 'FFmpeg-Kit', ['transcode • trim • tag']);
    s += box(rx, 224, rw, 44, C.pink, 'Local RAG', ['on-device vector search']);
    s += box(rx, 280, rw, 44, C.red, 'Gemini AI', ['contextual smart notifications']);
    s += text(625, 349, 'background worker survives app suspension', 10, '#94a3b8', 500);
    s += arrow(442, 213, 478, 213, true);
    return s + '</svg>';
  })();

  /* ---------- Physics Simulation: Flame canvas + labs ---------- */
  var physicsSvg = (function () {
    var s = svgOpen(790, 400,
      'Interactive Physics Simulation architecture',
      'Seven plus interactive physics labs (Newton, Energy, Fluids, Waves, Electromagnetism, Optics) driven by BLoC and Freezed state, rendered on a Flame 2D simulation canvas.', 'ph');
    s += text(395, 32, 'Interactive Physics — Flame 2D Canvas + 7+ Labs', 15, '#f8fafc', 700);
    s += text(395, 52, 'Immutable Freezed state • BLoC events • real-time 2D rendering', 11, '#94a3b8', 500);

    var labs = [['Newton', C.blue], ['Energy', C.amber], ['Fluids', C.teal],
      ['Waves', C.violet], ['Electromagnetism', C.pink], ['Optics', C.green]];
    s += text(120, 84, 'PHYSICS LABS (7+ modules)', 11, '#94a3b8', 700);
    labs.forEach(function (l, i) {
      var col = i % 2, row = Math.floor(i / 2);
      s += box(20 + col * 108, 98 + row * 78, 100, 62, l[1], l[0], i === 4 ? [] : ['simulations']);
    });
    s += text(120, 346, '+ more labs … dozens of interactive sims', 10, '#94a3b8', 500);

    // BLoC
    s += box(268, 140, 170, 120, C.violet, 'BLoC + Freezed', ['events → states', 'GetIt dependency injection', 'Clean Architecture layers']);
    s += path('M232 180 L266 190');
    s += path('M232 255 L266 220');

    // Flame canvas
    s += '<rect x="480" y="84" width="290" height="272" rx="12" fill="#0b1220" stroke="#38bdf8" stroke-width="1.8"/>';
    s += text(625, 108, 'Flame 2D Simulation Canvas', 12.5, '#f8fafc', 700);
    // mini scene: wave + ball + incline
    s += '<path d="M500 220 Q530 170 560 220 T620 220 T680 220 T740 220" fill="none" stroke="#a78bfa" stroke-width="2.5"/>';
    s += '<circle cx="540" cy="150" r="11" fill="#fbbf24"/>';
    s += '<line x1="500" y1="320" x2="620" y2="262" stroke="#4ade80" stroke-width="3"/>';
    s += '<circle cx="580" cy="272" r="9" fill="#38bdf8"/>';
    s += '<line x1="660" y1="290" x2="740" y2="250" stroke="#f472b6" stroke-width="2" marker-end="url(#ah-' + UID + ')"/>';
    s += '<line x1="660" y1="250" x2="740" y2="290" stroke="#fb923c" stroke-width="2" marker-end="url(#ah-' + UID + ')"/>';
    s += text(625, 346, 'game loop @ 60 FPS • tap / drag interaction', 10, '#94a3b8', 500);
    s += arrow(440, 200, 478, 200);
    s += text(459, 190, 'state', 9.5, '#94a3b8', 500);
    return s + '</svg>';
  })();

  /* ---------- Difabike: inclusive ride-hailing architecture ---------- */
  var difabikeSvg = (function () {
    var s = svgOpen(790, 400,
      'Difabike inclusive mobility and ride-hailing architecture',
      'Customer and Driver mobile apps supporting accessible ride booking, live GPS tracking, dispatch matching and notifications for people with disabilities in Yogyakarta.', 'df');
    s += text(395, 32, 'Difabike — Inclusive Mobility & Ride-Hailing Platform', 15, '#f8fafc', 700);
    s += text(395, 52, 'Yogyakarta accessibility-first transport  •  Customer & Driver mobile ecosystem', 11, '#94a3b8', 500);
    s += box(28, 92, 210, 120, C.blue, 'Customer App', ['Accessible booking flow', 'Pickup & destination maps', 'Live ride status']);
    s += box(290, 92, 210, 120, C.green, 'Realtime Dispatch', ['Order matching & routing', 'Push notifications (FCM)', 'Trip & fare tracking']);
    s += box(552, 92, 210, 120, C.amber, 'Driver App', ['Accept & navigate orders', 'Live GPS broadcasting', 'Completed trip history']);
    s += arrow(240, 152, 288, 152, true);
    s += arrow(502, 152, 550, 152, true);
    s += box(150, 256, 490, 92, C.teal, 'Location, Maps & Mobility Services', ['Google Maps SDK • Geolocator & Geocoding • Accessible UI components', 'Built for reliable daily mobility for people with disabilities in Yogyakarta']);
    s += arrow(133, 214, 240, 254, true);
    s += arrow(657, 214, 550, 254, true);
    return s + '</svg>';
  })();

  /* ========================================================================
     PROJECTS (Production Shipped Apps First, Then Featured Open-Source)
     ======================================================================== */
  window.PORTFOLIO_PROJECTS = [
    {
      id: 'dokfin',
      title: 'Dokfin — SME Finance & Accounting (GMEDIA)',
      short: 'Dokfin',
      categories: ['flutter', 'production'],
      category: 'Production • Play Store',
      badge: 'Production • Play Store',
      description:
        'Flagship SME financial management & accounting Flutter monorepo shipped at GMEDIA across Android, iOS, macOS and Windows (30+ modules, Standard/Pro & Dokfin Lite), powered by Clean Architecture, BLoC, and a self-hosted OTA binary delta code-push engine.',
      repo: null,
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokfin_mobile_app',
      storeLabel: 'Google Play ↗',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'dokfin/screen_01.webp', caption: 'Dokfin — Financial Hub & Business Performance Dashboard', orientation: 'portrait', featured: true },
        { src: SHOT + 'dokfin/screen_02.webp', caption: 'Dokfin — Cash Flow, Invoicing & Accounting Modules', orientation: 'portrait', featured: true },
        { src: SHOT + 'dokfin/screen_03.webp', caption: 'Dokfin — Financial Reports & Analytics', orientation: 'portrait', featured: false },
        { src: SHOT + 'dokfin/screen_04.webp', caption: 'Dokfin — Business Health & Insights', orientation: 'portrait', featured: false }
      ],
      stack: ['Flutter', 'Dart', 'Melos', 'Clean Architecture', 'BLoC/Cubit', 'GoRouter', 'GetIt', 'OTA bsdiff/bspatch', 'PostHog', 'Sentry'],
      highlights: [
        '30+ SME Finance modules (Standard/Pro + Dokfin Lite) across mobile & desktop',
        'Self-hosted OTA code push: pure-Dart bsdiff/bspatch, RSA-2048/SHA-256 & Kotlin loader',
        '230+ automated unit, BLoC and widget tests + macOS TestFlight signing'
      ]
    },

    {
      id: 'dokpos',
      title: 'Dokfin POS (Dokpos) — Point of Sale Cashier (GMEDIA)',
      short: 'Dokfin POS',
      categories: ['flutter', 'production'],
      category: 'Production • Play Store',
      badge: 'Production • Play Store',
      description:
        'Online & offline Point of Sale (POS) cashier Flutter application integrated directly with the Dokfin ecosystem for retail shops, F&B outlets, and SMEs — featuring real-time catalog management, shift reconciliation, and Bluetooth ESC/POS thermal receipt printing.',
      repo: null,
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokpos_mobile_app',
      storeLabel: 'Google Play ↗',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'dokpos/screen_01.webp', caption: 'Dokfin POS — Product Catalog & Active Cashier Session', orientation: 'portrait', featured: true },
        { src: SHOT + 'dokpos/screen_02.webp', caption: 'Dokfin POS — Fast Checkout, Discounts & Payment Flow', orientation: 'portrait', featured: true },
        { src: SHOT + 'dokpos/screen_03.webp', caption: 'Dokfin POS — Transactions & Receipt Printing', orientation: 'portrait', featured: false },
        { src: SHOT + 'dokpos/screen_04.webp', caption: 'Dokfin POS — Sales Reports & Inventory Sync', orientation: 'portrait', featured: false }
      ],
      stack: ['Flutter', 'Dart', 'Shared Submodule', 'BLoC', 'SQLite', 'Bluetooth ESC/POS', 'Deep Linking', 'Smartlock'],
      highlights: [
        'Shares core/components/plugins submodule architecture with Dokfin',
        'Bluetooth ESC/POS thermal receipt printing & POS Smartlock deep linking',
        'Real-time sales & stock synchronization with Dokfin accounting'
      ]
    },

    {
      id: 'fiberstreamku',
      title: 'Fiberstreamku — ISP Customer App (GMEDIA)',
      short: 'Fiberstreamku',
      categories: ['flutter', 'production'],
      category: 'Production • Play & App Store',
      badge: 'Production • Play Store',
      description:
        'Official Fiberstream (GMEDIA) home-internet customer mobile application published on Google Play & App Store — allowing subscribers to monitor internet services, pay monthly bills, run WiFi diagnostics, chat with customer support, and browse promos.',
      repo: null,
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.fiberstream_customer_mobile',
      storeLabel: 'Google Play ↗',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'fiberstreamku/screen_01.webp', caption: 'Fiberstreamku — Home Dashboard, Billing & Support Chat', orientation: 'portrait', featured: true },
        { src: SHOT + 'fiberstreamku/screen_02.webp', caption: 'Fiberstreamku — Service Monitoring & WiFi Diagnostics', orientation: 'portrait', featured: true },
        { src: SHOT + 'fiberstreamku/screen_03.webp', caption: 'Fiberstreamku — Bill Payment & Subscription History', orientation: 'portrait', featured: false },
        { src: SHOT + 'fiberstreamku/screen_04.webp', caption: 'Fiberstreamku — Promos, Notifications & Help Center', orientation: 'portrait', featured: false }
      ],
      stack: ['Flutter', 'Dart', 'REST API', 'Firebase FCM', 'Push Notifications', 'Live Chat', 'Payment Integration'],
      highlights: [
        'Published on Google Play Store & Apple App Store for GMEDIA Fiberstream subscribers',
        'Service ID dashboard, online bill payment, WiFi diagnostic tools, and CS live chat',
        'Modular shared Flutter architecture built for reliable production updates'
      ]
    },

    {
      id: 'difabike',
      title: 'Difabike — Inclusive Mobility & Ride-Hailing App',
      short: 'Difabike',
      categories: ['flutter', 'production'],
      category: 'Production • Social Impact',
      badge: 'Production • Mobility',
      description:
        'Specialized ride-hailing (ojek) and mobility application in Yogyakarta built to empower people with disabilities with safe, accessible transportation — connecting passengers and registered Difabike drivers with real-time maps and order management.',
      repo: null,
      note: 'Shipped mobility application (Yogyakarta).',
      orientation: 'landscape',
      screenshots: [],
      archSvg: difabikeSvg,
      stack: ['Flutter', 'Dart', 'Google Maps', 'Geolocator', 'REST API', 'Firebase FCM'],
      highlights: [
        'Accessibility-oriented ride booking experience tailored for passengers with disabilities',
        'Real-time location tracking, pickup/drop-off mapping, and live driver order dispatch',
        'Production mobile engineering focused on reliability and ease of use'
      ]
    },

    {
      id: 'pop-activity-ios',
      title: 'Pop Activity Tracker',
      short: 'Pop Activity',
      categories: ['ios'],
      category: 'Native iOS',
      badge: 'Native iOS • SwiftUI',
      description:
        'A Neo-Brutalist productivity suite for iPhone that fuses tasks, daily timeline, habit streaks and a Pomodoro focus hub — built 100% native with SwiftUI and synced across devices through iCloud.',
      repo: 'https://github.com/Zeepeline/learning-ios',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'pop-activity-ios/01_tasks.png', caption: 'Tasks & Activity List — Neo-Brutalist Pop UI', orientation: 'portrait', featured: true },
        { src: SHOT + 'pop-activity-ios/02_today.png', caption: 'Today Timeline — Chronological Daily Schedule', orientation: 'portrait', featured: false },
        { src: SHOT + 'pop-activity-ios/03_habits.png', caption: 'Habit Tracker — Streaks & 7-Day Heatmap', orientation: 'portrait', featured: true },
        { src: SHOT + 'pop-activity-ios/04_focus.png', caption: 'Focus Hub — Pomodoro Timer & App Shielding', orientation: 'portrait', featured: true },
        { src: SHOT + 'pop-activity-ios/05_profile.png', caption: 'Profile & Gamification — Face ID & Preferences', orientation: 'portrait', featured: false }
      ],
      stack: ['Swift', 'SwiftUI', 'SwiftData', 'CloudKit', 'WidgetKit', 'Live Activities', 'FamilyControls', 'MCP AI'],
      highlights: [
        'Multi-device SwiftData + iCloud (CloudKit) sync',
        'WidgetKit Home Screen widgets & Dynamic Island Live Activities',
        'Screen Time App Shielding with FamilyControls during focus sessions',
        'Streaming MCP AI Assistant with CoreText markdown rendering'
      ]
    },

    {
      id: 'dokfin-ota',
      title: 'In-House Flutter OTA Binary Code Push',
      short: 'Flutter OTA',
      categories: ['flutter', 'production'],
      category: 'Release Engineering',
      badge: 'Production • OTA Engine',
      description:
        'Self-hosted over-the-air update pipeline engineered at GMEDIA to ship Flutter Android hotfixes without waiting on store review delays — using pure-Dart binary delta patching (bsdiff/bspatch) and cryptographic signature verification.',
      repo: null,
      note: 'Internal release-engineering architecture at GMEDIA.',
      orientation: 'landscape',
      screenshots: [],
      archSvg: dokfinSvg,
      stack: ['Dart', 'bsdiff/bspatch', 'Dart Frog', 'RSA-2048', 'SHA-256', 'Kotlin', 'AOT libapp.so'],
      highlights: [
        'Pure-Dart binary delta generation and patching (packages/binary_patch)',
        'RSA-2048 / SHA-256 signature verification before loading patched libapp.so',
        'Native Kotlin MainActivity loader via --aot-shared-library-name'
      ]
    },

    {
      id: 'pokedex-flutter',
      title: 'Pokedex App',
      short: 'Pokedex',
      categories: ['flutter'],
      category: 'Flutter • Mobile',
      badge: 'Flutter • Mobile',
      description:
        'A fast, polished Pokédex powered by a public REST API — browse, search and filter hundreds of Pokémon, inspect their stats and evolutions, and keep favorites available offline.',
      repo: 'https://github.com/Zeepeline/Pokedex_app',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'pokedex-flutter/home_page.jpeg', caption: 'Home Screen — Lazy-Loaded Grid & Search', orientation: 'portrait' },
        { src: SHOT + 'pokedex-flutter/detail_page.jpeg', caption: 'Pokémon Detail — Stats, Types & Evolution View', orientation: 'portrait' },
        { src: SHOT + 'pokedex-flutter/favorite_page.jpeg', caption: 'Favorites — Offline Persistence via Hive', orientation: 'portrait' }
      ],
      stack: ['Flutter', 'Dart', 'Provider', 'Hive', 'REST API', 'Shimmer'],
      highlights: [
        'Smooth pagination with lazy loading & prefetching',
        'Instant search by name or number',
        'Type filtering',
        'Offline favorites persisted with Hive'
      ]
    },

    {
      id: 'soundwave',
      title: 'SoundWave — AI Audio & Productivity',
      short: 'SoundWave',
      categories: ['flutter'],
      category: 'Flutter • Embedded AI',
      badge: 'Flutter • Embedded AI',
      description:
        'An offline-first audio & productivity super-app whose Flutter UI talks to an embedded Python 3.11 worker running yt-dlp, FFmpeg and a local RAG pipeline, with Gemini-powered contextual notifications.',
      repo: 'https://github.com/Zeepeline/super_app',
      orientation: 'landscape',
      screenshots: [],
      archSvg: soundwaveSvg,
      stack: ['Flutter', 'BLoC', 'Clean Architecture', 'just_audio', 'ffmpeg-kit', 'Python 3.11', 'Local RAG', 'Gemini AI', 'Hive'],
      highlights: [
        'Offline-first audio playback with a deep-sleep fallback engine',
        'Synced lyrics via lrclib',
        'Embedded Python 3.11 worker (SeriousPython) with dynamic port recovery',
        'Gemini contextual smart notifications'
      ]
    },

    {
      id: 'physics-sim',
      title: 'Interactive Physics Simulation',
      short: 'Physics Sim',
      categories: ['flutter'],
      category: 'Flutter • Flame 2D',
      badge: 'Flutter • Flame 2D',
      description:
        'An educational physics sandbox: seven-plus labs covering Newtonian mechanics, energy, fluids, waves, electromagnetism and optics, each with real-time interactive 2D simulations rendered by the Flame engine.',
      repo: 'https://github.com/Zeepeline/physics_simulation',
      orientation: 'landscape',
      screenshots: [],
      archSvg: physicsSvg,
      stack: ['Flutter', 'Dart', 'Flame Engine', 'BLoC', 'Freezed', 'GetIt', 'Clean Architecture'],
      highlights: [
        '7+ major physics modules with dozens of simulations',
        'Real-time interactive 2D rendering via Flame Engine',
        'Immutable Freezed state driven by BLoC'
      ]
    },

    {
      id: 'absensi-flutter',
      title: 'Absensi App — GPS Geofencing',
      short: 'Absensi',
      categories: ['flutter'],
      category: 'Flutter • Maps & GPS',
      badge: 'Flutter • Maps & GPS',
      description:
        'An employee attendance app with live Google Maps check-in / check-out: the device location is resolved with Geolocator & Geocoding and validated against a geofence before attendance is recorded.',
      repo: 'https://github.com/Zeepeline/absensi_app',
      orientation: 'portrait',
      screenshots: [
        { src: SHOT + 'absensi-flutter/splash.png', caption: 'Absensi — Splash Screen (live Google Maps geofenced check-in / out inside the app)', orientation: 'portrait' }
      ],
      stack: ['Flutter', 'Google Maps', 'Geolocator', 'Geocoding', 'GetX', 'Hive'],
      highlights: [
        'Live Google Maps check-in / check-out with geofencing',
        'Reverse geocoding of the current address',
        'GetX state management with Hive local storage'
      ]
    },

    {
      id: 'legenda-lumina',
      title: 'Legenda Lumina — Action RPG',
      short: 'Legenda Lumina',
      categories: ['other'],
      category: 'Game • Godot',
      badge: 'Godot 4.7 • Android & PC',
      description:
        'A 2D action RPG built in Godot 4.7 with custom GDShaders, animated NPCs and a headless test suite, exported for Android and desktop.',
      repo: 'https://github.com/Zeepeline/legend-lumina',
      orientation: 'landscape',
      screenshots: [
        { src: SHOT + 'legenda-lumina/npc_motion.gif', caption: 'NPC Motion — Animated Character Preview', orientation: 'landscape' },
        { src: SHOT + 'legenda-lumina/preview_a.png', caption: 'Gameplay Preview — Legenda Lumina World', orientation: 'landscape' }
      ],
      stack: ['Godot 4.7', 'GDScript', 'GDShader', 'Android', 'Headless Tests'],
      highlights: [
        'Custom GDShader visual effects',
        'Android & PC exports',
        'Headless automated tests'
      ]
    },

    {
      id: 'exploding-kittens',
      title: 'Exploding Kittens Web Game',
      short: 'Exploding Kittens',
      categories: ['other'],
      category: 'Web • SvelteKit',
      badge: 'SvelteKit • TypeScript',
      description:
        'A browser-based take on the Exploding Kittens card game built with SvelteKit and TypeScript.',
      repo: 'https://github.com/Zeepeline/exploding-kitten-game',
      orientation: 'landscape',
      screenshots: [
        { src: SHOT + 'exploding-kittens/gameplay.png', caption: 'Exploding Kittens — Gameplay Table', orientation: 'landscape' },
        { src: SHOT + 'exploding-kittens/home_bg.png', caption: 'Exploding Kittens — Home Screen', orientation: 'landscape' }
      ],
      stack: ['SvelteKit', 'TypeScript', 'Svelte'],
      highlights: [
        'Card game logic written in TypeScript',
        'Playable in the browser — no install'
      ]
    },

    {
      id: 'moov-web',
      title: 'Moov — Movie & TV Series App',
      short: 'Moov',
      categories: ['other'],
      category: 'Web • Svelte',
      badge: 'Svelte • TypeScript',
      description:
        'A cinematic Netflix-inspired movie & TV discovery web app built with Svelte, Vite, Tailwind CSS, TMDB API, and integrated HLS.js / Plyr video playback.',
      repo: 'https://github.com/Zeepeline/movie_app',
      orientation: 'landscape',
      screenshots: [],
      archSvg:
        '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Moov streaming web architecture">' +
        '<rect x="12" y="12" width="616" height="316" rx="14" fill="#0F172A" stroke="#1E293B" stroke-width="1.5"/>' +
        '<text x="32" y="42" fill="#94A3B8" font-family="ui-monospace,monospace" font-size="11" letter-spacing="1.2">MOOV · STREAMING &amp; DISCOVERY ARCHITECTURE</text>' +
        '<rect x="32" y="64" width="170" height="190" rx="10" fill="#1E293B" stroke="#38BDF8" stroke-width="1.2"/>' +
        '<text x="117" y="94" text-anchor="middle" fill="#38BDF8" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Svelte + Vite UI</text>' +
        '<text x="117" y="122" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Cinematic Hero &amp; Rows</text>' +
        '<text x="117" y="144" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Live Search &amp; Filters</text>' +
        '<text x="117" y="166" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Episodes Grid</text>' +
        '<text x="117" y="188" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Local Watchlist &amp; History</text>' +
        '<text x="117" y="218" text-anchor="middle" fill="#64748B" font-family="ui-monospace,monospace" font-size="10">Tailwind CSS · PWA</text>' +
        '<rect x="236" y="64" width="170" height="190" rx="10" fill="#1E293B" stroke="#10B981" stroke-width="1.2"/>' +
        '<text x="321" y="94" text-anchor="middle" fill="#34D399" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Media &amp; Proxy Layer</text>' +
        '<text x="321" y="128" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">TMDB Discovery API</text>' +
        '<text x="321" y="152" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Cloudflare Worker Proxy</text>' +
        '<text x="321" y="176" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Stream Resolution</text>' +
        '<text x="321" y="218" text-anchor="middle" fill="#64748B" font-family="ui-monospace,monospace" font-size="10">TypeScript · Express</text>' +
        '<rect x="440" y="64" width="168" height="190" rx="10" fill="#1E293B" stroke="#F59E0B" stroke-width="1.2"/>' +
        '<text x="524" y="94" text-anchor="middle" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Integrated Player</text>' +
        '<text x="524" y="132" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">HLS.js Adaptive Stream</text>' +
        '<text x="524" y="156" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Plyr Custom Controls</text>' +
        '<text x="524" y="180" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="11">Firebase Auth &amp; Sync</text>' +
        '<text x="524" y="218" text-anchor="middle" fill="#64748B" font-family="ui-monospace,monospace" font-size="10">GitHub Actions Deploy</text>' +
        '<path d="M204 159 L232 159 M408 159 L436 159" stroke="#64748B" stroke-width="2" stroke-linecap="round"/>' +
        '<text x="320" y="294" text-anchor="middle" fill="#94A3B8" font-family="ui-monospace,monospace" font-size="11">Svelte 5 · TypeScript · TMDB · HLS.js · Cloudflare Workers</text>' +
        '</svg>',
      stack: ['Svelte', 'TypeScript', 'Tailwind CSS', 'TMDB API', 'HLS.js', 'Cloudflare Workers'],
      highlights: [
        'Cinematic glassmorphism UI with live search, rating filters, and local watchlist',
        'Integrated HLS.js / Plyr video player modal with Cloudflare Worker proxy'
      ]
    }
  ];
})();

