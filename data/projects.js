/* ==========================================================================
   Herlambang Kurniawan — Portfolio Data Manifest ("The Mobile Fieldbook")
   Every image path, dimension, URL, and technical claim is verified against
   local assets and real repositories.
   ========================================================================== */
(function () {
  'use strict';

  window.PORTFOLIO_DATA = {
    email: 'herlambangkurniawan321@gmail.com',

    production: {
      dokfin: {
        id: 'dokfin',
        title: 'Dokfin',
        subtitle:
          'Bookkeeping, invoicing, and financial reports for Indonesian small businesses — two product editions from one Flutter codebase.',
        metrics: [
          { val: '30+', label: 'Monorepo Modules' },
          { val: '230+', label: 'Codebase Tests' },
          { val: '4', label: 'Target Platforms' }
        ],
        beats: [
          'Melos monorepo shipping Standard/Pro and Dokfin Lite editions across Android, iOS, macOS, and Windows from one shared Flutter codebase.',
          'Module-by-module migration from legacy GetX to Clean Architecture with BLoC, GoRouter, and GetIt across 33 feature injectors.',
          'Core invoicing, P&L, balance sheet, and AI consultation workflows instrumented with PostHog, Sentry, and Amplitude alongside macOS TestFlight signing.'
        ],
        playUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokfin_mobile_app',
        packageId: 'com.gmedia.dokfin_mobile_app',
        video: {
          src: 'assets/videos/dokfin_reel.mp4',
          poster: 'assets/screenshots/dokfin/screen_01.webp',
          label: '4-screen interface tour'
        },
        screenshots: [
          {
            src: 'assets/screenshots/dokfin/screen_01.webp',
            caption: 'Financial overview & business performance summary',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokfin/screen_02.webp',
            caption: 'Multi-account bank balances & AI consultation summary',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokfin/screen_03.webp',
            caption: 'Business asset tracking & valuation ledger',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokfin/screen_04.webp',
            caption: 'Accountant consultation & transaction history',
            kind: 'store-card',
            width: 720,
            height: 1280
          }
        ]
      },

      dokpos: {
        id: 'dokpos',
        title: 'Dokfin POS',
        subtitle: 'Counter cashier app synced directly into Dokfin books.',
        beats: [
          'Offline-first SQLite transaction queue with background sync when counter connectivity returns.',
          'Bluetooth ESC/POS thermal receipt printing covering order entry, kitchen notes, and end-of-shift closing reports.',
          'Shared domain submodule with Dokfin so point-of-sale receipts and accounting ledger entries stay identical.'
        ],
        playUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.dokpos_mobile_app',
        packageId: 'com.gmedia.dokpos_mobile_app',
        video: {
          src: 'assets/videos/dokpos_reel.mp4',
          poster: 'assets/screenshots/dokpos/screen_01.webp',
          label: '4-screen cashier tour'
        },
        screenshots: [
          {
            src: 'assets/screenshots/dokpos/screen_01.webp',
            caption: 'Product catalog & active cashier register',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokpos/screen_02.webp',
            caption: 'Daily sales dashboard & payment breakdown',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokpos/screen_03.webp',
            caption: 'Automated end-of-shift closing report',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/dokpos/screen_04.webp',
            caption: 'Quick order entry, notes & Bluetooth receipt print',
            kind: 'store-card',
            width: 720,
            height: 1280
          }
        ]
      },

      fiberstreamku: {
        id: 'fiberstreamku',
        title: 'Fiberstreamku',
        subtitle: 'Customer self-service app for Fiberstream home internet subscribers.',
        beats: [
          'Live Service ID monitoring, Wi-Fi diagnostics, and remote modem health checks.',
          'Monthly invoices, in-app bill payment flow, and Firebase Cloud Messaging outage and billing alerts.',
          'Direct in-app customer support chat tied to the active subscriber account.'
        ],
        playUrl: 'https://play.google.com/store/apps/details?id=com.gmedia.fiberstream_customer_mobile',
        packageId: 'com.gmedia.fiberstream_customer_mobile',
        video: {
          src: 'assets/videos/fiberstreamku_reel.mp4',
          poster: 'assets/screenshots/fiberstreamku/screen_01.webp',
          label: '4-screen subscriber tour'
        },
        screenshots: [
          {
            src: 'assets/screenshots/fiberstreamku/screen_01.webp',
            caption: 'Subscriber dashboard & in-app support chat',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/fiberstreamku/screen_02.webp',
            caption: 'Active Service ID status & Wi-Fi diagnostics',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/fiberstreamku/screen_03.webp',
            caption: 'Remote modem & connection health monitoring',
            kind: 'store-card',
            width: 720,
            height: 1280
          },
          {
            src: 'assets/screenshots/fiberstreamku/screen_04.webp',
            caption: 'Monthly invoice & in-app bill payment flow',
            kind: 'store-card',
            width: 720,
            height: 1280
          }
        ]
      },

      difabike: {
        id: 'difabike',
        title: 'Difabike',
        subtitle:
          'Accessible motorbike ride-hailing built for passengers with disabilities in Yogyakarta.',
        beats: [
          'Streamlined booking flow designed for large touch targets and low friction.',
          'Live pickup, driver arrival, and route tracking on Google Maps.',
          'Real-time trip status notifications via Firebase Cloud Messaging.'
        ],
        note: 'GMEDIA · Conceptual flow diagram (store listing archived)'
      }
    },

    engineering: {
      ota: {
        id: 'ota',
        title: 'In-House Flutter OTA Binary Code Push',
        context: 'GMEDIA · Internal Android Release Infrastructure',
        summary:
          'An internal self-hosted Android binary delta update pipeline built for Flutter AOT builds when off-the-shelf code push services were not an option.',
        stages: [
          {
            id: 'libapp',
            num: '01',
            short: 'libapp.so',
            title: 'Flutter AOT Snapshot Build',
            layer: 'Build Pipeline',
            desc:
              'CI compiles the Android Flutter AOT snapshot (libapp.so) against a pinned Flutter engine revision and records the baseline binary hash for the installed release.',
            specs: ['arm64-v8a AOT', 'Engine revision pin', 'Baseline SHA-256'],
            protocol: 'Artifact: release/libapp.so + build-manifest.json'
          },
          {
            id: 'bsdiff',
            num: '02',
            short: 'bsdiff delta',
            title: 'Pure-Dart Binary Delta & Signing',
            layer: 'Release CLI',
            desc:
              'A pure-Dart release tool generates a compressed bsdiff binary delta between the baseline libapp.so and the new build, then signs the target digest with an offline RSA-2048 private key.',
            specs: ['Pure-Dart bsdiff', 'SHA-256 digest', 'RSA-2048 signature'],
            protocol: 'Delta: patch.bsdiff + .sig + target checksum'
          },
          {
            id: 'server',
            num: '03',
            short: 'Dart Frog server',
            title: 'Self-Hosted Manifest & Patch Server',
            layer: 'Dart Frog Backend',
            desc:
              'A Dart Frog HTTP service publishes versioned patch manifests gated by app version, ABI, and engine hash so clients only fetch deltas compatible with their installed binary.',
            specs: ['Dart Frog REST', 'Engine-hash gating', 'Staged rollout channels'],
            protocol: 'HTTPS GET /v1/manifests?app=&engine=&abi='
          },
          {
            id: 'verify',
            num: '04',
            short: 'RSA-2048 verify',
            title: 'On-Device Patch & Integrity Check',
            layer: 'Client Updater',
            desc:
              'The app downloads the delta in the background, reconstructs the candidate libapp.so via bspatch into app-private storage, and verifies both the RSA-2048 signature and SHA-256 checksum before staging.',
            specs: ['bspatch apply', 'RSA-2048 public key', 'Atomic staging'],
            protocol: 'Verify: RSA(pub, sha256(candidate)) == manifest.sig'
          },
          {
            id: 'loader',
            num: '05',
            short: 'Kotlin AOT loader',
            title: 'Native Kotlin Snapshot Loader & Rollback',
            layer: 'Android Runtime',
            desc:
              'On cold start, Kotlin MainActivity checks the verified snapshot pointer and supplies --aot-shared-library-name to the Flutter engine. Any startup fault or engine mismatch automatically rolls back to the bundled APK snapshot.',
            specs: ['Kotlin MainActivity', '--aot-shared-library-name', 'Automatic rollback'],
            protocol: 'Boot: getFlutterShellArgs() -> verified snapshot or APK fallback'
          }
        ]
      },

      soundwave: {
        id: 'soundwave',
        title: 'SoundWave — Embedded Python in Flutter',
        context: 'Open Source · Cross-Runtime Architecture',
        repo: 'https://github.com/Zeepeline/super_app',
        summary:
          'An offline-first Flutter audio & productivity app hosting a full Python 3.11 interpreter directly on-device.',
        stages: [
          {
            id: 'flutter-audio',
            num: '01',
            short: 'Flutter Audio',
            title: 'Flutter UI & Background Audio Service',
            layer: 'Flutter / BLoC',
            desc:
              'Flutter manages playback controls, queue state, synced lyrics (lrclib), and deep-sleep recovery using BLoC, just_audio, and audio_service across lock-screen and notification sessions.',
            specs: ['just_audio', 'audio_service', 'BLoC state', 'lrclib lyrics'],
            protocol: 'UI Isolate <-> AudioHandler background session'
          },
          {
            id: 'python-runtime',
            num: '02',
            short: 'SeriousPython 3.11',
            title: 'Embedded Python 3.11 Mobile Runtime',
            layer: 'On-Device Worker',
            desc:
              'Bundles a complete Python 3.11 interpreter inside the Flutter binary via SeriousPython, bootstrapping a local worker process directly on the device with no external server required.',
            specs: ['Python 3.11', 'SeriousPython', 'In-app bootstrap'],
            protocol: 'Runtime: SeriousPython.run(worker.py, env)'
          },
          {
            id: 'ipc',
            num: '03',
            short: 'Dynamic-Port IPC',
            title: 'Ephemeral Localhost Bridge',
            layer: 'Cross-Runtime IPC',
            desc:
              'At launch, the Python worker binds an available loopback port and reports it to Flutter, enabling typed JSON request/response jobs, live progress updates, and cancellation over localhost.',
            specs: ['127.0.0.1 ephemeral port', 'JSON job protocol', 'Health handshake'],
            protocol: 'IPC: http://127.0.0.1:<dynamic-port>/jobs'
          },
          {
            id: 'media-rag',
            num: '04',
            short: 'Media + Local RAG',
            title: 'Media Processing, Local RAG & AI Reminders',
            layer: 'Python + Native',
            desc:
              'Executes on-device media extraction, FFmpeg container processing and metadata remuxing, local RAG library indexing over notes and tracks, and Gemini AI contextual reminders.',
            specs: ['On-device extraction', 'FFmpeg container processing', 'Local RAG index', 'Gemini AI'],
            protocol: 'Pipeline: extract -> FFmpeg remux -> local vector index'
          },
          {
            id: 'hive',
            num: '05',
            short: 'Hive Store',
            title: 'Offline-First Hive Persistence',
            layer: 'Local Storage',
            desc:
              'Persists track catalogs, playlists, cached synced lyrics, and scheduled reminders in local Hive boxes so playback and search remain available offline from cold start.',
            specs: ['Hive NoSQL boxes', 'Offline catalog', 'Zero-network startup'],
            protocol: 'Storage: tracks.hive + playlists.hive + reminders.hive'
          }
        ]
      }
    },

    builds: {
      pop: {
        id: 'pop-activity',
        title: 'Pop Activity Tracker',
        subtitle:
          'Native iOS task, habit, and focus app written in SwiftUI to explore the parts of iOS Flutter cannot reach.',
        beats: [
          'Home Screen WidgetKit extensions & Dynamic Island Live Activities.',
          'Screen Time app shielding via FamilyControls / ManagedSettings + Face ID lock.',
          'SwiftData synced over iCloud CloudKit + streaming AI chat assistant with CoreText Markdown.'
        ],
        repo: 'https://github.com/Zeepeline/learning-ios',
        video: {
          src: 'assets/videos/pop_ios_reel.mp4',
          poster: 'assets/screenshots/pop-activity-ios/01_tasks.png',
          label: '5-screen iOS interface tour'
        },
        screenshots: [
          {
            src: 'assets/screenshots/pop-activity-ios/01_tasks.png',
            label: 'Tasks',
            caption: 'Tasks & daily activity list',
            kind: 'device-raw',
            width: 1179,
            height: 2564
          },
          {
            src: 'assets/screenshots/pop-activity-ios/02_today.png',
            label: 'Today',
            caption: 'Today schedule & timeline overview',
            kind: 'device-raw',
            width: 1179,
            height: 2564
          },
          {
            src: 'assets/screenshots/pop-activity-ios/03_habits.png',
            label: 'Habits',
            caption: 'Habit streaks & daily completion tracker',
            kind: 'device-raw',
            width: 1179,
            height: 2564
          },
          {
            src: 'assets/screenshots/pop-activity-ios/04_focus.png',
            label: 'Focus',
            caption: 'Pomodoro focus timer with Screen Time app shielding',
            kind: 'device-raw',
            width: 1179,
            height: 2564
          },
          {
            src: 'assets/screenshots/pop-activity-ios/05_profile.png',
            label: 'Profile',
            caption: 'Profile, iCloud sync & Face ID lock settings',
            kind: 'device-raw',
            width: 1179,
            height: 2564
          }
        ]
      },

      strava: {
        id: 'strava-clone',
        title: 'Strava Clone',
        subtitle:
          'Native iOS fitness & running app built with SwiftUI and The Composable Architecture (TCA) across cleanly separated Data, Domain, and Features layers.',
        beats: [
          'Interactive Apple Maps satellite route explorer & route builder using MapKit MKDirections and CoreLocation.',
          'Activity recording interface with elapsed timer, distance, pace, splits, and simulated progress / auto-pause.',
          'Community running groups & events, weekly progress chart, AuthenticationServices Google auth, and Strava REST + GraphQL client layers.'
        ],
        note: 'Native iOS · SwiftUI · TCA · MapKit · CoreLocation · GraphQL (local repository)',
        video: {
          src: 'assets/videos/strava_ios_reel.mp4?v=2',
          poster: 'assets/screenshots/strava-clone/02_maps.webp?v=2',
          label: '4-screen iOS interface tour'
        },
        screenshots: [
          {
            src: 'assets/screenshots/strava-clone/02_maps.webp?v=2',
            caption: 'Satellite MapKit 5.24 km UGM street loop via MKDirections',
            kind: 'device-raw',
            width: 1179,
            height: 2556
          },
          {
            src: 'assets/screenshots/strava-clone/03_record.webp',
            caption: 'Activity recorder with elapsed timer, distance & pace telemetry',
            kind: 'device-raw',
            width: 1179,
            height: 2556
          },
          {
            src: 'assets/screenshots/strava-clone/04_groups.webp',
            caption: 'Nearby community running events & recurring group schedules',
            kind: 'device-raw',
            width: 1179,
            height: 2556
          },
          {
            src: 'assets/screenshots/strava-clone/05_profile.webp',
            caption: 'Athlete profile with weekly metrics & 12-week progress chart',
            kind: 'device-raw',
            width: 1179,
            height: 2556
          }
        ]
      },

      pokedex: {
        id: 'pokedex',
        title: 'Pokédex',
        subtitle:
          'Paginated Flutter Pokédex with prefetched lists, type filters, full evolution chains, and offline Hive favorites.',
        repo: 'https://github.com/Zeepeline/Pokedex_app',
        video: {
          src: 'assets/videos/pokedex_scroll.mp4',
          poster: 'assets/screenshots/pokedex-flutter/detail_page.jpeg',
          label: 'Scrollable stats & evolution preview'
        },
        screenshots: [
          {
            src: 'assets/screenshots/pokedex-flutter/home_page.jpeg',
            caption: 'Paginated Pokédex grid with search & type filters',
            kind: 'device-raw',
            width: 738,
            height: 1600
          },
          {
            src: 'assets/screenshots/pokedex-flutter/detail_page.jpeg',
            caption: 'Full scrollable Pokémon stats & evolution chain',
            kind: 'device-raw',
            width: 449,
            height: 1600,
            tall: true
          },
          {
            src: 'assets/screenshots/pokedex-flutter/favorite_page.jpeg',
            caption: 'Offline favorites persisted locally with Hive',
            kind: 'device-raw',
            width: 738,
            height: 1600
          }
        ]
      },

      physics: {
        id: 'physics',
        title: 'Interactive Physics Simulation',
        subtitle:
          'Seven interactive 2D physics modules built on Flutter + Flame Engine, keeping simulation parameters cleanly isolated via BLoC and Freezed.',
        repo: 'https://github.com/Zeepeline/physics_simulation'
      },

      absensi: {
        id: 'absensi',
        title: 'Absensi',
        subtitle:
          'GPS geofenced attendance app with live Google Maps verification, reverse-geocoded check-in addresses, GetX state, and Hive offline storage.',
        repo: 'https://github.com/Zeepeline/absensi_app',
        screenshots: [
          {
            src: 'assets/screenshots/absensi-flutter/splash.png',
            caption: 'Absensi onboarding & brand screen',
            kind: 'square-feature',
            width: 2000,
            height: 2000
          }
        ]
      },

      index: [
        {
          year: '2025',
          name: 'MyCPNS',
          desc:
            'Timed exam mock tests in Flutter + Supabase with automated GitHub Actions pipelines to Firebase App Distribution.',
          tag: 'Private · available on request',
          url: null
        },
        {
          year: '2024—25',
          name: 'Flutter Package Maintenance',
          desc:
            'Maintained compatibility forks of voice_message_player and flutter_money_formatter for Dart 3 and intl 0.20 in production apps.',
          tag: 'Open-source forks',
          url: 'https://github.com/Zeepeline'
        }
      ]
    },

    games: {
      legenda: {
        id: 'legenda-lumina',
        title: 'Legenda Lumina',
        subtitle:
          'Top-down Souls-lite action RPG built in Godot 4 for Android and desktop, complete with touch/gamepad controls, custom GDShaders, and a headless test suite.',
        repo: 'https://github.com/Zeepeline/legend-lumina',
        video: {
          src: 'assets/videos/legenda_gameplay.mp4',
          poster: 'assets/screenshots/legenda-lumina/preview_a.png',
          label: 'Live Godot 4.7 gameplay capture — Desa Lumina'
        },
        screenshots: [
          {
            src: 'assets/screenshots/legenda-lumina/preview_a.png',
            caption: 'Desa Lumina — live Godot 4.7 gameplay & 4-hit combo bar',
            kind: 'landscape-media',
            width: 960,
            height: 540,
            pixelated: true
          },
          {
            src: 'assets/screenshots/legenda-lumina/npc_motion.gif',
            caption: '4×4 animated character sprite sheet',
            kind: 'landscape-media',
            width: 512,
            height: 512,
            pixelated: true,
            fit: 'contain'
          }
        ]
      },

      cardgame: {
        id: 'card-game',
        title: 'Turn-Based Card Engine',
        subtitle:
          'Web implementation of Exploding Kittens rules with deterministic bots, deadlock detection, and Cloudflare Workers deployment — tested with Vitest and Playwright.',
        repo: 'https://github.com/Zeepeline/exploding-kitten-game',
        video: {
          src: 'assets/videos/cardgame_preview.mp4',
          poster: 'assets/screenshots/exploding-kittens/gameplay.png',
          label: 'Lobby & table interface preview'
        },
        screenshots: [
          {
            src: 'assets/screenshots/exploding-kittens/gameplay.png',
            caption: 'Turn-based card engine gameplay with bot AI & deadlock detection',
            kind: 'landscape-media',
            width: 1920,
            height: 1080
          },
          {
            src: 'assets/screenshots/exploding-kittens/home_bg.png',
            caption: 'Match lobby & deck configuration screen',
            kind: 'landscape-media',
            width: 1672,
            height: 941
          }
        ]
      }
    }
  };
})();
