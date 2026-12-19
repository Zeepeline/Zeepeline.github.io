/* ==========================================================================
   Herlambang Kurniawan — Portfolio Interactive Systems ("The Mobile Fieldbook")
   Vanilla ES6, zero external dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  var THEME_KEY = 'hk-theme';
  var THEME_COLORS = {
    light: '#F3F1EB',
    dark: '#171816'
  };

  var REDUCED_MOTION_MQ = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  var FINE_POINTER_MQ = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)')
    : null;

  function prefersReducedMotion() {
    return Boolean(REDUCED_MOTION_MQ && REDUCED_MOTION_MQ.matches);
  }

  function hasFinePointer() {
    return Boolean(FINE_POINTER_MQ && FINE_POINTER_MQ.matches);
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* ========================================================================
     GLOBAL VIDEO MANAGER (TRUE LAZY PLAYBACK + NATIVE-SYNCED CONTROLS)
     ======================================================================== */
  var VideoManager = (function () {
    var observed = new Set();
    var intersecting = new Set();
    var observer = null;

    function isHidden(vid) {
      return Boolean(!vid || !vid.isConnected || vid.hidden || vid.closest('[hidden]'));
    }

    function canAutoPlay(vid) {
      return (
        !isHidden(vid) &&
        !vid.hasAttribute('data-user-paused') &&
        !prefersReducedMotion() &&
        !document.hidden
      );
    }

    function ensureObserver() {
      if (observer || typeof IntersectionObserver !== 'function') return observer;
      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            var vid = entry.target;
            if (entry.isIntersecting) {
              intersecting.add(vid);
              if (canAutoPlay(vid)) {
                vid.play().catch(function () {});
              } else if (isHidden(vid)) {
                vid.pause();
              }
            } else {
              intersecting.delete(vid);
              vid.pause();
            }
          });
        },
        { threshold: 0.2 }
      );
      return observer;
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        observed.forEach(function (vid) {
          if (!vid.paused) vid.pause();
        });
      } else {
        intersecting.forEach(function (vid) {
          if (canAutoPlay(vid)) {
            vid.play().catch(function () {});
          }
        });
      }
    });

    function observeVideo(vid) {
      if (!vid) return;
      observed.add(vid);
      var io = ensureObserver();
      if (io) {
        io.observe(vid);
      } else if (canAutoPlay(vid)) {
        vid.play().catch(function () {});
      }
    }

    function unobserveVideo(vid) {
      if (!vid) return;
      observed.delete(vid);
      intersecting.delete(vid);
      if (observer) {
        observer.unobserve(vid);
      }
    }

    function bindVideoControls(vid, btn) {
      if (!vid) return null;

      if (vid._unbindVideoControls) vid._unbindVideoControls();
      if (btn && btn._unbindVideoControls) btn._unbindVideoControls();

      function sync() {
        if (!btn) return;
        var playing = !vid.paused;
        btn.setAttribute('aria-pressed', String(playing));
        btn.innerHTML = playing ? '&#10074;&#10074; Pause' : '&#9654; Play';
      }

      function toggle(e) {
        if (e) e.stopPropagation();
        if (vid.paused) {
          vid.removeAttribute('data-user-paused');
          vid.play().catch(function () {});
        } else {
          vid.setAttribute('data-user-paused', 'true');
          vid.pause();
        }
      }

      vid.addEventListener('play', sync);
      vid.addEventListener('pause', sync);
      vid.addEventListener('click', toggle);
      if (btn) {
        btn.addEventListener('click', toggle);
      }

      function unbind() {
        vid.removeEventListener('play', sync);
        vid.removeEventListener('pause', sync);
        vid.removeEventListener('click', toggle);
        if (btn) {
          btn.removeEventListener('click', toggle);
          if (btn._unbindVideoControls === unbind) btn._unbindVideoControls = null;
        }
        if (vid._unbindVideoControls === unbind) vid._unbindVideoControls = null;
      }

      vid._unbindVideoControls = unbind;
      if (btn) btn._unbindVideoControls = unbind;

      sync();
      return unbind;
    }

    return {
      observeVideo: observeVideo,
      unobserveVideo: unobserveVideo,
      bindVideoControls: bindVideoControls
    };
  })();

  function formatShotSpec(projectId, shot) {
    var dims = shot.width && shot.height ? shot.width + '×' + shot.height : '';
    var label = '';
    if (shot.kind === 'store-card') {
      label = 'Store artwork';
    } else if (shot.kind === 'device-raw') {
      if (shot.tall) {
        label = 'Full scroll capture';
      } else if (projectId === 'pop-activity' || projectId === 'strava-clone') {
        label = 'Raw iOS capture';
      } else {
        label = 'Raw Android capture';
      }
    } else if (shot.kind === 'square-feature') {
      label = 'Square feature';
    } else if (shot.kind === 'landscape-media') {
      if (shot.pixelated && /\.gif$/i.test(shot.src)) {
        label = '4×4 animated pixel sprite';
      } else if (shot.pixelated) {
        label = 'Pixel art · Godot 4';
      } else {
        label = 'Landscape capture';
      }
    }
    return dims && label ? dims + ' · ' + label : dims || label;
  }

  function buildGalleryCatalog() {
    var list = [
      {
        id: DATA.production.dokfin.id,
        title: DATA.production.dokfin.title,
        screenshots: DATA.production.dokfin.screenshots,
        extUrl: DATA.production.dokfin.playUrl,
        extLabel: 'Google Play ↗'
      },
      {
        id: DATA.production.dokpos.id,
        title: DATA.production.dokpos.title,
        screenshots: DATA.production.dokpos.screenshots,
        extUrl: DATA.production.dokpos.playUrl,
        extLabel: 'Google Play ↗'
      },
      {
        id: DATA.production.fiberstreamku.id,
        title: DATA.production.fiberstreamku.title,
        screenshots: DATA.production.fiberstreamku.screenshots,
        extUrl: DATA.production.fiberstreamku.playUrl,
        extLabel: 'Google Play ↗'
      },
      {
        id: DATA.builds.pop.id,
        title: DATA.builds.pop.title,
        screenshots: DATA.builds.pop.screenshots,
        extUrl: DATA.builds.pop.repo,
        extLabel: 'GitHub ↗'
      },
      {
        id: DATA.builds.strava.id,
        title: DATA.builds.strava.title,
        screenshots: DATA.builds.strava.screenshots,
        extUrl: null,
        extLabel: ''
      },
      {
        id: DATA.builds.pokedex.id,
        title: DATA.builds.pokedex.title,
        screenshots: DATA.builds.pokedex.screenshots,
        extUrl: DATA.builds.pokedex.repo,
        extLabel: 'GitHub ↗'
      },
      {
        id: DATA.builds.absensi.id,
        title: DATA.builds.absensi.title,
        screenshots: DATA.builds.absensi.screenshots,
        extUrl: DATA.builds.absensi.repo,
        extLabel: 'GitHub ↗'
      },
      {
        id: DATA.games.legenda.id,
        title: DATA.games.legenda.title,
        screenshots: DATA.games.legenda.screenshots,
        extUrl: DATA.games.legenda.repo,
        extLabel: 'GitHub ↗'
      },
      {
        id: DATA.games.cardgame.id,
        title: DATA.games.cardgame.title,
        screenshots: DATA.games.cardgame.screenshots,
        extUrl: DATA.games.cardgame.repo,
        extLabel: 'GitHub ↗'
      }
    ];

    var byId = Object.create(null);
    list.forEach(function (item) {
      byId[item.id] = item;
    });
    return { list: list, byId: byId };
  }

  var GALLERY = buildGalleryCatalog();

  function renderBeats(beats) {
    if (!beats || !beats.length) return '';
    return (
      '<ul class="beat-list">' +
      beats
        .map(function (b) {
          return '<li>' + esc(b) + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }

  function renderStoreProof(project) {
    return (
      '<div class="proof-row">' +
      '<a class="proof-link" href="' +
      esc(project.playUrl) +
      '" target="_blank" rel="noopener noreferrer">Google Play &nearr;</a>' +
      '<code class="pkg-id">' +
      esc(project.packageId) +
      '</code>' +
      '</div>'
    );
  }

  function renderRepoProof(repo) {
    if (!repo) return '';
    return (
      '<div class="proof-row">' +
      '<a class="proof-link" href="' +
      esc(repo) +
      '" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>' +
      '</div>'
    );
  }

  /* ========================================================================
     1. PRODUCTION SECTION (#mount-production)
     ======================================================================== */
  function renderCampaignButton(projectId, projectTitle, shot, idx, eager) {
    var imgAttrs = eager
      ? 'fetchpriority="high" decoding="async"'
      : 'loading="lazy" decoding="async"';
    return (
      '<button type="button" class="shot-btn" data-lb-project="' +
      esc(projectId) +
      '" data-lb-index="' +
      idx +
      '" aria-label="Inspect ' +
      esc(projectTitle + ' screen ' + (idx + 1) + ': ' + shot.caption) +
      '">' +
      '<img class="campaign-sheet" src="' +
      esc(shot.src) +
      '" alt="' +
      esc(projectTitle + ' — ' + shot.caption) +
      '" width="' +
      shot.width +
      '" height="' +
      shot.height +
      '" ' +
      imgAttrs +
      ' />' +
      '<span class="shot-caption">' +
      esc(shot.caption) +
      '</span>' +
      '</button>'
    );
  }

  function buildDifabikeDiagramSvg() {
    return (
      '<svg class="difabike-svg" viewBox="0 0 560 220" width="560" height="220" role="img" ' +
      'aria-label="Conceptual accessible ride-hailing service journey: Request, Driver Match, Live Map Tracking, and Arrival via FCM">' +
      '<defs>' +
      '<marker id="difabike-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
      '<path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent, #1D4ED8)" />' +
      '</marker>' +
      '</defs>' +
      '<rect x="1" y="1" width="558" height="218" rx="8" fill="none" stroke="var(--border, #D6D3CB)" stroke-dasharray="3 3" />' +
      '<text x="20" y="26" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" letter-spacing="0.08em" fill="var(--ink-3, #6B6A65)">FIG. 15 / CONCEPTUAL ARCHITECTURE DIAGRAM</text>' +
      '<text x="540" y="26" text-anchor="end" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" fill="var(--accent, #1D4ED8)">YOGYAKARTA · ACCESSIBLE MOBILITY</text>' +
      '<line x1="20" y1="38" x2="540" y2="38" stroke="var(--border, #D6D3CB)" stroke-width="1" />' +
      /* Connecting paths */
      '<path d="M 134 114 L 156 114" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.5" marker-end="url(#difabike-arrow)" />' +
      '<path d="M 270 114 L 292 114" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.5" marker-end="url(#difabike-arrow)" />' +
      '<path d="M 406 114 L 428 114" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.5" marker-end="url(#difabike-arrow)" />' +
      /* Step 01: Request */
      '<g transform="translate(20, 62)">' +
      '<rect width="114" height="104" rx="8" fill="var(--surface, #FFFFFF)" stroke="var(--border-strong, #B8B4AA)" stroke-width="1.2" />' +
      '<rect x="10" y="10" width="24" height="16" rx="3" fill="var(--accent-bg, rgba(29,78,216,0.1))" />' +
      '<text x="22" y="21.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" fill="var(--accent, #1D4ED8)">01</text>' +
      '<rect x="78" y="10" width="26" height="16" rx="4" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.2" />' +
      '<circle cx="91" cy="18" r="3" fill="var(--accent, #1D4ED8)" />' +
      '<text x="12" y="50" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--ink, #141413)">Request</text>' +
      '<text x="12" y="67" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">Large touch target</text>' +
      '<text x="12" y="81" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">low-friction booking</text>' +
      '</g>' +
      /* Step 02: Driver Match */
      '<g transform="translate(156, 62)">' +
      '<rect width="114" height="104" rx="8" fill="var(--surface, #FFFFFF)" stroke="var(--border-strong, #B8B4AA)" stroke-width="1.2" />' +
      '<rect x="10" y="10" width="24" height="16" rx="3" fill="var(--accent-bg, rgba(29,78,216,0.1))" />' +
      '<text x="22" y="21.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" fill="var(--accent, #1D4ED8)">02</text>' +
      '<circle cx="92" cy="18" r="7" fill="none" stroke="var(--ink-3, #6B6A65)" stroke-width="1.2" />' +
      '<path d="M 88 18 L 91 21 L 96 15" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />' +
      '<text x="12" y="50" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--ink, #141413)">Driver Match</text>' +
      '<text x="12" y="67" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">Nearest Difabike</text>' +
      '<text x="12" y="81" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">partner dispatch</text>' +
      '</g>' +
      /* Step 03: Live Map Tracking */
      '<g transform="translate(292, 62)">' +
      '<rect width="114" height="104" rx="8" fill="var(--surface, #FFFFFF)" stroke="var(--accent, #1D4ED8)" stroke-width="1.5" />' +
      '<rect x="10" y="10" width="24" height="16" rx="3" fill="var(--accent, #1D4ED8)" />' +
      '<text x="22" y="21.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" fill="#FFFFFF">03</text>' +
      '<path d="M 80 23 Q 88 10 100 17" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.4" stroke-dasharray="2.5 2" />' +
      '<circle cx="80" cy="23" r="2.5" fill="var(--ink, #141413)" />' +
      '<circle cx="100" cy="17" r="3" fill="var(--accent, #1D4ED8)" />' +
      '<text x="12" y="50" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--ink, #141413)">Live Map</text>' +
      '<text x="12" y="67" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">Google Maps pickup</text>' +
      '<text x="12" y="81" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">&amp; route tracking</text>' +
      '</g>' +
      /* Step 04: Arrival via FCM */
      '<g transform="translate(428, 62)">' +
      '<rect width="112" height="104" rx="8" fill="var(--surface, #FFFFFF)" stroke="var(--border-strong, #B8B4AA)" stroke-width="1.2" />' +
      '<rect x="10" y="10" width="24" height="16" rx="3" fill="var(--accent-bg, rgba(29,78,216,0.1))" />' +
      '<text x="22" y="21.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" fill="var(--accent, #1D4ED8)">04</text>' +
      '<circle cx="92" cy="18" r="6" fill="var(--accent-bg, rgba(29,78,216,0.14))" stroke="var(--accent, #1D4ED8)" stroke-width="1.2" />' +
      '<circle cx="92" cy="18" r="2.2" fill="var(--accent, #1D4ED8)" />' +
      '<text x="12" y="50" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="var(--ink, #141413)">Arrival / FCM</text>' +
      '<text x="12" y="67" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">Real-time push</text>' +
      '<text x="12" y="81" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">trip notifications</text>' +
      '</g>' +
      /* Bottom feedback rail */
      '<path d="M 484 166 L 484 192 L 77 192 L 77 169" fill="none" stroke="var(--border-strong, #B8B4AA)" stroke-width="1" stroke-dasharray="4 3" />' +
      '<rect x="206" y="182" width="148" height="20" rx="10" fill="var(--bg, #F3F1EB)" stroke="var(--border, #D6D3CB)" stroke-width="1" />' +
      '<text x="280" y="195" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="var(--ink-3, #6B6A65)">FCM STATE SYNC LOOP</text>' +
      '</svg>'
    );
  }

  function renderPairedProductionCol(project, plateClass, extraColClass, figBase) {
    var pair = project.screenshots.slice(0, 2);
    return (
      '<article class="pair-col' +
      (extraColClass ? ' ' + extraColClass : '') +
      '" id="project-' +
      esc(project.id) +
      '">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(project.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(project.subtitle) +
      '</p>' +
      '</div>' +
      '<div class="plate ' +
      plateClass +
      '" data-reel-plate="' +
      esc(project.id) +
      '">' +
      '<div class="campaign-grid-2" data-pager-grid="' +
      esc(project.id) +
      '">' +
      pair
        .map(function (shot, i) {
          return renderCampaignButton(project.id, project.title, shot, i, false);
        })
        .join('') +
      '</div>' +
      (project.video
        ? '<div class="plate-reel-stage" data-reel-stage="' +
          esc(project.id) +
          '" hidden>' +
          '<div class="reel-video-wrap">' +
          '<video class="reel-video auto-video" loop muted playsinline preload="none" poster="' +
          esc(project.video.poster) +
          '">' +
          '<source src="' +
          esc(project.video.src) +
          '" type="video/mp4" />' +
          '</video>' +
          '</div>' +
          '<div class="reel-controls">' +
          '<button type="button" class="gif-toggle" data-video-btn aria-pressed="false">&#9654; Play</button>' +
          '<span class="reel-caption">' +
          esc(project.title + ' — ' + project.video.label) +
          '</span>' +
          '</div>' +
          '</div>'
        : '') +
      '<div class="figure-bar">' +
      '<span class="figure-num" data-pager-fig="' +
      esc(project.id) +
      '" data-fig-base="' +
      figBase +
      '">FIG. ' +
      pad2(figBase) +
      '—' +
      pad2(figBase + 1) +
      '</span>' +
      '<div class="plate-pager" role="group" aria-label="' +
      esc(project.title) +
      ' screen pages">' +
      '<button type="button" class="pager-btn is-active" data-pager-project="' +
      esc(project.id) +
      '" data-page="0" aria-pressed="true">01–02</button>' +
      '<button type="button" class="pager-btn" data-pager-project="' +
      esc(project.id) +
      '" data-page="1" aria-pressed="false">03–04</button>' +
      (project.video
        ? '<button type="button" class="reel-toggle" data-reel-toggle="' +
          esc(project.id) +
          '" aria-pressed="false">&#9654; Tour</button>'
        : '') +
      '</div>' +
      '</div>' +
      '</div>' +
      renderBeats(project.beats) +
      renderStoreProof(project) +
      '</article>'
    );
  }

  function mountProduction() {
    var root = $('#mount-production');
    if (!root) return;

    var dokfin = DATA.production.dokfin;
    var dokpos = DATA.production.dokpos;
    var fiber = DATA.production.fiberstreamku;
    var difabike = DATA.production.difabike;

    var dokfinMetrics =
      '<div class="metric-row">' +
      dokfin.metrics
        .map(function (m) {
          return (
            '<div class="metric-item">' +
            '<span class="metric-val">' +
            esc(m.val) +
            '</span>' +
            '<span class="metric-label">' +
            esc(m.label) +
            '</span>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    var dokfinHtml =
      '<article class="spread-flagship" id="project-dokfin">' +
      '<div class="spread-head">' +
      '<div class="spread-intro">' +
      '<h3 class="spread-title">' +
      esc(dokfin.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(dokfin.subtitle) +
      '</p>' +
      '</div>' +
      dokfinMetrics +
      '</div>' +
      renderBeats(dokfin.beats) +
      renderStoreProof(dokfin) +
      '<div class="plate plate-sandstone" data-reel-plate="dokfin">' +
      '<div class="campaign-grid-4" data-reel-grid="dokfin">' +
      dokfin.screenshots
        .map(function (shot, i) {
          return renderCampaignButton(dokfin.id, dokfin.title, shot, i, true);
        })
        .join('') +
      '</div>' +
      (dokfin.video
        ? '<div class="plate-reel-stage" data-reel-stage="dokfin" hidden>' +
          '<div class="reel-video-wrap">' +
          '<video class="reel-video auto-video" loop muted playsinline preload="none" poster="' +
          esc(dokfin.video.poster) +
          '">' +
          '<source src="' +
          esc(dokfin.video.src) +
          '" type="video/mp4" />' +
          '</video>' +
          '</div>' +
          '<div class="reel-controls">' +
          '<button type="button" class="gif-toggle" data-video-btn aria-pressed="false">&#9654; Play</button>' +
          '<span class="reel-caption">Dokfin — ' +
          esc(dokfin.video.label) +
          '</span>' +
          '</div>' +
          '</div>'
        : '') +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 03—06</span>' +
      '<span class="figure-meta-text" data-reel-meta="dokfin">Official Play Store artwork</span>' +
      (dokfin.video
        ? '<button type="button" class="reel-toggle" data-reel-toggle="dokfin" aria-pressed="false" style="margin-left:auto">&#9654; Screen tour</button>'
        : '') +
      '</div>' +
      '</div>' +
      '</article>';

    var pairHtml =
      '<div class="pair-asymmetric">' +
      renderPairedProductionCol(dokpos, 'plate-terracotta', '', 7) +
      renderPairedProductionCol(fiber, 'plate-lavender', 'pair-col-offset', 11) +
      '</div>';

    var difabikeHtml =
      '<article class="spread-horizontal" id="project-difabike">' +
      '<div class="spread-copy">' +
      '<h3 class="spread-title">' +
      esc(difabike.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(difabike.subtitle) +
      '</p>' +
      renderBeats(difabike.beats) +
      '<div class="proof-row">' +
      '<span class="proof-note">' +
      esc(difabike.note) +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div class="diagram-plate">' +
      buildDifabikeDiagramSvg() +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 15</span>' +
      '<span>Conceptual service journey diagram</span>' +
      '</div>' +
      '</div>' +
      '</article>';

    root.innerHTML = dokfinHtml + pairHtml + difabikeHtml;

    /* Bind video controls & viewport observer on inline screen tour stages */
    $$('.plate-reel-stage', root).forEach(function (stage) {
      var vid = $('video', stage);
      var playBtn = $('[data-video-btn]', stage);
      if (vid) {
        VideoManager.bindVideoControls(vid, playBtn);
        VideoManager.observeVideo(vid);
      }
    });

    /* Inline 2-screen pagers & screen tour toggles for Production apps */
    root.addEventListener('click', function (e) {
      var reelBtn = e.target.closest('.reel-toggle[data-reel-toggle]');
      if (reelBtn) {
        var rpid = reelBtn.getAttribute('data-reel-toggle');
        var plateEl = root.querySelector('[data-reel-plate="' + rpid + '"]');
        var stage = plateEl ? plateEl.querySelector('[data-reel-stage="' + rpid + '"]') : null;
        var gridEl = plateEl
          ? plateEl.querySelector('[data-reel-grid="' + rpid + '"], [data-pager-grid="' + rpid + '"]')
          : null;
        if (!stage || !gridEl) return;
        var opening = stage.hidden;
        stage.hidden = !opening;
        gridEl.hidden = opening;
        var metaEl = plateEl.querySelector('[data-reel-meta="' + rpid + '"]');
        if (metaEl) metaEl.hidden = opening;
        reelBtn.setAttribute('aria-pressed', String(opening));
        reelBtn.innerHTML = opening ? '&#10005; Screens' : (rpid === 'dokfin' ? '&#9654; Screen tour' : '&#9654; Tour');
        var vid = stage.querySelector('video');
        if (vid) {
          if (opening) {
            vid.currentTime = 0;
            vid.removeAttribute('data-user-paused');
            if (!prefersReducedMotion()) {
              vid.play().catch(function () {});
            }
          } else {
            vid.pause();
          }
        }
        return;
      }

      var btn = e.target.closest('.pager-btn[data-pager-project]');
      if (!btn) return;
      var pid = btn.getAttribute('data-pager-project');
      var page = parseInt(btn.getAttribute('data-page'), 10) || 0;
      var project = pid === 'dokpos' ? dokpos : pid === 'fiberstreamku' ? fiber : null;
      if (!project) return;

      var plateForPager = root.querySelector('[data-reel-plate="' + pid + '"]');
      if (plateForPager) {
        var openStage = plateForPager.querySelector('[data-reel-stage="' + pid + '"]');
        var openToggle = plateForPager.querySelector('[data-reel-toggle="' + pid + '"]');
        var openMeta = plateForPager.querySelector('[data-reel-meta="' + pid + '"]');
        if (openMeta) openMeta.hidden = false;
        if (openStage && !openStage.hidden) {
          openStage.hidden = true;
          var openVid = openStage.querySelector('video');
          if (openVid) openVid.pause();
          if (openToggle) {
            openToggle.setAttribute('aria-pressed', 'false');
            openToggle.innerHTML = '&#9654; Tour';
          }
        }
      }

      var grid = root.querySelector('[data-pager-grid="' + pid + '"]');
      if (!grid) return;
      grid.hidden = false;

      var start = page * 2;
      var slice = project.screenshots.slice(start, start + 2);
      grid.innerHTML = slice
        .map(function (shot, offset) {
          return renderCampaignButton(project.id, project.title, shot, start + offset, false);
        })
        .join('');
      grid.classList.remove('is-swapping');
      void grid.offsetWidth;
      grid.classList.add('is-swapping');

      var figEl = root.querySelector('[data-pager-fig="' + pid + '"]');
      if (figEl) {
        var base = parseInt(figEl.getAttribute('data-fig-base'), 10) || 1;
        figEl.textContent = 'FIG. ' + pad2(base + start) + '—' + pad2(base + start + 1);
      }

      var pager = btn.closest('.plate-pager');
      if (pager) {
        $$('.pager-btn', pager).forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      }
    });
  }

  /* ========================================================================
     2. ENGINEERING TRACE WIDGETS (#mount-engineering)
     ======================================================================== */
  function traceNodeGlyph(prefix, index) {
    if (prefix === 'ota') {
      switch (index) {
        case 0:
          return '<rect x="86" y="12" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M90 19h10M95 15v8" stroke="currentColor" stroke-width="1.2"/>';
        case 1:
          return '<path d="M87 19h16M92 14l-5 5 5 5M98 14l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>';
        case 2:
          return '<rect x="86" y="11" width="18" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="86" y="20" width="18" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/>';
        case 3:
          return '<path d="M95 10l9 3.5v5.5c0 4.8-3.5 8-9 9.5-5.5-1.5-9-4.7-9-9.5v-5.5z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M91.5 19l2.4 2.4 4.8-4.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>';
        default:
          return '<polygon points="89,12 103,19 89,26" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>';
      }
    }
    switch (index) {
      case 0:
        return '<path d="M88 22v-7l12-3v9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="86" cy="23" r="2.2" fill="currentColor"/><circle cx="98" cy="21" r="2.2" fill="currentColor"/>';
      case 1:
        return '<rect x="86" y="11" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="95" y="22.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600" fill="currentColor">Py</text>';
      case 2:
        return '<path d="M85 16h18M99 12.5l4 3.5-4 3.5M103 23H85M89 19.5l-4 3.5 4 3.5" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>';
      case 3:
        return '<circle cx="95" cy="19" r="7.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M91.5 19h7M95 15.5v7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>';
      default:
        return '<ellipse cx="95" cy="14" rx="8.5" ry="3.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M86.5 14v9c0 1.8 3.8 3.2 8.5 3.2s8.5-1.4 8.5-3.2v-9" fill="none" stroke="currentColor" stroke-width="1.3"/>';
    }
  }

  function buildTraceSvg(project, prefix) {
    var stages = project.stages;
    var nodeW = 124;
    var nodeH = 100;
    var y = 58;
    var xs = [18, 168, 318, 468, 618];
    var headerTag =
      prefix === 'ota'
        ? 'ANDROID AOT DELTA PIPELINE · SELF-HOSTED'
        : 'CROSS-RUNTIME ARCHITECTURE · ON-DEVICE PYTHON 3.11';
    var returnLabel =
      prefix === 'ota'
        ? 'AUTO-ROLLBACK TO BUNDLED APK libapp.so ON FAULT'
        : 'OFFLINE LOCAL CACHE · ZERO-NETWORK STARTUP';

    var edgesHtml = '';
    for (var e = 0; e < stages.length - 1; e++) {
      var x1 = xs[e] + nodeW + 2;
      var x2 = xs[e + 1] - 4;
      var midY = y + nodeH / 2;
      edgesHtml +=
        '<path class="trace-edge" data-edge="' +
        e +
        '" d="M ' +
        x1 +
        ' ' +
        midY +
        ' L ' +
        x2 +
        ' ' +
        midY +
        '" fill="none" stroke-width="2" marker-end="url(#' +
        prefix +
        '-arrow)" />';
    }

    var nodesHtml = stages
      .map(function (st, idx) {
        var x = xs[idx];
        var isFirst = idx === 0;
        return (
          '<g class="trace-node' +
          (isFirst ? ' is-active' : '') +
          '" data-stage="' +
          idx +
          '" transform="translate(' +
          x +
          ',' +
          y +
          ')" tabindex="0" role="button" aria-pressed="' +
          (isFirst ? 'true' : 'false') +
          '" aria-label="Stage ' +
          esc(st.num + ': ' + st.title) +
          '">' +
          '<rect class="trace-node-box" width="' +
          nodeW +
          '" height="' +
          nodeH +
          '" rx="9" />' +
          '<rect class="trace-node-pill" x="10" y="10" width="26" height="17" rx="4" />' +
          '<text class="trace-node-num" x="23" y="21.5" text-anchor="middle">' +
          esc(st.num) +
          '</text>' +
          '<g class="trace-node-icon">' +
          traceNodeGlyph(prefix, idx) +
          '</g>' +
          '<text class="trace-node-short" x="10" y="57">' +
          esc(st.short) +
          '</text>' +
          '<text class="trace-node-layer" x="10" y="76">' +
          esc(st.layer) +
          '</text>' +
          '</g>'
        );
      })
      .join('');

    return (
      '<svg class="trace-svg" viewBox="0 0 760 220" width="760" height="220" role="group" aria-label="' +
      esc(project.title + ' interactive architecture pipeline') +
      '">' +
      '<defs>' +
      '<marker id="' +
      prefix +
      '-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
      '<path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--border-strong, #A8A59C)" />' +
      '</marker>' +
      '<marker id="' +
      prefix +
      '-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
      '<path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent, #1D4ED8)" />' +
      '</marker>' +
      '</defs>' +
      '<text class="trace-svg-kicker" x="18" y="26">' +
      esc(headerTag) +
      '</text>' +
      '<line x1="18" y1="38" x2="742" y2="38" stroke="var(--border, #D6D3CB)" stroke-width="1" />' +
      edgesHtml +
      /* Subtle return / feedback loop rail */
      '<path class="trace-loop-rail" d="M 680 158 L 680 194 L 80 194 L 80 162" fill="none" stroke="var(--border-strong, #B8B4AA)" stroke-width="1" stroke-dasharray="4 4" />' +
      '<rect x="234" y="183" width="292" height="20" rx="10" fill="var(--surface, #FFFFFF)" stroke="var(--border, #D6D3CB)" stroke-width="1" />' +
      '<text class="trace-loop-label" x="380" y="196" text-anchor="middle">' +
      esc(returnLabel) +
      '</text>' +
      nodesHtml +
      '</svg>'
    );
  }

  function renderTraceDetailContent(stage) {
    var specsHtml = (stage.specs || [])
      .map(function (sp) {
        return '<span class="trace-spec-chip">' + esc(sp) + '</span>';
      })
      .join('');

    return (
      '<div class="trace-detail-head">' +
      '<h4 class="trace-detail-title">' +
      esc(stage.num + ' · ' + stage.title) +
      '</h4>' +
      '<span class="trace-layer-badge">' +
      esc(stage.layer) +
      '</span>' +
      '</div>' +
      '<p class="trace-detail-body">' +
      esc(stage.desc) +
      '</p>' +
      '<div class="trace-specs">' +
      specsHtml +
      '</div>' +
      '<div class="trace-protocol">' +
      esc(stage.protocol) +
      '</div>'
    );
  }

  function renderTraceWidget(project, prefix, figNum) {
    var first = project.stages[0];
    var tabsHtml = project.stages
      .map(function (st, idx) {
        var active = idx === 0;
        return (
          '<button type="button" class="trace-tab' +
          (active ? ' is-active' : '') +
          '" role="tab" id="' +
          prefix +
          '-tab-' +
          idx +
          '" aria-controls="' +
          prefix +
          '-panel" aria-selected="' +
          (active ? 'true' : 'false') +
          '" tabindex="' +
          (active ? '0' : '-1') +
          '" data-stage="' +
          idx +
          '">' +
          '<span class="trace-tab-num">' +
          esc(st.num) +
          '</span> ' +
          esc(st.short) +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="trace-widget" data-trace-prefix="' +
      esc(prefix) +
      '">' +
      '<div class="trace-header">' +
      '<span class="trace-counter" aria-live="polite">Stage 01 / ' +
      pad2(project.stages.length) +
      '</span>' +
      '<div class="trace-step-group">' +
      '<button type="button" class="trace-step-btn" data-dir="-1" aria-label="Previous pipeline stage">&larr; Prev</button>' +
      '<button type="button" class="trace-step-btn" data-dir="1" aria-label="Next pipeline stage">Next &rarr;</button>' +
      '</div>' +
      '</div>' +
      '<div class="trace-svg-wrap">' +
      buildTraceSvg(project, prefix) +
      '</div>' +
      '<div class="trace-tabs" role="tablist" aria-label="' +
      esc(project.title + ' stages') +
      '">' +
      tabsHtml +
      '</div>' +
      '<div class="trace-detail" role="tabpanel" id="' +
      prefix +
      '-panel" aria-labelledby="' +
      prefix +
      '-tab-0">' +
      renderTraceDetailContent(first) +
      '</div>' +
      '<div class="figure-bar">' +
      '<span class="figure-num">' +
      esc(figNum) +
      '</span>' +
      '<span>Interactive architecture trace · click, hover, or press &larr;/&rarr;</span>' +
      '</div>' +
      '</div>'
    );
  }

  function wireTraceWidget(widgetEl, project, prefix) {
    var stages = project.stages;
    var total = stages.length;
    var active = 0;

    var counterEl = $('.trace-counter', widgetEl);
    var detailEl = $('.trace-detail', widgetEl);
    var nodes = $$('.trace-node', widgetEl);
    var edges = $$('.trace-edge', widgetEl);
    var tabs = $$('.trace-tab', widgetEl);

    function setStage(idx, moveFocusToTab) {
      var next = ((idx % total) + total) % total;
      active = next;
      var st = stages[active];

      if (counterEl) {
        counterEl.textContent = 'Stage ' + pad2(active + 1) + ' / ' + pad2(total);
      }

      nodes.forEach(function (node, i) {
        var isCurrent = i === active;
        node.classList.toggle('is-active', isCurrent);
        node.classList.toggle('is-passed', i < active);
        node.setAttribute('aria-pressed', String(isCurrent));
      });

      edges.forEach(function (edge, i) {
        var isCurrentEdge = active > 0 && i === active - 1;
        var isPassedEdge = active > 0 && i < active - 1;
        edge.classList.toggle('is-active', isCurrentEdge);
        edge.classList.toggle('is-passed', isPassedEdge);
        edge.setAttribute(
          'marker-end',
          isCurrentEdge || isPassedEdge
            ? 'url(#' + prefix + '-arrow-active)'
            : 'url(#' + prefix + '-arrow)'
        );
      });

      tabs.forEach(function (tab, i) {
        var isCurrent = i === active;
        tab.classList.toggle('is-active', isCurrent);
        tab.setAttribute('aria-selected', String(isCurrent));
        tab.setAttribute('tabindex', isCurrent ? '0' : '-1');
      });

      if (detailEl) {
        detailEl.setAttribute('aria-labelledby', prefix + '-tab-' + active);
        if (prefersReducedMotion()) {
          detailEl.innerHTML = renderTraceDetailContent(st);
        } else {
          clearTimeout(detailEl._swapTimer);
          detailEl.classList.remove('is-text-in');
          detailEl.classList.add('is-text-out');
          detailEl._swapTimer = setTimeout(function () {
            detailEl.innerHTML = renderTraceDetailContent(st);
            detailEl.classList.remove('is-text-out');
            void detailEl.offsetWidth;
            detailEl.classList.add('is-text-in');
          }, 110);
        }
      }

      if (moveFocusToTab && tabs[active]) {
        tabs[active].focus();
      }
    }

    nodes.forEach(function (node) {
      var idx = parseInt(node.getAttribute('data-stage'), 10);
      node.addEventListener('click', function () {
        setStage(idx, false);
      });
      node.addEventListener('pointerenter', function () {
        if (hasFinePointer()) setStage(idx, false);
      });
      node.addEventListener('focus', function () {
        setStage(idx, false);
      });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          var nextIdx = (active + 1) % total;
          setStage(nextIdx, false);
          if (nodes[nextIdx]) nodes[nextIdx].focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          var prevIdx = (active - 1 + total) % total;
          setStage(prevIdx, false);
          if (nodes[prevIdx]) nodes[prevIdx].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          setStage(0, false);
          if (nodes[0]) nodes[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          setStage(total - 1, false);
          if (nodes[total - 1]) nodes[total - 1].focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setStage(idx, false);
        }
      });
    });

    tabs.forEach(function (tab) {
      var idx = parseInt(tab.getAttribute('data-stage'), 10);
      tab.addEventListener('click', function () {
        setStage(idx, false);
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setStage(active + 1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setStage(active - 1, true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setStage(0, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          setStage(total - 1, true);
        }
      });
    });

    $$('.trace-step-btn', widgetEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = parseInt(btn.getAttribute('data-dir'), 10) || 1;
        setStage(active + dir, false);
      });
    });

    setStage(0, false);
  }

  function mountEngineering() {
    var root = $('#mount-engineering');
    if (!root) return;

    var ota = DATA.engineering.ota;
    var sw = DATA.engineering.soundwave;

    var otaCopy =
      '<div class="eng-copy">' +
      '<p class="eng-context">' +
      esc(ota.context) +
      '</p>' +
      '<h3 class="spread-title">' +
      esc(ota.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(ota.summary) +
      '</p>' +
      '<ul class="beat-list">' +
      '<li>Generates signed binary deltas of <code>libapp.so</code> with a pure-Dart <code>bsdiff</code>/<code>bspatch</code> workflow.</li>' +
      '<li>Serves engine-pinned manifests on Dart Frog and verifies RSA-2048 signatures plus SHA-256 checksums before staging.</li>' +
      '<li>Loads verified snapshots via Kotlin <code>MainActivity</code> (<code>--aot-shared-library-name</code>) with automatic fallback to the APK snapshot.</li>' +
      '</ul>' +
      '</div>';

    var swCopy =
      '<div class="eng-copy">' +
      '<p class="eng-context">' +
      esc(sw.context) +
      '</p>' +
      '<h3 class="spread-title">' +
      esc(sw.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(sw.summary) +
      '</p>' +
      '<ul class="beat-list">' +
      '<li>Pairs Flutter <code>just_audio</code> / <code>audio_service</code> playback with an embedded Python 3.11 interpreter via SeriousPython.</li>' +
      '<li>Communicates over an ephemeral localhost port for on-device media extraction, FFmpeg container processing, and local RAG indexing.</li>' +
      '<li>Stores library metadata, synced lyrics, and Gemini AI contextual reminders offline in Hive boxes.</li>' +
      '</ul>' +
      renderRepoProof(sw.repo) +
      '</div>';

    root.innerHTML =
      '<article class="eng-spread" id="project-ota">' +
      '<div class="eng-visual">' +
      renderTraceWidget(ota, 'ota', 'FIG. 16') +
      '</div>' +
      otaCopy +
      '</article>' +
      '<article class="eng-spread is-reversed" id="project-soundwave">' +
      swCopy +
      '<div class="eng-visual">' +
      renderTraceWidget(sw, 'sw', 'FIG. 17') +
      '</div>' +
      '</article>';

    var otaWidget = $('[data-trace-prefix="ota"]', root);
    var swWidget = $('[data-trace-prefix="sw"]', root);
    if (otaWidget) wireTraceWidget(otaWidget, ota, 'ota');
    if (swWidget) wireTraceWidget(swWidget, sw, 'sw');
  }

  /* ========================================================================
     3. SELECTED BUILDS (#mount-builds) + PENDULUM PHYSICS ENGINE
     ======================================================================== */
  function renderPopSlot(project, idx, slotClass) {
    var shot = project.screenshots[idx];
    return (
      '<div class="pop-slot ' +
      slotClass +
      '">' +
      '<button type="button" class="device-specimen shot-btn" data-lb-project="' +
      esc(project.id) +
      '" data-lb-index="' +
      idx +
      '" aria-label="Inspect Pop Activity Tracker — ' +
      esc(shot.label + ': ' + shot.caption) +
      '">' +
      '<img class="specimen-img" src="' +
      esc(shot.src) +
      '" alt="' +
      esc(project.title + ' — ' + shot.caption) +
      '" width="' +
      shot.width +
      '" height="' +
      shot.height +
      '" loading="lazy" decoding="async" />' +
      '<span class="shot-caption">' +
      esc(shot.caption) +
      '</span>' +
      '</button>' +
      '</div>'
    );
  }

  function buildPendulumSvg() {
    var gridLines = '';
    for (var gx = 40; gx <= 340; gx += 30) {
      gridLines +=
        '<line x1="' +
        gx +
        '" y1="16" x2="' +
        gx +
        '" y2="294" stroke="var(--border, #D6D3CB)" stroke-width="0.6" opacity="0.55" />';
    }
    for (var gy = 44; gy <= 284; gy += 30) {
      gridLines +=
        '<line x1="16" y1="' +
        gy +
        '" x2="364" y2="' +
        gy +
        '" stroke="var(--border, #D6D3CB)" stroke-width="0.6" opacity="0.55" />';
    }

    return (
      '<svg id="pendulum-svg" class="pendulum-svg" viewBox="0 0 380 310" width="380" height="310" ' +
      'role="application" aria-label="Interactive damped nonlinear pendulum simulation. Drag the bob and release to swing.">' +
      '<g aria-hidden="true">' +
      gridLines +
      /* Mount ceiling bracket */
      '<line x1="138" y1="44" x2="242" y2="44" stroke="var(--ink-2, #4B4A45)" stroke-width="2" stroke-linecap="round" />' +
      /* Equilibrium vertical reference */
      '<line x1="190" y1="44" x2="190" y2="282" stroke="var(--ink-3, #6B6A65)" stroke-width="1" stroke-dasharray="4 4" opacity="0.7" />' +
      /* Subtle full swing reference arc */
      '<path d="M 38 142 A 186 186 0 0 0 342 142" fill="none" stroke="var(--border-strong, #B8B4AA)" stroke-width="1" stroke-dasharray="2 4" opacity="0.55" />' +
      /* Dynamic displacement arc */
      '<path id="pendulum-arc" d="" fill="none" stroke="var(--accent, #1D4ED8)" stroke-width="1.5" opacity="0.85" />' +
      '<text id="pendulum-angle-tag" x="206" y="102" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.5" fill="var(--accent, #1D4ED8)">+28°</text>' +
      /* Velocity vector */
      '<line id="pendulum-vel" x1="190" y1="230" x2="190" y2="230" stroke="var(--accent, #1D4ED8)" stroke-width="2" stroke-linecap="round" opacity="0" />' +
      '<polygon id="pendulum-vel-head" points="0,0 0,0 0,0" fill="var(--accent, #1D4ED8)" opacity="0" />' +
      /* Pendulum rod */
      '<line id="pendulum-rod" x1="190" y1="44" x2="277" y2="208" stroke="var(--ink, #141413)" stroke-width="2.2" stroke-linecap="round" />' +
      /* Pivot pin */
      '<circle cx="190" cy="44" r="5" fill="var(--surface, #FFFFFF)" stroke="var(--ink, #141413)" stroke-width="2" />' +
      '<circle cx="190" cy="44" r="1.8" fill="var(--ink, #141413)" />' +
      '</g>' +
      /* Draggable cobalt bob */
      '<g id="pendulum-bob" class="pendulum-bob" transform="translate(277, 208)" tabindex="0" role="slider" ' +
      'aria-label="Pendulum bob angle in degrees" aria-valuemin="-80" aria-valuemax="80" aria-valuenow="28">' +
      '<circle r="32" fill="transparent" />' +
      '<circle class="pendulum-bob-halo" r="20" fill="var(--accent-bg, rgba(29,78,216,0.14))" />' +
      '<circle class="pendulum-bob-core" r="14" fill="var(--accent, #1D4ED8)" stroke="var(--surface, #FFFFFF)" stroke-width="2" />' +
      '<circle cx="-4" cy="-4" r="3" fill="#FFFFFF" opacity="0.45" />' +
      '</g>' +
      '</svg>'
    );
  }

  function buildGeofenceSvg() {
    return (
      '<svg class="geofence-svg" viewBox="0 0 360 176" width="360" height="176" role="img" ' +
      'aria-label="GPS geofence verification diagram showing 50 meter radius check-in with reverse-geocoded address and Hive offline cache">' +
      '<rect x="1" y="1" width="358" height="174" rx="8" fill="var(--surface, #FFFFFF)" stroke="var(--border, #D6D3CB)" />' +
      /* Subtle map grid */
      '<path d="M 1 56 L 210 56 M 1 116 L 210 116 M 72 1 L 72 175 M 142 1 L 142 175" stroke="var(--border, #D6D3CB)" stroke-width="0.6" opacity="0.65" />' +
      /* Concentric geofence circles */
      '<circle cx="106" cy="90" r="64" fill="var(--accent-bg, rgba(29,78,216,0.07))" stroke="var(--accent, #1D4ED8)" stroke-width="1.2" stroke-dasharray="4 3" />' +
      '<circle cx="106" cy="90" r="34" fill="var(--accent-bg, rgba(29,78,216,0.1))" stroke="var(--accent, #1D4ED8)" stroke-width="1" opacity="0.7" />' +
      /* Radius measurement line */
      '<line x1="106" y1="90" x2="170" y2="90" stroke="var(--ink-3, #6B6A65)" stroke-width="1" stroke-dasharray="2 2" />' +
      '<text x="138" y="84" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="var(--ink-2, #4B4A45)">r = 50m</text>' +
      /* Office center pin */
      '<circle cx="106" cy="90" r="5" fill="var(--ink, #141413)" />' +
      '<circle cx="106" cy="90" r="2" fill="var(--surface, #FFFFFF)" />' +
      /* Verified employee GPS point inside fence */
      '<circle cx="84" cy="68" r="7" fill="var(--accent-bg, rgba(29,78,216,0.22))" />' +
      '<circle cx="84" cy="68" r="3.5" fill="var(--accent, #1D4ED8)" stroke="#FFFFFF" stroke-width="1.2" />' +
      /* Right metadata panel */
      '<line x1="210" y1="14" x2="210" y2="162" stroke="var(--border, #D6D3CB)" stroke-width="1" />' +
      '<text x="224" y="34" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" letter-spacing="0.06em" fill="var(--accent, #1D4ED8)">CHECK-IN VERIFIED</text>' +
      '<text x="224" y="56" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" fill="var(--ink, #141413)">-7.7956°, 110.3695°</text>' +
      '<text x="224" y="74" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">Reverse-geocoded</text>' +
      '<text x="224" y="88" font-family="Inter, sans-serif" font-size="10" fill="var(--ink-2, #4B4A45)">address confirmed</text>' +
      '<rect x="224" y="106" width="118" height="22" rx="4" fill="var(--surface-subtle, #EAE7DF)" stroke="var(--border, #D6D3CB)" />' +
      '<text x="283" y="120.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="var(--ink-2, #4B4A45)">GetX · Geolocator</text>' +
      '<rect x="224" y="135" width="118" height="22" rx="4" fill="var(--surface-subtle, #EAE7DF)" stroke="var(--border, #D6D3CB)" />' +
      '<text x="283" y="149.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="var(--ink-2, #4B4A45)">Hive Offline Sync</text>' +
      '</svg>'
    );
  }

  function initPendulum() {
    var svg = $('#pendulum-svg');
    var bob = $('#pendulum-bob');
    var rod = $('#pendulum-rod');
    var arc = $('#pendulum-arc');
    var angleTag = $('#pendulum-angle-tag');
    var velLine = $('#pendulum-vel');
    var velHead = $('#pendulum-vel-head');
    var readout = $('#pendulum-readout');
    var resetBtn = $('#pendulum-reset');
    if (!svg || !bob || !rod) return;

    var PIVOT_X = 190;
    var PIVOT_Y = 44;
    var ROD_LEN = 186;
    var G = 9.81;
    var L_PHYS = 1.0;
    var DAMPING = 0.24;
    var MAX_THETA = (80 * Math.PI) / 180;
    var REST_ANGLE_NORMAL = (28 * Math.PI) / 180;
    var REST_ANGLE_REDUCED = (24 * Math.PI) / 180;

    var theta = prefersReducedMotion() ? REST_ANGLE_REDUCED : REST_ANGLE_NORMAL;
    var omega = 0;
    var dragging = false;
    var rafId = null;
    var lastTs = 0;
    var isVisible = true;
    var prevDragTheta = theta;
    var prevDragTs = 0;
    var dragOmegaEstimate = 0;

    function clamp(v, lo, hi) {
      return v < lo ? lo : v > hi ? hi : v;
    }

    function fmtSigned(val, decimals) {
      var fixed = Math.abs(val).toFixed(decimals);
      if (fixed === (0).toFixed(decimals)) return '+' + fixed;
      return (val < 0 ? '-' : '+') + fixed;
    }

    function draw() {
      var bx = PIVOT_X + ROD_LEN * Math.sin(theta);
      var by = PIVOT_Y + ROD_LEN * Math.cos(theta);

      rod.setAttribute('x2', bx.toFixed(2));
      rod.setAttribute('y2', by.toFixed(2));
      bob.setAttribute('transform', 'translate(' + bx.toFixed(2) + ', ' + by.toFixed(2) + ')');

      var deg = (theta * 180) / Math.PI;
      bob.setAttribute('aria-valuenow', String(Math.round(deg)));

      if (readout) {
        readout.textContent =
          'θ = ' + fmtSigned(deg, 1) + '° · ω = ' + fmtSigned(omega, 2) + ' rad/s';
      }

      /* Displacement arc from equilibrium */
      if (arc) {
        var arcR = 46;
        if (Math.abs(theta) > 0.015) {
          var ax = PIVOT_X + arcR * Math.sin(theta);
          var ay = PIVOT_Y + arcR * Math.cos(theta);
          var sweep = theta > 0 ? 0 : 1;
          arc.setAttribute(
            'd',
            'M ' +
              PIVOT_X +
              ' ' +
              (PIVOT_Y + arcR) +
              ' A ' +
              arcR +
              ' ' +
              arcR +
              ' 0 0 ' +
              sweep +
              ' ' +
              ax.toFixed(2) +
              ' ' +
              ay.toFixed(2)
          );
        } else {
          arc.setAttribute('d', '');
        }
      }

      if (angleTag) {
        if (Math.abs(deg) >= 2) {
          var labelR = 64;
          var midTheta = theta * 0.55;
          var lx = PIVOT_X + labelR * Math.sin(midTheta);
          var ly = PIVOT_Y + labelR * Math.cos(midTheta) + 4;
          angleTag.setAttribute('x', lx.toFixed(1));
          angleTag.setAttribute('y', ly.toFixed(1));
          angleTag.setAttribute('text-anchor', theta >= 0 ? 'start' : 'end');
          angleTag.textContent = fmtSigned(deg, 0) + '°';
          angleTag.setAttribute('opacity', '1');
        } else {
          angleTag.setAttribute('opacity', '0');
        }
      }

      /* Tangential velocity vector arrow */
      if (velLine && velHead) {
        var speed = Math.abs(omega);
        if (!dragging && speed > 0.08) {
          var tx = Math.cos(theta);
          var ty = -Math.sin(theta);
          var dir = omega >= 0 ? 1 : -1;
          var vecLen = Math.min(speed * 22, 64);
          var vx = bx + tx * dir * vecLen;
          var vy = by + ty * dir * vecLen;

          velLine.setAttribute('x1', bx.toFixed(2));
          velLine.setAttribute('y1', by.toFixed(2));
          velLine.setAttribute('x2', vx.toFixed(2));
          velLine.setAttribute('y2', vy.toFixed(2));
          velLine.setAttribute('opacity', '0.9');

          var ux = tx * dir;
          var uy = ty * dir;
          var px = -uy;
          var py = ux;
          var headLen = 7;
          var headW = 4;
          var p1 = vx.toFixed(2) + ',' + vy.toFixed(2);
          var p2 = (vx - ux * headLen + px * headW).toFixed(2) + ',' + (vy - uy * headLen + py * headW).toFixed(2);
          var p3 = (vx - ux * headLen - px * headW).toFixed(2) + ',' + (vy - uy * headLen - py * headW).toFixed(2);
          velHead.setAttribute('points', p1 + ' ' + p2 + ' ' + p3);
          velHead.setAttribute('opacity', '0.9');
        } else {
          velLine.setAttribute('opacity', '0');
          velHead.setAttribute('opacity', '0');
        }
      }
    }

    function isSettled() {
      return Math.abs(theta) < 0.001 && Math.abs(omega) < 0.001;
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick(ts) {
      rafId = null;
      if (!isVisible || dragging) return;

      if (!lastTs) lastTs = ts;
      var dt = Math.min((ts - lastTs) / 1000, 0.032);
      lastTs = ts;

      if (dt > 0) {
        var alpha = -(G / L_PHYS) * Math.sin(theta) - DAMPING * omega;
        omega += alpha * dt;
        theta += omega * dt;
      }

      if (isSettled()) {
        theta = 0;
        omega = 0;
        draw();
        return;
      }

      draw();
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (rafId !== null || dragging || !isVisible || isSettled()) return;
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }

    function clientToSvg(clientX, clientY) {
      if (svg.getScreenCTM) {
        var ctm = svg.getScreenCTM();
        if (ctm) {
          var pt = svg.createSVGPoint();
          pt.x = clientX;
          pt.y = clientY;
          var inv = pt.matrixTransform(ctm.inverse());
          return { x: inv.x, y: inv.y };
        }
      }
      var rect = svg.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / (rect.width || 1)) * 380,
        y: ((clientY - rect.top) / (rect.height || 1)) * 310
      };
    }

    function angleFromPointer(clientX, clientY) {
      var p = clientToSvg(clientX, clientY);
      var dx = p.x - PIVOT_X;
      var dy = p.y - PIVOT_Y;
      var raw = Math.atan2(dx, dy);
      return clamp(raw, -MAX_THETA, MAX_THETA);
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      stopLoop();
      svg.classList.add('is-dragging');
      if (bob.setPointerCapture) {
        try {
          bob.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      }
      theta = angleFromPointer(e.clientX, e.clientY);
      omega = 0;
      prevDragTheta = theta;
      prevDragTs = performance.now();
      dragOmegaEstimate = 0;
      draw();
      e.preventDefault();
    }

    function onPointerMove(e) {
      if (!dragging) return;
      var now = performance.now();
      var nextTheta = angleFromPointer(e.clientX, e.clientY);
      var dt = (now - prevDragTs) / 1000;
      if (dt > 0.004) {
        var inst = (nextTheta - prevDragTheta) / dt;
        dragOmegaEstimate = clamp(dragOmegaEstimate * 0.55 + inst * 0.45, -5, 5);
        prevDragTheta = nextTheta;
        prevDragTs = now;
      }
      theta = nextTheta;
      omega = 0;
      draw();
    }

    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      svg.classList.remove('is-dragging');
      if (bob.releasePointerCapture && bob.hasPointerCapture && bob.hasPointerCapture(e.pointerId)) {
        try {
          bob.releasePointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      }
      /* If the user paused briefly before releasing, release cleanly from rest */
      var sinceMove = performance.now() - prevDragTs;
      omega = sinceMove < 60 ? dragOmegaEstimate * 0.35 : 0;
      startLoop();
    }

    bob.addEventListener('pointerdown', onPointerDown);
    bob.addEventListener('pointermove', onPointerMove);
    bob.addEventListener('pointerup', onPointerUp);
    bob.addEventListener('pointercancel', onPointerUp);

    /* Allow grabbing anywhere on the SVG canvas near the pendulum for effortless touch/mouse drag */
    svg.addEventListener('pointerdown', function (e) {
      if (e.target.closest('#pendulum-bob')) return;
      onPointerDown(e);
    });
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerUp);

    /* Keyboard accessibility on the bob slider */
    bob.addEventListener('keydown', function (e) {
      var step = (8 * Math.PI) / 180;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopLoop();
        theta = clamp(theta - step, -MAX_THETA, MAX_THETA);
        omega = 0;
        draw();
        startLoop();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopLoop();
        theta = clamp(theta + step, -MAX_THETA, MAX_THETA);
        omega = 0;
        draw();
        startLoop();
      } else if (e.key === 'Home' || e.key === '0') {
        e.preventDefault();
        theta = REST_ANGLE_NORMAL;
        omega = 0;
        draw();
        startLoop();
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopLoop();
        theta = prefersReducedMotion() ? REST_ANGLE_REDUCED : REST_ANGLE_NORMAL;
        omega = 0;
        draw();
        if (!prefersReducedMotion()) {
          startLoop();
        }
      });
    }

    draw();

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              if (!prefersReducedMotion() && !isSettled()) {
                startLoop();
              }
            } else {
              stopLoop();
            }
          });
        },
        { threshold: 0.08 }
      );
      io.observe(svg);
    } else if (!prefersReducedMotion()) {
      startLoop();
    }
  }

  function mountBuilds() {
    var root = $('#mount-builds');
    if (!root) return;

    var pop = DATA.builds.pop;
    var strava = DATA.builds.strava;
    var pokedex = DATA.builds.pokedex;
    var physics = DATA.builds.physics;
    var absensi = DATA.builds.absensi;
    var indexRows = DATA.builds.index || [];

    function renderPopVideoSlot() {
      var v = pop.video;
      return (
        '<div class="pop-slot pop-slot-center">' +
        '<div class="device-specimen is-video-specimen">' +
        '<div class="media-video-box">' +
        '<span class="video-live-badge">Screen tour</span>' +
        '<video class="specimen-img auto-video" loop muted playsinline preload="none" poster="' +
        esc(v.poster) +
        '">' +
        '<source src="' +
        esc(v.src) +
        '" type="video/mp4" />' +
        '</video>' +
        '</div>' +
        '<div class="specimen-foot">' +
        '<span class="shot-caption">' +
        esc(v.label) +
        '</span>' +
        '<button type="button" class="inspect-btn" data-lb-project="' +
        esc(pop.id) +
        '" data-lb-index="0" aria-label="Inspect Pop Activity Tracker screens in lightbox">Inspect &#x2922;</button>' +
        '</div>' +
        '</div>' +
        '</div>'
      );
    }

    var popTabsHtml =
      (pop.video
        ? '<button type="button" class="pop-tab is-active" role="tab" aria-selected="true" tabindex="0" data-pop-reel="true">&#9654; Screen tour</button>'
        : '') +
      pop.screenshots
        .map(function (shot, idx) {
          var active = !pop.video && idx === 0;
          return (
            '<button type="button" class="pop-tab' +
            (active ? ' is-active' : '') +
            '" role="tab" aria-selected="' +
            (active ? 'true' : 'false') +
            '" tabindex="' +
            (active ? '0' : '-1') +
            '" data-pop-idx="' +
            idx +
            '">' +
            pad2(idx + 1) +
            ' ' +
            esc(shot.label) +
            '</button>'
          );
        })
        .join('');

    var popHtml =
      '<article class="spread-pop" id="project-pop-activity">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(pop.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(pop.subtitle) +
      '</p>' +
      '</div>' +
      renderBeats(pop.beats) +
      renderRepoProof(pop.repo) +
      '<div class="plate plate-yellow">' +
      '<div class="pop-trio" id="pop-trio">' +
      renderPopSlot(pop, 4, 'pop-slot-left') +
      (pop.video ? renderPopVideoSlot() : renderPopSlot(pop, 0, 'pop-slot-center')) +
      renderPopSlot(pop, 1, 'pop-slot-right') +
      '</div>' +
      '<div class="pop-tabs" role="tablist" aria-label="Pop Activity Tracker screens">' +
      popTabsHtml +
      '</div>' +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 18—22</span>' +
      '<span>Raw iOS captures &amp; 5-screen interface tour · 1179×2564</span>' +
      (pop.video
        ? '<button type="button" class="gif-toggle" id="pop-video-toggle" aria-pressed="false" style="margin-left:auto">&#9654; Play</button>'
        : '') +
      '</div>' +
      '</div>' +
      '</article>';

    var pokedexHtml =
      '<article class="builds-col builds-col-pokedex" id="project-pokedex">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(pokedex.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(pokedex.subtitle) +
      '</p>' +
      '</div>' +
      renderRepoProof(pokedex.repo) +
      '<div class="plate plate-sage">' +
      '<div class="pokedex-trio">' +
      pokedex.screenshots
        .map(function (shot, idx) {
          var isTall = Boolean(shot.tall);
          if (isTall && pokedex.video) {
            return (
              '<div class="device-specimen is-tall is-video-specimen">' +
              '<div class="media-video-box">' +
              '<span class="tall-badge">Scroll preview &updownarrow;</span>' +
              '<video id="pokedex-video" class="specimen-img auto-video" loop muted playsinline preload="none" poster="' +
              esc(shot.src) +
              '">' +
              '<source src="' +
              esc(pokedex.video.src) +
              '" type="video/mp4" />' +
              '</video>' +
              '</div>' +
              '<div class="specimen-foot">' +
              '<span class="shot-caption">' +
              esc(pokedex.video.label) +
              '</span>' +
              '<button type="button" class="inspect-btn" data-lb-project="' +
              esc(pokedex.id) +
              '" data-lb-index="' +
              idx +
              '" aria-label="Inspect Pokédex detail screen in lightbox">Inspect &#x2922;</button>' +
              '</div>' +
              '</div>'
            );
          }
          return (
            '<button type="button" class="device-specimen shot-btn' +
            (isTall ? ' is-tall' : '') +
            '" data-lb-project="' +
            esc(pokedex.id) +
            '" data-lb-index="' +
            idx +
            '" aria-label="Inspect Pokédex — ' +
            esc(shot.caption) +
            '">' +
            (isTall ? '<span class="tall-badge">Full scroll &updownarrow;</span>' : '') +
            '<img class="specimen-img" src="' +
            esc(shot.src) +
            '" alt="' +
            esc(pokedex.title + ' — ' + shot.caption) +
            '" width="' +
            shot.width +
            '" height="' +
            shot.height +
            '" loading="lazy" decoding="async" />' +
            '<span class="shot-caption">' +
            esc(shot.caption) +
            '</span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 23—25</span>' +
      '<span>Raw Android captures &amp; scrollable detail preview · Hive offline storage</span>' +
      (pokedex.video
        ? '<button type="button" class="gif-toggle" id="pokedex-play-toggle" aria-pressed="false" style="margin-left:auto">&#9654; Play</button>'
        : '') +
      '</div>' +
      '</div>' +
      '</article>';

    var physicsHtml =
      '<article class="builds-col builds-col-physics" id="project-physics">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(physics.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(physics.subtitle) +
      '</p>' +
      '</div>' +
      renderRepoProof(physics.repo) +
      '<div class="physics-plate">' +
      '<div class="physics-head">' +
      '<div class="physics-head-meta">' +
      '<span class="physics-title">Damped Pendulum</span>' +
      '<span class="physics-readout" id="pendulum-readout">θ = +28.0° · ω = +0.00 rad/s</span>' +
      '</div>' +
      '<button type="button" class="physics-reset" id="pendulum-reset">Reset</button>' +
      '</div>' +
      '<div class="physics-svg-wrap">' +
      buildPendulumSvg() +
      '</div>' +
      '<p class="physics-hint">Drag the bob and release to swing</p>' +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 26</span>' +
      '<span>Interactive 2D nonlinear pendulum</span>' +
      '</div>' +
      '</div>' +
      '</article>';

    var absShot = absensi.screenshots[0];
    var absensiHtml =
      '<article class="spread-compact" id="project-absensi">' +
      '<div class="square-specimen">' +
      '<button type="button" class="shot-btn square-shot-btn" data-lb-project="' +
      esc(absensi.id) +
      '" data-lb-index="0" aria-label="Inspect Absensi — ' +
      esc(absShot.caption) +
      '">' +
      '<img class="specimen-img" src="' +
      esc(absShot.src) +
      '" alt="' +
      esc(absensi.title + ' — ' + absShot.caption) +
      '" width="' +
      absShot.width +
      '" height="' +
      absShot.height +
      '" loading="lazy" decoding="async" />' +
      '<span class="shot-caption">' +
      esc(absShot.caption) +
      '</span>' +
      '</button>' +
      '</div>' +
      '<div class="compact-copy">' +
      '<h3 class="spread-title">' +
      esc(absensi.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(absensi.subtitle) +
      '</p>' +
      renderRepoProof(absensi.repo) +
      '</div>' +
      '<div class="compact-diagram">' +
      buildGeofenceSvg() +
      '<div class="figure-bar">' +
      '<span class="figure-num">FIG. 27</span>' +
      '<span>50m GPS geofence &amp; reverse geocoding</span>' +
      '</div>' +
      '</div>' +
      '</article>';

    var indexHtml =
      '<div class="index-ledger" aria-label="Additional engineering index">' +
      indexRows
        .map(function (row) {
          var nameHtml = row.url
            ? '<a class="index-link" href="' +
              esc(row.url) +
              '" target="_blank" rel="noopener noreferrer">' +
              esc(row.name) +
              ' &nearr;</a>'
            : '<span class="index-name">' + esc(row.name) + '</span>';
          return (
            '<div class="index-row">' +
            '<span class="index-year">' +
            esc(row.year) +
            '</span>' +
            '<div class="index-main">' +
            nameHtml +
            '<p class="index-desc">' +
            esc(row.desc) +
            '</p>' +
            '</div>' +
            '<span class="index-tag">' +
            esc(row.tag) +
            '</span>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    var stravaHtml = strava
      ? '<article class="spread-flagship" id="project-strava-clone">' +
        '<div class="spread-head">' +
        '<div class="spread-intro">' +
        '<h3 class="spread-title">' +
        esc(strava.title) +
        '</h3>' +
        '<p class="spread-subtitle">' +
        esc(strava.subtitle) +
        '</p>' +
        '</div>' +
        '</div>' +
        renderBeats(strava.beats) +
        '<div class="proof-row">' +
        '<span class="proof-note">' +
        esc(strava.note) +
        '</span>' +
        '</div>' +
        '<div class="plate plate-terracotta" data-reel-plate="strava-clone">' +
        '<div class="campaign-grid-4" data-reel-grid="strava-clone">' +
        strava.screenshots
          .map(function (shot, idx) {
            return (
              '<button type="button" class="device-specimen shot-btn" data-lb-project="' +
              esc(strava.id) +
              '" data-lb-index="' +
              idx +
              '" aria-label="Inspect Strava Clone — ' +
              esc(shot.caption) +
              '">' +
              '<img class="specimen-img" src="' +
              esc(shot.src) +
              '" alt="' +
              esc(strava.title + ' — ' + shot.caption) +
              '" width="' +
              shot.width +
              '" height="' +
              shot.height +
              '" loading="lazy" decoding="async" />' +
              '<span class="shot-caption">' +
              esc(shot.caption) +
              '</span>' +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        (strava.video
          ? '<div class="plate-reel-stage" data-reel-stage="strava-clone" hidden>' +
            '<div class="reel-video-wrap">' +
            '<video class="reel-video is-ios-reel auto-video" loop muted playsinline preload="none" poster="' +
            esc(strava.video.poster) +
            '">' +
            '<source src="' +
            esc(strava.video.src) +
            '" type="video/mp4" />' +
            '</video>' +
            '</div>' +
            '<div class="reel-controls">' +
            '<button type="button" class="gif-toggle" data-video-btn aria-pressed="false">&#9654; Play</button>' +
            '<span class="reel-caption">Strava Clone — ' +
            esc(strava.video.label) +
            '</span>' +
            '</div>' +
            '</div>'
          : '') +
        '<div class="figure-bar">' +
        '<span class="figure-num">FIG. 23—26</span>' +
        '<span class="figure-meta-text" data-reel-meta="strava-clone">iOS 18.2 Simulator captures · 1179×2556</span>' +
        (strava.video
          ? '<button type="button" class="reel-toggle" data-reel-toggle="strava-clone" aria-pressed="false" style="margin-left:auto">&#9654; Screen tour</button>'
          : '') +
        '</div>' +
        '</div>' +
        '</article>'
      : '';

    root.innerHTML =
      popHtml +
      stravaHtml +
      '<div class="pair-builds">' +
      pokedexHtml +
      physicsHtml +
      '</div>' +
      absensiHtml +
      indexHtml;

    /* Wire Strava Clone inline screen tour toggle */
    var stravaPlate = root.querySelector('[data-reel-plate="strava-clone"]');
    if (stravaPlate) {
      var stravaToggle = stravaPlate.querySelector('[data-reel-toggle="strava-clone"]');
      var stravaStage = stravaPlate.querySelector('[data-reel-stage="strava-clone"]');
      var stravaGrid = stravaPlate.querySelector('[data-reel-grid="strava-clone"]');
      var stravaMeta = stravaPlate.querySelector('[data-reel-meta="strava-clone"]');
      var stravaVid = stravaStage ? stravaStage.querySelector('video') : null;
      var stravaPlayBtn = stravaStage ? stravaStage.querySelector('[data-video-btn]') : null;
      if (stravaVid) {
        VideoManager.bindVideoControls(stravaVid, stravaPlayBtn);
        VideoManager.observeVideo(stravaVid);
      }
      if (stravaToggle && stravaStage && stravaGrid) {
        stravaToggle.addEventListener('click', function () {
          var opening = stravaStage.hidden;
          stravaStage.hidden = !opening;
          stravaGrid.hidden = opening;
          if (stravaMeta) stravaMeta.hidden = opening;
          stravaToggle.setAttribute('aria-pressed', String(opening));
          stravaToggle.innerHTML = opening ? '&#10005; Screens' : '&#9654; Screen tour';
          if (stravaVid) {
            if (opening) {
              stravaVid.removeAttribute('data-user-paused');
              stravaVid.currentTime = 0;
              if (!prefersReducedMotion()) {
                stravaVid.play().catch(function () {});
              }
            } else {
              stravaVid.pause();
            }
          }
        });
      }
    }

    /* Wire Pokédex detail scroll video & synced Play/Pause control */
    var pokedexVideo = $('#pokedex-video', root);
    var pokedexPlayBtn = $('#pokedex-play-toggle', root);
    if (pokedexVideo) {
      VideoManager.bindVideoControls(pokedexVideo, pokedexPlayBtn);
      VideoManager.observeVideo(pokedexVideo);
    }

    /* Wire Pop Activity Tracker screen tour + 5-screen trio tabs */
    var popTrio = $('#pop-trio', root);
    var popTabsWrap = $('.pop-tabs', root);
    var popPlayBtn = $('#pop-video-toggle', root);
    if (popTrio && popTabsWrap) {
      var popTabs = $$('.pop-tab', popTabsWrap);
      var popTotal = pop.screenshots.length;
      var popActiveTab = 0;
      var currentPopVideo = $('video', popTrio);

      if (currentPopVideo) {
        VideoManager.bindVideoControls(currentPopVideo, popPlayBtn);
        VideoManager.observeVideo(currentPopVideo);
      } else if (popPlayBtn) {
        popPlayBtn.hidden = true;
      }

      function activatePopTab(tabIdx, focusTab) {
        popActiveTab = ((tabIdx % popTabs.length) + popTabs.length) % popTabs.length;
        var activeEl = popTabs[popActiveTab];
        var isReel = activeEl && activeEl.hasAttribute('data-pop-reel');

        if (currentPopVideo) {
          currentPopVideo.pause();
          VideoManager.unobserveVideo(currentPopVideo);
          if (currentPopVideo._unbindVideoControls) currentPopVideo._unbindVideoControls();
          currentPopVideo = null;
        }

        if (isReel && pop.video) {
          popTrio.innerHTML =
            renderPopSlot(pop, 4, 'pop-slot-left') +
            renderPopVideoSlot() +
            renderPopSlot(pop, 1, 'pop-slot-right');
          if (popPlayBtn) popPlayBtn.hidden = false;
          currentPopVideo = $('video', popTrio);
          if (currentPopVideo) {
            VideoManager.bindVideoControls(currentPopVideo, popPlayBtn);
            VideoManager.observeVideo(currentPopVideo);
            if (!prefersReducedMotion()) {
              currentPopVideo.play().catch(function () {});
            }
          }
        } else {
          if (popPlayBtn) popPlayBtn.hidden = true;
          var screenIdx = parseInt(activeEl.getAttribute('data-pop-idx'), 10) || 0;
          var leftIdx = (screenIdx - 1 + popTotal) % popTotal;
          var rightIdx = (screenIdx + 1) % popTotal;
          popTrio.innerHTML =
            renderPopSlot(pop, leftIdx, 'pop-slot-left') +
            renderPopSlot(pop, screenIdx, 'pop-slot-center') +
            renderPopSlot(pop, rightIdx, 'pop-slot-right');
        }

        popTrio.classList.remove('is-swapping');
        void popTrio.offsetWidth;
        popTrio.classList.add('is-swapping');

        popTabs.forEach(function (tab, i) {
          var on = i === popActiveTab;
          tab.classList.toggle('is-active', on);
          tab.setAttribute('aria-selected', String(on));
          tab.setAttribute('tabindex', on ? '0' : '-1');
        });

        if (focusTab && popTabs[popActiveTab]) {
          popTabs[popActiveTab].focus();
        }
      }

      popTabsWrap.addEventListener('click', function (e) {
        var tab = e.target.closest('.pop-tab');
        if (!tab) return;
        var idx = popTabs.indexOf(tab);
        if (idx >= 0) activatePopTab(idx, false);
      });

      popTabsWrap.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          activatePopTab(popActiveTab + 1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          activatePopTab(popActiveTab - 1, true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activatePopTab(0, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activatePopTab(popTabs.length - 1, true);
        }
      });
    }

    initPendulum();
  }

  /* ========================================================================
     4. GAMES & EXPERIMENTS (#mount-games)
     ======================================================================== */
  function mountGames() {
    var root = $('#mount-games');
    if (!root) return;

    var legenda = DATA.games.legenda;
    var cardgame = DATA.games.cardgame;
    var poster = legenda.screenshots[0];
    var sprite = legenda.screenshots[1];
    var cardShot = cardgame.screenshots[0];

    root.innerHTML =
      '<div class="games-spread">' +
      '<article class="game-col-main" id="project-legenda">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(legenda.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(legenda.subtitle) +
      '</p>' +
      '</div>' +
      renderRepoProof(legenda.repo) +
      '<div class="game-frame">' +
      '<video id="legenda-video" class="game-img game-video is-pixelated auto-video" loop muted playsinline preload="none" poster="' +
      esc(poster.src) +
      '">' +
      '<source src="' +
      esc(legenda.video.src) +
      '" type="video/mp4" />' +
      '</video>' +
      '<button type="button" class="shot-btn game-shot-btn" id="legenda-sprite-btn" data-lb-project="' +
      esc(legenda.id) +
      '" data-lb-index="1" aria-label="Inspect Legenda Lumina — ' +
      esc(sprite.caption) +
      '" hidden>' +
      '<img id="legenda-media-img" class="game-img is-pixelated is-sprite-stage" src="' +
      esc(sprite.src) +
      '" alt="' +
      esc(legenda.title + ' — ' + sprite.caption) +
      '" width="' +
      sprite.width +
      '" height="' +
      sprite.height +
      '" loading="lazy" decoding="async" />' +
      '</button>' +
      '</div>' +
      '<div class="figure-bar">' +
      '<div class="video-controls">' +
      '<button type="button" class="gif-toggle" id="legenda-play-toggle" aria-pressed="false">&#9654; Play</button>' +
      '<button type="button" class="gif-toggle" id="legenda-gif-toggle" aria-pressed="false">4×4 sprite sheet</button>' +
      '<button type="button" class="inspect-btn" id="legenda-inspect-btn" data-lb-project="' +
      esc(legenda.id) +
      '" data-lb-index="0" aria-label="Inspect Legenda Lumina in lightbox">Inspect &#x2922;</button>' +
      '</div>' +
      '<span class="figure-num">FIG. 28—29 · Live Godot 4.7 gameplay</span>' +
      '</div>' +
      '</article>' +
      '<article class="game-col-side" id="project-cardgame">' +
      '<div class="spread-head">' +
      '<h3 class="spread-title">' +
      esc(cardgame.title) +
      '</h3>' +
      '<p class="spread-subtitle">' +
      esc(cardgame.subtitle) +
      '</p>' +
      '</div>' +
      renderRepoProof(cardgame.repo) +
      '<div class="game-frame">' +
      '<video id="cardgame-video" class="game-img game-video auto-video" loop muted playsinline preload="none" poster="' +
      esc(cardShot.src) +
      '">' +
      '<source src="' +
      esc(cardgame.video.src) +
      '" type="video/mp4" />' +
      '</video>' +
      '</div>' +
      '<div class="figure-bar">' +
      '<div class="video-controls">' +
      '<button type="button" class="gif-toggle" id="cardgame-play-toggle" aria-pressed="false">&#9654; Play</button>' +
      '<button type="button" class="inspect-btn" id="cardgame-inspect-btn" data-lb-project="' +
      esc(cardgame.id) +
      '" data-lb-index="0" aria-label="Inspect Turn-Based Card Engine in lightbox">Inspect &#x2922;</button>' +
      '</div>' +
      '<span class="figure-num">FIG. 30—31 · Interface preview</span>' +
      '</div>' +
      '</article>' +
      '</div>';

    var toggleBtn = $('#legenda-gif-toggle', root);
    var playLegendaBtn = $('#legenda-play-toggle', root);
    var playCardBtn = $('#cardgame-play-toggle', root);
    var inspectLegendaBtn = $('#legenda-inspect-btn', root);
    var legendaVideo = $('#legenda-video', root);
    var cardVideo = $('#cardgame-video', root);
    var spriteBtn = $('#legenda-sprite-btn', root);
    var showingSprite = false;

    if (legendaVideo) {
      VideoManager.bindVideoControls(legendaVideo, playLegendaBtn);
      VideoManager.observeVideo(legendaVideo);
    }

    if (cardVideo) {
      VideoManager.bindVideoControls(cardVideo, playCardBtn);
      VideoManager.observeVideo(cardVideo);
    }

    if (toggleBtn && legendaVideo && spriteBtn) {
      toggleBtn.addEventListener('click', function () {
        showingSprite = !showingSprite;
        legendaVideo.hidden = showingSprite;
        spriteBtn.hidden = !showingSprite;
        if (playLegendaBtn) playLegendaBtn.hidden = showingSprite;
        if (inspectLegendaBtn) {
          inspectLegendaBtn.setAttribute('data-lb-index', showingSprite ? '1' : '0');
        }
        if (showingSprite) {
          legendaVideo.pause();
        } else if (!legendaVideo.hasAttribute('data-user-paused') && !prefersReducedMotion()) {
          legendaVideo.play().catch(function () {});
        }
        toggleBtn.setAttribute('aria-pressed', String(showingSprite));
        toggleBtn.textContent = showingSprite ? 'Back to gameplay video' : '4×4 sprite sheet';
      });
    }
  }

  /* ========================================================================
     5. STUDIO LIGHTBOX (<dialog id="lightbox">)
     ======================================================================== */
  function initLightbox() {
    var dialog = $('#lightbox');
    if (!dialog) return;

    var selectEl = $('#lightbox-project-select', dialog);
    var counterEl = $('#lightbox-counter', dialog);
    var captionEl = $('#lightbox-caption', dialog);
    var specEl = $('#lightbox-spec', dialog);
    var extLinkEl = $('#lightbox-ext-link', dialog);
    var filmstripEl = $('#lightbox-filmstrip', dialog);
    var zoomBtn = $('#lightbox-zoom', dialog);
    var stageEl = $('#lightbox-stage', dialog);
    var canvasEl = $('#lightbox-canvas', dialog);
    var imgEl = $('#lightbox-img', dialog);
    var prevBtn = $('#lightbox-prev', dialog);
    var nextBtn = $('#lightbox-next', dialog);
    var closeBtn = $('#lightbox-close, .lightbox-close', dialog);

    var currentProjectId = GALLERY.list[0] ? GALLERY.list[0].id : null;
    var currentIndex = 0;
    var zoomMode = 'fit';
    var lastTrigger = null;
    var savedBodyOverflow = '';
    var savedBodyPaddingRight = '';
    var preloaded = Object.create(null);

    /* Populate project selector */
    if (selectEl) {
      selectEl.innerHTML = GALLERY.list
        .map(function (p) {
          return (
            '<option value="' +
            esc(p.id) +
            '">' +
            esc(p.title + ' (' + p.screenshots.length + ')') +
            '</option>'
          );
        })
        .join('');
    }

    function getActiveProject() {
      return GALLERY.byId[currentProjectId] || GALLERY.list[0] || null;
    }

    function preloadSrc(src) {
      if (!src || preloaded[src]) return;
      preloaded[src] = true;
      var img = new Image();
      img.src = src;
    }

    function setZoom(mode) {
      zoomMode = mode === 'actual' ? 'actual' : 'fit';
      if (stageEl) {
        stageEl.setAttribute('data-zoom', zoomMode);
      }
      if (zoomBtn) {
        var isActual = zoomMode === 'actual';
        zoomBtn.setAttribute('aria-pressed', String(isActual));
        zoomBtn.textContent = isActual ? 'Fit' : '100%';
        zoomBtn.setAttribute(
          'aria-label',
          isActual ? 'Fit image to screen (Z)' : 'Zoom image to 100% (Z)'
        );
      }
      if (canvasEl) {
        if (zoomMode === 'actual') {
          requestAnimationFrame(function () {
            canvasEl.scrollLeft = Math.max(0, (canvasEl.scrollWidth - canvasEl.clientWidth) / 2);
            canvasEl.scrollTop = Math.max(0, (canvasEl.scrollHeight - canvasEl.clientHeight) / 2);
          });
        } else {
          canvasEl.scrollLeft = 0;
          canvasEl.scrollTop = 0;
        }
      }
    }

    function renderFilmstrip(project) {
      if (!filmstripEl || !project) return;
      filmstripEl.innerHTML = project.screenshots
        .map(function (shot, idx) {
          var active = idx === currentIndex;
          return (
            '<button type="button" role="listitem" class="lb-thumb' +
            (active ? ' is-active' : '') +
            '" data-thumb-idx="' +
            idx +
            '" aria-label="View screen ' +
            (idx + 1) +
            ' of ' +
            project.screenshots.length +
            '"' +
            (active ? ' aria-current="true"' : '') +
            '>' +
            '<img src="' +
            esc(shot.src) +
            '" alt=""' +
            (shot.pixelated ? ' class="is-pixelated"' : '') +
            ' loading="lazy" decoding="async" />' +
            '</button>'
          );
        })
        .join('');
    }

    function syncFilmstripSelection() {
      if (!filmstripEl) return;
      $$('.lb-thumb', filmstripEl).forEach(function (thumb, i) {
        var active = i === currentIndex;
        thumb.classList.toggle('is-active', active);
        if (active) {
          thumb.setAttribute('aria-current', 'true');
          if (thumb.scrollIntoView) {
            thumb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        } else {
          thumb.removeAttribute('aria-current');
        }
      });
    }

    function renderShot(rebuildStrip) {
      var project = getActiveProject();
      if (!project || !project.screenshots.length) return;
      var total = project.screenshots.length;
      currentIndex = ((currentIndex % total) + total) % total;
      var shot = project.screenshots[currentIndex];

      setZoom('fit');

      if (selectEl && selectEl.value !== project.id) {
        selectEl.value = project.id;
      }

      if (counterEl) {
        counterEl.textContent = pad2(currentIndex + 1) + ' / ' + pad2(total);
      }

      if (captionEl) {
        captionEl.textContent = shot.caption || project.title;
      }

      if (specEl) {
        specEl.textContent = formatShotSpec(project.id, shot);
      }

      if (extLinkEl) {
        if (project.extUrl) {
          extLinkEl.href = project.extUrl;
          extLinkEl.textContent = project.extLabel || 'Open ↗';
          extLinkEl.hidden = false;
        } else {
          extLinkEl.hidden = true;
        }
      }

      if (imgEl) {
        imgEl.src = shot.src;
        imgEl.alt = project.title + ' — ' + shot.caption;
        if (shot.width) imgEl.width = shot.width;
        if (shot.height) imgEl.height = shot.height;
        imgEl.classList.toggle('is-pixelated', Boolean(shot.pixelated));
        imgEl.style.imageRendering = shot.pixelated ? 'pixelated' : '';
      }

      if (prevBtn) prevBtn.disabled = total <= 1;
      if (nextBtn) nextBtn.disabled = total <= 1;

      if (rebuildStrip) {
        renderFilmstrip(project);
      } else {
        syncFilmstripSelection();
      }

      /* Preload adjacent screenshots in the current project */
      if (total > 1) {
        preloadSrc(project.screenshots[(currentIndex + 1) % total].src);
        preloadSrc(project.screenshots[(currentIndex - 1 + total) % total].src);
      }
    }

    function openLightbox(projectId, shotIndex, triggerEl) {
      var project = GALLERY.byId[projectId];
      if (!project || !project.screenshots.length) return;

      lastTrigger = triggerEl || document.activeElement;
      currentProjectId = project.id;
      currentIndex = parseInt(shotIndex, 10) || 0;

      renderShot(true);

      var sbw = window.innerWidth - document.documentElement.clientWidth;
      savedBodyOverflow = document.body.style.overflow;
      savedBodyPaddingRight = document.body.style.paddingRight;
      document.body.style.overflow = 'hidden';
      if (sbw > 0) {
        document.body.style.paddingRight = sbw + 'px';
      }

      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
        dialog.hidden = false;
      }

      if (closeBtn && closeBtn.focus) {
        closeBtn.focus();
      }
    }

    function closeLightbox() {
      if (typeof dialog.close === 'function') {
        if (dialog.open) dialog.close();
      } else {
        dialog.removeAttribute('open');
        dialog.hidden = true;
        onDialogClosed();
      }
    }

    function onDialogClosed() {
      document.body.style.overflow = savedBodyOverflow;
      document.body.style.paddingRight = savedBodyPaddingRight;
      setZoom('fit');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }

    dialog.addEventListener('close', onDialogClosed);

    /* Backdrop click outside .lightbox-shell closes dialog */
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || !e.target.closest('.lightbox-shell')) {
        closeLightbox();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        currentIndex -= 1;
        renderShot(false);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        currentIndex += 1;
        renderShot(false);
      });
    }

    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        setZoom(zoomMode === 'fit' ? 'actual' : 'fit');
      });
    }

    if (selectEl) {
      selectEl.addEventListener('change', function () {
        if (GALLERY.byId[selectEl.value]) {
          currentProjectId = selectEl.value;
          currentIndex = 0;
          renderShot(true);
        }
      });
    }

    if (filmstripEl) {
      filmstripEl.addEventListener('click', function (e) {
        var thumb = e.target.closest('.lb-thumb[data-thumb-idx]');
        if (!thumb) return;
        currentIndex = parseInt(thumb.getAttribute('data-thumb-idx'), 10) || 0;
        renderShot(false);
      });
    }

    /* Drag-to-pan on #lightbox-canvas when zoomed + click-without-drag zoom toggle on #lightbox-img */
    if (canvasEl && imgEl) {
      var panActive = false;
      var panMoved = false;
      var panStartX = 0;
      var panStartY = 0;
      var panScrollLeft = 0;
      var panScrollTop = 0;
      var suppressNextClick = false;

      canvasEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        panStartX = e.clientX;
        panStartY = e.clientY;
        panMoved = false;
        if (zoomMode === 'actual') {
          panActive = true;
          panScrollLeft = canvasEl.scrollLeft;
          panScrollTop = canvasEl.scrollTop;
          canvasEl.classList.add('is-panning');
          if (canvasEl.setPointerCapture) {
            try {
              canvasEl.setPointerCapture(e.pointerId);
            } catch (err) {
              /* ignore */
            }
          }
          e.preventDefault();
        }
      });

      canvasEl.addEventListener('pointermove', function (e) {
        if (!panActive) return;
        var dx = e.clientX - panStartX;
        var dy = e.clientY - panStartY;
        if (Math.hypot(dx, dy) > 5) {
          panMoved = true;
        }
        canvasEl.scrollLeft = panScrollLeft - dx;
        canvasEl.scrollTop = panScrollTop - dy;
      });

      function endPan(e) {
        if (!panActive) return;
        panActive = false;
        canvasEl.classList.remove('is-panning');
        if (
          canvasEl.releasePointerCapture &&
          canvasEl.hasPointerCapture &&
          canvasEl.hasPointerCapture(e.pointerId)
        ) {
          try {
            canvasEl.releasePointerCapture(e.pointerId);
          } catch (err) {
            /* ignore */
          }
        }
        if (panMoved) {
          suppressNextClick = true;
          setTimeout(function () {
            suppressNextClick = false;
          }, 0);
        }
      }

      canvasEl.addEventListener('pointerup', endPan);
      canvasEl.addEventListener('pointercancel', endPan);

      imgEl.addEventListener('click', function () {
        if (suppressNextClick) return;
        setZoom(zoomMode === 'fit' ? 'actual' : 'fit');
      });
    }

    /* Zoom-aware touch swipe on #lightbox-stage */
    if (stageEl) {
      var touchStartX = 0;
      var touchStartY = 0;
      var touchTracking = false;

      stageEl.addEventListener(
        'touchstart',
        function (e) {
          if (zoomMode !== 'fit' || e.touches.length !== 1) {
            touchTracking = false;
            return;
          }
          touchTracking = true;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );

      stageEl.addEventListener(
        'touchend',
        function (e) {
          if (!touchTracking || zoomMode !== 'fit' || !e.changedTouches.length) return;
          touchTracking = false;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          var absX = Math.abs(dx);
          var absY = Math.abs(dy);

          if (absX > 48 && absX > absY * 1.25) {
            currentIndex += dx < 0 ? 1 : -1;
            renderShot(false);
          } else if (dy > 85 && dy > absX * 1.4) {
            closeLightbox();
          }
        },
        { passive: true }
      );
    }

    /* Keyboard shortcuts while dialog is open */
    dialog.addEventListener('keydown', function (e) {
      if (!dialog.open) return;
      var tag = e.target && e.target.tagName;
      var inSelect = tag === 'SELECT';

      if (e.key === 'ArrowLeft' && !inSelect) {
        e.preventDefault();
        currentIndex -= 1;
        renderShot(false);
      } else if (e.key === 'ArrowRight' && !inSelect) {
        e.preventDefault();
        currentIndex += 1;
        renderShot(false);
      } else if (e.key === 'Home' && !inSelect) {
        e.preventDefault();
        currentIndex = 0;
        renderShot(false);
      } else if (e.key === 'End' && !inSelect) {
        e.preventDefault();
        var proj = getActiveProject();
        if (proj) {
          currentIndex = proj.screenshots.length - 1;
          renderShot(false);
        }
      } else if ((e.key === 'z' || e.key === 'Z') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setZoom(zoomMode === 'fit' ? 'actual' : 'fit');
      } else if (/^[1-9]$/.test(e.key) && !inSelect && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var targetIdx = parseInt(e.key, 10) - 1;
        var activeProj = getActiveProject();
        if (activeProj && targetIdx < activeProj.screenshots.length) {
          e.preventDefault();
          currentIndex = targetIdx;
          renderShot(false);
        }
      }
    });

    /* Global click delegation for all gallery triggers */
    document.addEventListener('click', function (e) {
      if (e.target.closest('video')) return;
      var trigger = e.target.closest('[data-lb-project][data-lb-index]');
      if (!trigger) return;
      var pid = trigger.getAttribute('data-lb-project');
      var idx = parseInt(trigger.getAttribute('data-lb-index'), 10) || 0;
      openLightbox(pid, idx, trigger);
    });
  }

  /* ========================================================================
     6. THEME TOGGLE & COPY EMAIL TOAST
     ======================================================================== */
  function initTheme() {
    var root = document.documentElement;
    var btn = $('#theme-toggle');
    var metaTheme = $('#meta-theme-color');

    function applyTheme(theme, suppressTransitions) {
      if (suppressTransitions) {
        root.classList.add('theme-switching');
      }

      root.setAttribute('data-theme', theme);

      if (metaTheme) {
        metaTheme.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.light);
      }

      if (btn) {
        var isDark = theme === 'dark';
        btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('aria-pressed', String(isDark));
        var labelEl = $('.theme-label', btn);
        if (labelEl) {
          labelEl.textContent = isDark ? 'Light' : 'Dark';
        } else if (!btn.children.length) {
          btn.textContent = isDark ? 'Light' : 'Dark';
        }
      }

      if (suppressTransitions) {
        requestAnimationFrame(function () {
          root.classList.remove('theme-switching');
        });
      }
    }

    var initial = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(initial, false);

    if (btn) {
      btn.addEventListener('click', function () {
        var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (err) {
          /* ignore storage errors */
        }
      });
    }
  }

  function initCopyEmail() {
    var email = DATA.email || 'herlambangkurniawan321@gmail.com';
    var toast = $('#toast');
    var toastTimer = null;

    function showToast() {
      if (!toast) return;
      toast.textContent = 'Email copied — ' + email;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toast.classList.remove('show');
      }, 2400);
    }

    function copyFallback() {
      var ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (err) {
        /* ignore */
      }
      document.body.removeChild(ta);
      showToast();
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-copy-email], #copy-email-btn');
      if (!trigger) return;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(email).then(showToast, copyFallback);
      } else {
        copyFallback();
      }
    });
  }

  /* ========================================================================
     COVER INTERACTIVE SHOWCASE (4 MATCHED-PAIR SLIDES + EXPLICIT CONTROLS)
     ======================================================================== */
  function initCoverShowcase() {
    var plate = $('#cover-plate');
    var specimens = $('#cover-specimens');
    var figA = $('#cover-fig-a');
    var figB = $('#cover-fig-b');
    var imgA = $('#cover-img-a');
    var imgB = $('#cover-img-b');
    var capA = $('#cover-cap-a');
    var capB = $('#cover-cap-b');
    var labelEl = $('#cover-plate-label');
    var prevBtn = $('#cover-prev');
    var pauseBtn = $('#cover-pause');
    var nextBtn = $('#cover-next');
    if (!plate || !specimens || !imgA || !imgB) return;

    var slides = [
      {
        href: '#project-dokfin',
        a: {
          src: 'assets/screenshots/dokfin/screen_01.webp',
          w: 720,
          h: 1280,
          alt: 'Dokfin financial overview mobile interface',
          code: 'FIG. 01',
          text: 'Dokfin · Overview'
        },
        b: {
          src: 'assets/screenshots/dokfin/screen_02.webp',
          w: 720,
          h: 1280,
          alt: 'Dokfin multi-account bank balances & AI summary',
          code: 'FIG. 02',
          text: 'Dokfin · Multi-Bank'
        }
      },
      {
        href: '#project-dokpos',
        a: {
          src: 'assets/screenshots/dokpos/screen_01.webp',
          w: 720,
          h: 1280,
          alt: 'Dokfin POS product catalog & cashier register',
          code: 'FIG. 01',
          text: 'Dokpos · Cashier'
        },
        b: {
          src: 'assets/screenshots/dokpos/screen_02.webp',
          w: 720,
          h: 1280,
          alt: 'Dokfin POS daily sales dashboard & payment breakdown',
          code: 'FIG. 02',
          text: 'Dokpos · Sales'
        }
      },
      {
        href: '#project-fiberstreamku',
        a: {
          src: 'assets/screenshots/fiberstreamku/screen_01.webp',
          w: 720,
          h: 1280,
          alt: 'Fiberstreamku subscriber dashboard & live support',
          code: 'FIG. 01',
          text: 'Fiberstreamku · Home'
        },
        b: {
          src: 'assets/screenshots/fiberstreamku/screen_02.webp',
          w: 720,
          h: 1280,
          alt: 'Fiberstreamku Service ID status & Wi-Fi diagnostics',
          code: 'FIG. 02',
          text: 'Fiberstreamku · Wi-Fi'
        }
      },
      {
        href: '#project-pop-activity',
        a: {
          src: 'assets/screenshots/pop-activity-ios/01_tasks.png',
          w: 1179,
          h: 2564,
          alt: 'Pop Activity Tracker native iOS tasks interface',
          code: 'FIG. 01',
          text: 'Pop iOS · Tasks'
        },
        b: {
          src: 'assets/screenshots/pop-activity-ios/04_focus.png',
          w: 1179,
          h: 2564,
          alt: 'Pop Activity Tracker Pomodoro focus & app shielding',
          code: 'FIG. 02',
          text: 'Pop iOS · Focus'
        }
      }
    ];

    /* Warm cache for zero-flash transitions */
    setTimeout(function () {
      slides.slice(1).forEach(function (s) {
        var pa = new Image();
        pa.src = s.a.src;
        var pb = new Image();
        pb.src = s.b.src;
      });
    }, 600);

    var activeIdx = 0;
    var timer = null;
    var swapTimer = null;
    var userPaused = prefersReducedMotion();
    var hoverPaused = false;
    var focusPaused = false;
    var DURATION = 5000;

    function updateLabel() {
      if (labelEl) {
        labelEl.textContent =
          'SELECTED WORK · ' + pad2(activeIdx + 1) + ' / ' + pad2(slides.length);
      }
    }

    function syncPauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute(
        'aria-label',
        userPaused ? 'Resume cover showcase' : 'Pause cover showcase'
      );
      var iconEl = pauseBtn.querySelector('[aria-hidden="true"]');
      var symbol = userPaused ? '\u25B6' : '\u275A\u275A';
      if (iconEl) {
        iconEl.textContent = symbol;
      } else {
        pauseBtn.textContent = symbol;
      }
    }

    function applySlide(idx, animate) {
      var nextIdx = ((idx % slides.length) + slides.length) % slides.length;
      var slide = slides[nextIdx];
      if (!slide) return;
      activeIdx = nextIdx;
      updateLabel();

      function commitDom() {
        if (figA) figA.setAttribute('href', slide.href);
        if (figB) figB.setAttribute('href', slide.href);
        imgA.src = slide.a.src;
        imgA.width = slide.a.w;
        imgA.height = slide.a.h;
        imgA.alt = slide.a.alt;
        imgB.src = slide.b.src;
        imgB.width = slide.b.w;
        imgB.height = slide.b.h;
        imgB.alt = slide.b.alt;
        if (capA) {
          capA.innerHTML =
            '<span class="fig-code">' + esc(slide.a.code) + '</span> ' + esc(slide.a.text);
        }
        if (capB) {
          capB.innerHTML =
            '<span class="fig-code">' + esc(slide.b.code) + '</span> ' + esc(slide.b.text);
        }
      }

      if (!animate || prefersReducedMotion()) {
        commitDom();
        return;
      }

      clearTimeout(swapTimer);
      specimens.classList.remove('is-in');
      specimens.classList.add('is-out');
      swapTimer = setTimeout(function () {
        commitDom();
        specimens.classList.remove('is-out');
        void specimens.offsetWidth;
        specimens.classList.add('is-in');
      }, 175);
    }

    function scheduleNext() {
      clearTimeout(timer);
      if (userPaused || hoverPaused || focusPaused || document.hidden) return;
      timer = setTimeout(function () {
        applySlide(activeIdx + 1, true);
        scheduleNext();
      }, DURATION);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        applySlide(activeIdx - 1, true);
        scheduleNext();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        applySlide(activeIdx + 1, true);
        scheduleNext();
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        syncPauseButton();
        if (userPaused) {
          clearTimeout(timer);
        } else {
          focusPaused = false;
          scheduleNext();
        }
      });
    }

    plate.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      hoverPaused = true;
      clearTimeout(timer);
    });

    plate.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      hoverPaused = false;
      scheduleNext();
    });

    plate.addEventListener('focusin', function () {
      focusPaused = true;
      clearTimeout(timer);
    });

    plate.addEventListener('focusout', function (e) {
      if (plate.contains(e.relatedTarget)) return;
      focusPaused = false;
      scheduleNext();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearTimeout(timer);
      } else {
        scheduleNext();
      }
    });

    updateLabel();
    syncPauseButton();
    scheduleNext();
  }

  /* ========================================================================
     SCROLL PROGRESS HAIRLINE & BIDIRECTIONAL TEXT ENTRANCE / EXIT
     ======================================================================== */
  function initTextMotion() {
    if (prefersReducedMotion() || typeof IntersectionObserver !== 'function') return;

    var textSelectors = [
      '.cover-copy',
      '.chapter-rule',
      '.chapter-headline',
      '.spread-head',
      '.beat-item',
      '.eng-copy',
      '.compact-copy',
      '.index-row',
      '.chron-row',
      '.stack-row',
      '.contact-finale'
    ];

    var mediaSelectors = [
      '.cover-plate',
      '.campaign-grid-4 > *',
      '.campaign-grid-2 > *',
      '.pop-trio > *',
      '.pokedex-trio > *',
      '.square-specimen',
      '.compact-diagram',
      '.diagram-plate',
      '.trace-widget',
      '.physics-plate',
      '.game-frame'
    ];

    var textNodes = $$(textSelectors.join(', '));
    var mediaNodes = $$(mediaSelectors.join(', '));
    var allNodes = textNodes.concat(mediaNodes);
    if (!allNodes.length) return;

    /* Assign subtle micro-stagger to sibling list items */
    $$('.beat-list, .chronology-list, .stack-ledger, .index-ledger').forEach(function (list) {
      $$('.beat-item, .chron-row, .stack-row, .index-row', list).forEach(function (item, idx) {
        item.style.setProperty('--text-stagger', String(Math.min(idx, 4)));
      });
    });

    /* Assign smooth cascade stagger across side-by-side screenshots */
    $$('.campaign-grid-4, .campaign-grid-2, .pop-trio, .pokedex-trio').forEach(function (group) {
      Array.prototype.slice.call(group.children).forEach(function (item, idx) {
        item.style.setProperty('--media-stagger', String(Math.min(idx, 4)));
      });
    });

    /* Smooth decode fade-in for images not yet loaded from cache */
    $$('img').forEach(function (img) {
      if (img.id === 'lightbox-img' || img.complete) return;
      img.classList.add('img-decoding');
      var done = function () {
        img.classList.add('is-loaded');
      };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });

    document.documentElement.classList.add('text-motion-ready');
    var vh = window.innerHeight || 900;

    textNodes.forEach(function (el) {
      el.classList.add('text-motion');
    });
    mediaNodes.forEach(function (el) {
      el.classList.add('media-motion');
    });

    allNodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.98 && rect.bottom > 0) {
        el.classList.add('is-enter');
      } else if (rect.bottom <= 0) {
        el.classList.add('is-exit-up');
      } else {
        el.classList.add('is-exit-down');
      }
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target;
          if (entry.isIntersecting) {
            el.classList.remove('is-exit-up', 'is-exit-down');
            el.classList.add('is-enter');
          } else {
            el.classList.remove('is-enter');
            if (entry.boundingClientRect.top < 0) {
              el.classList.remove('is-exit-down');
              el.classList.add('is-exit-up');
            } else {
              el.classList.remove('is-exit-up');
              el.classList.add('is-exit-down');
            }
          }
        });
      },
      { threshold: 0.06, rootMargin: '-16px 0px -20px 0px' }
    );

    allNodes.forEach(function (el) {
      io.observe(el);
    });
  }

  function initScrollMotion() {
    var progressBar = $('#scroll-progress');
    if (progressBar) {
      var scrollRaf = 0;
      function updateProgress() {
        scrollRaf = 0;
        var doc = document.documentElement;
        var max = Math.max(1, doc.scrollHeight - window.innerHeight);
        var pct = Math.min(1, Math.max(0, window.scrollY / max));
        progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
      }
      window.addEventListener(
        'scroll',
        function () {
          if (!scrollRaf) scrollRaf = requestAnimationFrame(updateProgress);
        },
        { passive: true }
      );
      updateProgress();
    }

    initTextMotion();
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  initTheme();
  initCoverShowcase();
  mountProduction();
  mountEngineering();
  mountBuilds();
  mountGames();
  initLightbox();
  initCopyEmail();
  initScrollMotion();
})();
