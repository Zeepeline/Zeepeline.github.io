/* ==========================================================================
   Herlambang Kurniawan — Verified Portfolio Projects Dataset
   Every screenshot path points to a real file under assets/screenshots/.
   ========================================================================== */
(function () {
  'use strict';

  var S = './assets/screenshots/';

  window.PORTFOLIO_PROJECTS = [
    {
      id: 'dokfin',
      title: 'Dokfin',
      badge: 'Shipped · Play Store',
      shipped: true,
      categories: ['production', 'flutter'],
      description:
        'SME accounting & financial management Flutter monorepo built at GMEDIA for Android, iOS, macOS, and Windows. Spans 30+ feature modules across Standard/Pro and Dokfin Lite modes, backed by Clean Architecture, BLoC, and 230+ automated tests.',
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokfin_mobile_app',
      storeLabel: 'Google Play',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'dokfin/screen_01.webp', caption: 'Financial overview & business performance' },
        { src: S + 'dokfin/screen_02.webp', caption: 'Multi-account bank & AI summary' },
        { src: S + 'dokfin/screen_03.webp', caption: 'Business asset tracking & valuation' },
        { src: S + 'dokfin/screen_04.webp', caption: 'Accountant consultation & history' }
      ],
      stack: ['Flutter', 'Dart', 'Melos', 'Clean Architecture', 'BLoC', 'GoRouter', 'GetIt', 'PostHog', 'Sentry']
    },

    {
      id: 'dokpos',
      title: 'Dokfin POS (Dokpos)',
      badge: 'Shipped · Play Store',
      shipped: true,
      categories: ['production', 'flutter'],
      description:
        'Online and offline Point of Sale cashier application synced directly with Dokfin accounting. Supports real-time product catalogs, discounts, cashier shift reconciliation, POS Smartlock deep linking, and Bluetooth ESC/POS thermal receipt printing.',
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokpos_mobile_app',
      storeLabel: 'Google Play',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'dokpos/screen_01.webp', caption: 'Product catalog & active cashier session' },
        { src: S + 'dokpos/screen_02.webp', caption: 'Sales dashboard & payment breakdown' },
        { src: S + 'dokpos/screen_03.webp', caption: 'Automated daily shift closing report' },
        { src: S + 'dokpos/screen_04.webp', caption: 'Quick order item entry & notes' }
      ],
      stack: ['Flutter', 'Shared Submodule', 'BLoC', 'SQLite', 'Bluetooth ESC/POS', 'Deep Linking']
    },

    {
      id: 'fiberstreamku',
      title: 'Fiberstreamku',
      badge: 'Shipped · Play & App Store',
      shipped: true,
      categories: ['production', 'flutter'],
      description:
        'Customer mobile application for Fiberstream home internet (GMEDIA). Subscribers monitor active Service IDs, pay monthly bills, run WiFi diagnostics, receive service notifications, and chat directly with customer support.',
      storeUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.fiberstream_customer_mobile',
      storeLabel: 'Google Play',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'fiberstreamku/screen_01.webp', caption: 'Customer dashboard & live support chat' },
        { src: S + 'fiberstreamku/screen_02.webp', caption: 'Active service overview & WiFi tools' },
        { src: S + 'fiberstreamku/screen_03.webp', caption: 'Remote modem & connection monitoring' },
        { src: S + 'fiberstreamku/screen_04.webp', caption: 'Monthly invoice & bill payment flow' }
      ],
      stack: ['Flutter', 'Dart', 'REST API', 'Firebase FCM', 'Live Chat', 'Payment Integration']
    },

    {
      id: 'pop-activity-ios',
      title: 'Pop Activity Tracker',
      badge: 'Native iOS · SwiftUI',
      shipped: false,
      categories: ['ios'],
      description:
        'Native iOS productivity, habit tracking, and Pomodoro focus app written in SwiftUI and SwiftData. Includes Home Screen widgets (WidgetKit), Dynamic Island Live Activities, Screen Time app shielding via FamilyControls, iCloud sync, and a streaming MCP AI assistant.',
      repo: 'https://github.com/Zeepeline/learning-ios',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'pop-activity-ios/01_tasks.png', caption: 'Tasks & activity list' },
        { src: S + 'pop-activity-ios/02_today.png', caption: 'Today chronological timeline' },
        { src: S + 'pop-activity-ios/03_habits.png', caption: 'Habit streaks & 7-day heatmap' },
        { src: S + 'pop-activity-ios/04_focus.png', caption: 'Pomodoro focus timer & app shielding' },
        { src: S + 'pop-activity-ios/05_profile.png', caption: 'Profile, Face ID & iCloud sync' }
      ],
      stack: ['Swift', 'SwiftUI', 'SwiftData', 'CloudKit', 'WidgetKit', 'Live Activities', 'FamilyControls']
    },

    {
      id: 'dokfin-ota',
      title: 'In-House Flutter OTA Binary Code Push',
      badge: 'Production · Release Engineering',
      shipped: true,
      categories: ['production', 'flutter'],
      description:
        'Self-hosted Android over-the-air update system engineered at GMEDIA to ship Flutter hotfixes outside store review delays. Generates compressed binary deltas of libapp.so in pure Dart and verifies cryptographic signatures before loading.',
      note: 'Internal GMEDIA infrastructure',
      archFlow: [
        'Flutter AOT libapp.so',
        'Pure-Dart bsdiff delta',
        'Dart Frog OTA server',
        'RSA-2048 / SHA-256 check',
        'Kotlin MainActivity loader'
      ],
      archCaption: 'Loaded at launch via --aot-shared-library-name with automatic rollback on signature or engine mismatch.',
      stack: ['Dart', 'bsdiff / bspatch', 'Dart Frog', 'RSA-2048', 'SHA-256', 'Kotlin']
    },

    {
      id: 'difabike',
      title: 'Difabike',
      badge: 'Shipped · Inclusive Mobility',
      shipped: true,
      categories: ['production', 'flutter'],
      description:
        'Specialized motorcycle-taxi and mobility application in Yogyakarta built to support people with disabilities. Connects passengers and Difabike drivers with accessible booking flows, live pickup/drop-off mapping, and real-time order status.',
      note: 'Shipped mobility app (Yogyakarta)',
      archFlow: [
        'Customer Booking UI',
        'Google Maps & Geolocator',
        'Realtime Order Dispatch',
        'Driver Partner App',
        'FCM Trip Notifications'
      ],
      archCaption: 'Designed around clear touch targets, live location updates, and reliable daily dispatch.',
      stack: ['Flutter', 'Dart', 'Google Maps', 'Geolocator', 'REST API', 'Firebase FCM']
    },

    {
      id: 'pokedex-flutter',
      title: 'Pokedex App',
      badge: 'Flutter · Open Source',
      shipped: false,
      categories: ['flutter'],
      description:
        'Flutter Pokédex with lazy-loading pagination, prefetching, instant search by name or number, type filtering, shimmer skeletons, and offline favorite storage with Hive.',
      repo: 'https://github.com/Zeepeline/Pokedex_app',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'pokedex-flutter/home_page.jpeg', caption: 'Lazy-loaded list & type filter' },
        { src: S + 'pokedex-flutter/detail_page.jpeg', caption: 'Pokémon detail & stats' },
        { src: S + 'pokedex-flutter/favorite_page.jpeg', caption: 'Offline favorites via Hive' }
      ],
      stack: ['Flutter', 'Dart', 'Provider', 'Hive', 'REST API']
    },

    {
      id: 'soundwave',
      title: 'SoundWave',
      badge: 'Flutter · Embedded Python',
      shipped: false,
      categories: ['flutter'],
      description:
        'Offline-first music player and personal productivity app pairing Flutter audio_service/just_audio with an embedded Python 3.11 mobile worker (SeriousPython) handling yt-dlp audio extraction, FFmpeg metadata remuxing, local RAG indexing, and Gemini contextual reminders.',
      repo: 'https://github.com/Zeepeline/super_app',
      archFlow: [
        'Flutter UI + just_audio',
        'Local IPC (dynamic port)',
        'Embedded Python 3.11',
        'yt-dlp + ffmpeg-kit + Local RAG',
        'Hive Offline Library'
      ],
      archCaption: 'Includes deep-sleep playback fallback recovery and real-time synced lyrics via lrclib.',
      stack: ['Flutter', 'BLoC', 'just_audio', 'ffmpeg-kit', 'Python 3.11', 'Local RAG', 'Gemini AI', 'Hive']
    },

    {
      id: 'physics-sim',
      title: 'Interactive Physics Simulation',
      badge: 'Flutter · Flame 2D',
      shipped: false,
      categories: ['flutter'],
      description:
        'Cross-platform interactive physics learning app combining real-time Flame 2D rendering with Clean Architecture, BLoC, and Freezed across 7+ physics modules (Newtonian mechanics, energy, circular motion, fluids, waves, electromagnetism, and optics).',
      repo: 'https://github.com/Zeepeline/physics_simulation',
      archFlow: [
        '7+ Physics Lab Modules',
        'BLoC + Freezed State',
        'Flame 2D Game Loop (60fps)',
        'Interactive Parameter Controls'
      ],
      archCaption: 'Clean separation between domain physics parameters and Flame simulation components.',
      stack: ['Flutter', 'Flame Engine', 'BLoC', 'Freezed', 'GetIt', 'Clean Architecture']
    },

    {
      id: 'absensi-flutter',
      title: 'Absensi App',
      badge: 'Flutter · GPS Geofencing',
      shipped: false,
      categories: ['flutter'],
      description:
        'Mobile check-in and check-out attendance application with live Google Maps pinpointing, reverse geocoding, automatic location state refresh, and local Hive persistence.',
      repo: 'https://github.com/Zeepeline/absensi_app',
      orientation: 'portrait',
      screenshots: [
        { src: S + 'absensi-flutter/splash.png', caption: 'App onboarding & splash screen' }
      ],
      stack: ['Flutter', 'Google Maps', 'Geolocator', 'Geocoding', 'GetX', 'Hive']
    },

    {
      id: 'legenda-lumina',
      title: 'Legenda Lumina',
      badge: 'Godot 4.7 · Android & PC',
      shipped: false,
      categories: ['other'],
      description:
        'Top-down Souls-lite action RPG targeting Android and PC/macOS, built with Godot 4.7, GDScript, custom GDShaders, touch & gamepad controls, and a headless CLI automated test suite.',
      repo: 'https://github.com/Zeepeline/legend-lumina',
      orientation: 'landscape',
      screenshots: [
        { src: S + 'legenda-lumina/preview_a.png', caption: 'Desa Lumina — top-down gameplay & HUD' },
        { src: S + 'legenda-lumina/npc_motion.gif', caption: '8-direction pixel character motion sprite' }
      ],
      stack: ['Godot 4.7', 'GDScript', 'GDShader', 'Android', 'Automated Tests']
    },

    {
      id: 'exploding-kittens',
      title: 'Exploding Kittens Web',
      badge: 'SvelteKit · TypeScript',
      shipped: false,
      categories: ['other'],
      description:
        'Browser-playable card game implementation built with SvelteKit, TypeScript, and Cloudflare Workers — featuring full turn/card effect rules, bot emotes, deadlock detection, and Vitest/Playwright tests.',
      repo: 'https://github.com/Zeepeline/exploding-kitten-game',
      orientation: 'landscape',
      screenshots: [
        { src: S + 'exploding-kittens/gameplay.png', caption: 'Active gameplay table & hand cards' },
        { src: S + 'exploding-kittens/home_bg.png', caption: 'Custom illustrated lobby background' }
      ],
      stack: ['SvelteKit', 'TypeScript', 'Tailwind CSS', 'Vitest', 'Playwright']
    }
  ];
})();
