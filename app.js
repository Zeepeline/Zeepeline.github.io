/* ==========================================================================
   Portfolio interactivity — zero dependencies, vanilla ES6.
   Reads window.PORTFOLIO_PROJECTS (data/projects.js).
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL = 'herlambangkurniawan321@gmail.com';
  var THEME_KEY = 'portfolio-theme';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  /* ---- Flat list of every real screenshot (drives gallery + lightbox) ---- */
  var gallery = [];
  projects.forEach(function (p) {
    (p.screenshots || []).forEach(function (s, i) {
      gallery.push({
        projectId: p.id,
        projectIndexInProject: i,
        title: p.title,
        short: p.short || p.title,
        badge: p.badge || '',
        repo: p.repo || p.storeUrl || null,
        repoLabel: p.repo ? 'GitHub Repo' : (p.storeLabel || 'Google Play'),
        featured: s.featured !== false,
        src: s.src,
        caption: s.caption || p.title,
        orientation: s.orientation || p.orientation || 'landscape'
      });
    });
  });

  function galleryIndexOf(projectId, shotIndex) {
    for (var i = 0; i < gallery.length; i++) {
      if (gallery[i].projectId === projectId && gallery[i].projectIndexInProject === shotIndex) return i;
    }
    return -1;
  }

  /* ======================================================================
     Theme toggle
     ====================================================================== */
  function initTheme() {
    var btn = $('#theme-toggle');
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* storage blocked */ }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var current = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');

    function apply(theme) {
      current = theme;
      root.setAttribute('data-theme', theme);
      if (!btn) return;
      var isDark = theme === 'dark';
      var label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(isDark));
      var icon = $('.theme-icon', btn);
      var text = $('.theme-label', btn);
      if (icon) icon.textContent = isDark ? '☀️' : '🌙';
      if (text) text.textContent = isDark ? 'Light' : 'Dark';
      // Plain button with no dedicated child nodes and no inline SVG: write the icon directly.
      if (!icon && !text && !btn.querySelector('svg')) btn.textContent = isDark ? '☀️' : '🌙';
    }

    apply(current);
    if (btn) {
      btn.addEventListener('click', function () {
        var next = current === 'dark' ? 'light' : 'dark';
        apply(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
      });
    }
  }

  /* ======================================================================
     Shared render helpers
     ====================================================================== */
  function frameMarkup(orientation, imgHtml) {
    if (orientation === 'portrait') {
      return '<div class="device-frame"><div class="device-notch" aria-hidden="true"></div>' + imgHtml + '</div>';
    }
    return '<div class="browser-frame"><div class="browser-bar" aria-hidden="true">' +
      '<span class="browser-dot"></span><span class="browser-dot"></span><span class="browser-dot"></span></div>' +
      imgHtml + '</div>';
  }

  function imgMarkup(src, alt, extraAttrs) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" decoding="async"' + (extraAttrs || '') + '>';
  }

  // Remove broken images gracefully so the layout never shows a broken-image icon.
  function guardImages(root) {
    $$('img', root).forEach(function (img) {
      img.addEventListener('error', function () {
        var host = img.closest('.gallery-item');
        if (host) host.hidden = true;
        else img.style.visibility = 'hidden';
      }, { once: true });
    });
  }

  /* ======================================================================
     Screenshot gallery
     ====================================================================== */
  function renderGallery() {
    var grid = $('#screenshot-gallery-grid');
    if (!grid) return;
    if (!gallery.length) {
      grid.innerHTML = '<p class="empty-state">Screenshots coming soon.</p>';
      return;
    }
    grid.innerHTML = gallery.map(function (g, i) {
      if (!g.featured) return '';
      var cls = g.orientation === 'portrait' ? 'is-portrait' : 'is-landscape';
      return '<figure class="gallery-item ' + cls + '" data-index="' + i + '" tabindex="0" role="button" ' +
        'aria-label="Open screenshot: ' + esc(g.caption) + '">' +
        frameMarkup(g.orientation, imgMarkup(g.src, g.caption + ' — ' + g.title)) +
        '<figcaption class="gallery-meta">' +
        '<span class="gallery-badge">' + esc(g.short) + '</span>' +
        '<span class="gallery-caption">' + esc(g.caption) + '</span>' +
        '</figcaption></figure>';
    }).join('');
    guardImages(grid);

    function open(target) {
      var item = target.closest('.gallery-item');
      if (item) openLightbox(parseInt(item.getAttribute('data-index'), 10), item);
    }
    grid.addEventListener('click', function (e) { open(e.target); });
    grid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.classList && e.target.classList.contains('gallery-item')) {
          e.preventDefault();
          open(e.target);
        }
      }
    });
  }

  /* ======================================================================
     Projects grid + filters
     ====================================================================== */
  function cardMarkup(p) {
    var shots = p.screenshots || [];
    var hasShots = shots.length > 0;
    var orientation = p.orientation || 'landscape';

    var media;
    if (hasShots) {
      var first = shots[0];
      media = '<div class="project-media is-' + esc(first.orientation || orientation) + '" data-active="0" ' +
        'role="button" tabindex="0" aria-label="Open ' + esc(p.title) + ' screenshot in lightbox">' +
        frameMarkup(first.orientation || orientation,
          imgMarkup(first.src, first.caption || p.title, ' class="project-img"')) +
        '</div>';
    } else if (p.archSvg) {
      media = '<div class="project-media has-diagram"><div class="arch-diagram">' + p.archSvg + '</div></div>';
    } else {
      media = '<div class="project-media"></div>';
    }

    var thumbs = '';
    if (shots.length > 1) {
      thumbs = '<div class="project-thumbs" role="tablist" aria-label="' + esc(p.title) + ' screenshots">' +
        shots.map(function (s, i) {
          return '<button type="button" class="thumb-btn' + (i === 0 ? ' active' : '') + '" data-shot="' + i + '" ' +
            'aria-label="' + esc(s.caption || 'Screenshot ' + (i + 1)) + '" title="' + esc(s.caption || '') + '">' +
            '<img src="' + esc(s.src) + '" alt="" loading="lazy" decoding="async"></button>';
        }).join('') + '</div>';
    }

    var tags = (p.stack || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
    var highlights = (p.highlights || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');

    var actions = '';
    if (p.storeUrl) {
      actions += '<a class="btn-sm btn-outline" href="' + esc(p.storeUrl) + '" target="_blank" rel="noopener noreferrer">' +
        esc(p.storeLabel || 'Google Play ↗') + '</a>';
    }
    if (p.repo) {
      actions += '<a class="btn-sm btn-outline" href="' + esc(p.repo) + '" target="_blank" rel="noopener noreferrer">' +
        'GitHub Repo ↗</a>';
    }
    if (hasShots) {
      actions += '<button type="button" class="btn-sm btn-zoom" data-action="zoom">View Screenshots</button>';
    }
    if (!p.repo && !p.storeUrl && p.note) {
      actions += '<span class="project-note">' + esc(p.note) + '</span>';
    }

    return '<article class="project-card" data-id="' + esc(p.id) + '" data-categories="' + esc((p.categories || []).join(' ')) + '">' +
      media + thumbs +
      '<div class="project-body">' +
      '<div class="project-header"><h3 class="project-title">' + esc(p.title) + '</h3>' +
      '<span class="project-category">' + esc(p.badge || p.category || '') + '</span></div>' +
      '<p class="project-desc">' + esc(p.description || '') + '</p>' +
      (highlights ? '<ul class="project-highlights">' + highlights + '</ul>' : '') +
      '<div class="project-tags">' + tags + '</div>' +
      (actions ? '<div class="project-actions">' + actions + '</div>' : '') +
      '</div></article>';
  }

  function setActiveShot(card, project, idx) {
    var shot = project.screenshots[idx];
    if (!shot) return;
    var media = $('.project-media', card);
    var img = $('.project-img', media);
    media.setAttribute('data-active', String(idx));
    $$('.thumb-btn', card).forEach(function (b, i) {
      var on = i === idx;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (!img) return;
    // Smooth swap: fade out, swap src once loaded, fade in.
    img.style.transition = 'opacity .18s ease';
    img.style.opacity = '0';
    var pre = new Image();
    var done = function () {
      img.src = shot.src;
      img.alt = shot.caption || project.title;
      requestAnimationFrame(function () { img.style.opacity = '1'; });
    };
    pre.onload = done;
    pre.onerror = done;
    pre.src = shot.src;

    // Switch frame type if the new screenshot has a different orientation.
    var orient = shot.orientation || project.orientation;
    var isPortrait = !!$('.device-frame', media);
    if ((orient === 'portrait') !== isPortrait) {
      media.className = 'project-media is-' + orient;
      var holder = document.createElement('div');
      holder.innerHTML = frameMarkup(orient, '');
      var newFrame = holder.firstChild;
      var oldFrame = $('.device-frame, .browser-frame', media);
      newFrame.appendChild(img);
      media.replaceChild(newFrame, oldFrame);
    }
  }

  function renderProjects(filter) {
    var grid = $('#projects-grid');
    if (!grid) return;
    var list = projects.filter(function (p) {
      return filter === 'all' || (p.categories || []).indexOf(filter) !== -1;
    });
    if (!list.length) {
      grid.innerHTML = '<p class="empty-state">No projects in this category yet.</p>';
      return;
    }
    grid.innerHTML = list.map(cardMarkup).join('');
    guardImages(grid);
  }

  function initProjects() {
    var grid = $('#projects-grid');
    if (!grid) return;
    var bar = $('#filter-bar');
    var current = 'all';
    renderProjects(current);

    if (bar) {
      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn[data-filter]');
        if (!btn) return;
        current = btn.getAttribute('data-filter') || 'all';
        $$('.filter-btn', bar).forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        renderProjects(current);
      });
    }

    function projectOf(el) {
      var card = el.closest('.project-card');
      if (!card) return null;
      var id = card.getAttribute('data-id');
      for (var i = 0; i < projects.length; i++) if (projects[i].id === id) return { card: card, project: projects[i] };
      return null;
    }

    grid.addEventListener('click', function (e) {
      var ctx = projectOf(e.target);
      if (!ctx) return;

      var thumb = e.target.closest('.thumb-btn');
      if (thumb) {
        setActiveShot(ctx.card, ctx.project, parseInt(thumb.getAttribute('data-shot'), 10));
        return;
      }
      var activeIdx = parseInt($('.project-media', ctx.card).getAttribute('data-active') || '0', 10);
      if (e.target.closest('[data-action="zoom"]') || e.target.closest('.project-media[role="button"]')) {
        var gi = galleryIndexOf(ctx.project.id, activeIdx);
        if (gi >= 0) openLightbox(gi, e.target.closest('button, .project-media'));
      }
    });

    grid.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.project-media[role="button"]')) {
        e.preventDefault();
        e.target.click();
      }
    });
  }

  /* ======================================================================
     Lightbox
     ====================================================================== */
  var lb = {};
  var lbIndex = 0;
  var lastFocus = null;

  function initLightbox() {
    lb.root = $('#lightbox');
    if (!lb.root) return;
    lb.img = $('#lightbox-img');
    lb.title = $('#lightbox-title');
    lb.caption = $('#lightbox-caption');
    lb.counter = $('#lightbox-counter');
    lb.repo = $('#lightbox-repo-link');
    lb.prev = $('#lightbox-prev');
    lb.next = $('#lightbox-next');

    if (lb.prev) lb.prev.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(-1); });
    if (lb.next) lb.next.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(1); });
    $$('.lightbox-close', lb.root).forEach(function (b) { b.addEventListener('click', closeLightbox); });
    var backdrop = $('.lightbox-backdrop', lb.root);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', function (e) {
      if (!isLightboxOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    });

    // Basic swipe support on touch devices.
    var startX = null;
    lb.root.addEventListener('touchstart', function (e) { startX = e.changedTouches[0].clientX; }, { passive: true });
    lb.root.addEventListener('touchend', function (e) {
      if (startX == null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? -1 : 1);
    }, { passive: true });
  }

  function isLightboxOpen() {
    return !!lb.root && lb.root.classList.contains('open') && !lb.root.hidden;
  }

  function renderLightbox() {
    var g = gallery[lbIndex];
    if (!g) return;
    if (lb.img) {
      lb.img.src = g.src;
      lb.img.alt = g.caption + ' — ' + g.title;
    }
    if (lb.title) lb.title.textContent = g.title;
    if (lb.caption) lb.caption.textContent = g.caption;
    if (lb.counter) lb.counter.textContent = (lbIndex + 1) + ' / ' + gallery.length;
    if (lb.repo) {
      if (g.repo) {
        lb.repo.href = g.repo;
        lb.repo.hidden = false;
        lb.repo.style.display = '';
      } else {
        lb.repo.removeAttribute('href');
        lb.repo.hidden = true;
        lb.repo.style.display = 'none';
      }
    }
    var single = gallery.length < 2;
    if (lb.prev) lb.prev.hidden = single;
    if (lb.next) lb.next.hidden = single;
  }

  function openLightbox(index, trigger) {
    if (!lb.root || !gallery.length) return;
    lbIndex = ((index % gallery.length) + gallery.length) % gallery.length;
    lastFocus = trigger || document.activeElement;
    renderLightbox();
    lb.root.hidden = false;
    lb.root.classList.add('open');
    lb.root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.lightbox-close', lb.root);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lb.root) return;
    lb.root.classList.remove('open');
    lb.root.hidden = true;
    lb.root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lb.img) lb.img.removeAttribute('src');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  function stepLightbox(delta) {
    if (!gallery.length) return;
    lbIndex = (lbIndex + delta + gallery.length) % gallery.length;
    renderLightbox();
  }

  /* ======================================================================
     Copy email + toast
     ====================================================================== */
  var toastTimer = null;
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    if (message) toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function initCopyEmail() {
    var btn = $('#copy-email-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var finish = function (ok) {
        showToast(ok ? 'Email copied: ' + EMAIL : 'Copy failed — ' + EMAIL);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(EMAIL).then(function () { finish(true); },
          function () { finish(legacyCopy(EMAIL)); });
      } else {
        finish(legacyCopy(EMAIL));
      }
    });
  }

  /* ======================================================================
     Boot
     ====================================================================== */
  function init() {
    initTheme();
    initLightbox();
    renderGallery();
    initProjects();
    initCopyEmail();
    var year = $('#year, [data-year]');
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
