/* ==========================================================================
   Portfolio interactivity — vanilla ES6, zero dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var EMAIL = 'herlambangkurniawan321@gmail.com';
  var THEME_KEY = 'hk-theme';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  /* Flat gallery list for lightbox navigation */
  var allShots = [];
  projects.forEach(function (p) {
    (p.screenshots || []).forEach(function (s, idx) {
      allShots.push({
        projectId: p.id,
        shotIdx: idx,
        title: p.title,
        src: s.src,
        caption: s.caption || p.title,
        linkUrl: p.storeUrl || p.repo || null,
        linkLabel: p.storeUrl ? (p.storeLabel || 'Google Play') + ' ↗' : (p.repo ? 'GitHub ↗' : '')
      });
    });
  });

  function findGlobalIndex(projectId, shotIdx) {
    for (var i = 0; i < allShots.length; i++) {
      if (allShots[i].projectId === projectId && allShots[i].shotIdx === shotIdx) return i;
    }
    return -1;
  }

  /* ---------- Theme Toggle ---------- */
  function initTheme() {
    var btn = $('#theme-toggle');
    var root = document.documentElement;
    var current = root.getAttribute('data-theme') || 'light';

    function render(theme) {
      current = theme;
      root.setAttribute('data-theme', theme);
      if (btn) {
        btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
        btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      }
    }

    render(current);
    if (btn) {
      btn.addEventListener('click', function () {
        var next = current === 'dark' ? 'light' : 'dark';
        render(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
      });
    }
  }

  /* ---------- Render Work Cards ---------- */
  function renderCard(p) {
    var shots = p.screenshots || [];
    var orient = p.orientation || 'portrait';

    var links = '';
    if (p.storeUrl) {
      links += '<a href="' + esc(p.storeUrl) + '" target="_blank" rel="noopener noreferrer">' +
        esc(p.storeLabel || 'Google Play') + ' &nearr;</a>';
    }
    if (p.repo) {
      links += '<a href="' + esc(p.repo) + '" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>';
    }
    if (!links && p.note) {
      links = '<span class="work-note">' + esc(p.note) + '</span>';
    }

    var visual = '';
    if (shots.length > 0) {
      var gridCls = orient === 'landscape'
        ? 'shot-strip landscape-grid'
        : 'shot-strip portrait-grid cols-' + shots.length;
      visual = '<div class="' + gridCls + '">' +
        shots.map(function (s, idx) {
          var gIdx = findGlobalIndex(p.id, idx);
          return '<button type="button" class="shot-btn" data-gidx="' + gIdx + '" aria-label="View ' + esc(p.title + ' — ' + s.caption) + '">' +
            '<img src="' + esc(s.src) + '" alt="' + esc(p.title + ' — ' + s.caption) + '" decoding="async" />' +
            '<span class="shot-cap">' + esc(s.caption) + '</span>' +
            '</button>';
        }).join('') +
        '</div>';
    } else if (p.archFlow && p.archFlow.length) {
      visual = '<div class="arch-box"><div class="arch-flow">' +
        p.archFlow.map(function (step, idx) {
          return (idx > 0 ? '<span class="arch-arrow" aria-hidden="true">&rarr;</span>' : '') +
            '<span class="arch-node">' + esc(step) + '</span>';
        }).join('') +
        '</div>' +
        (p.archCaption ? '<p class="arch-caption">' + esc(p.archCaption) + '</p>' : '') +
        '</div>';
    }

    var tags = (p.stack || []).map(function (t) {
      return '<span class="tag">' + esc(t) + '</span>';
    }).join('');

    return '<article class="work-card">' +
      '<div class="work-head">' +
        '<div class="work-title-group">' +
          '<h3 class="work-title">' + esc(p.title) + '</h3>' +
          '<span class="work-badge' + (p.shipped ? ' is-shipped' : '') + '">' + esc(p.badge) + '</span>' +
        '</div>' +
        '<div class="work-links">' + links + '</div>' +
      '</div>' +
      '<p class="work-desc">' + esc(p.description) + '</p>' +
      visual +
      '<div class="work-foot"><div class="tags">' + tags + '</div></div>' +
      '</article>';
  }

  function initProjects() {
    var grid = $('#projects-grid');
    var bar = $('#filter-bar');
    if (!grid) return;

    function draw(filter) {
      var list = projects.filter(function (p) {
        return filter === 'all' || (p.categories || []).indexOf(filter) !== -1;
      });
      grid.innerHTML = list.map(renderCard).join('');
    }

    draw('all');

    if (bar) {
      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn[data-filter]');
        if (!btn) return;
        var filter = btn.getAttribute('data-filter') || 'all';
        $$('.filter-btn', bar).forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
        draw(filter);
      });
    }

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.shot-btn[data-gidx]');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-gidx'), 10);
      if (!isNaN(idx) && idx >= 0) openLightbox(idx, btn);
    });
  }

  /* ---------- Lightbox ---------- */
  var lbIndex = 0;
  var lastTrigger = null;

  function openLightbox(idx, trigger) {
    var lb = $('#lightbox');
    if (!lb || !allShots.length) return;
    lastTrigger = trigger || document.activeElement;
    lbIndex = ((idx % allShots.length) + allShots.length) % allShots.length;
    updateLightbox();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.lightbox-close', lb);
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var lb = $('#lightbox');
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
  }

  function updateLightbox() {
    var s = allShots[lbIndex];
    if (!s) return;
    $('#lightbox-img').src = s.src;
    $('#lightbox-img').alt = s.title + ' — ' + s.caption;
    $('#lightbox-title').textContent = s.title;
    $('#lightbox-caption').textContent = s.caption;
    $('#lightbox-counter').textContent = (lbIndex + 1) + ' / ' + allShots.length;
    var link = $('#lightbox-repo-link');
    if (link) {
      if (s.linkUrl) {
        link.href = s.linkUrl;
        link.textContent = s.linkLabel;
        link.hidden = false;
      } else {
        link.hidden = true;
      }
    }
  }

  function stepLightbox(delta) {
    if (!allShots.length) return;
    lbIndex = (lbIndex + delta + allShots.length) % allShots.length;
    updateLightbox();
  }

  function initLightbox() {
    var lb = $('#lightbox');
    if (!lb) return;
    $('.lightbox-backdrop', lb).addEventListener('click', closeLightbox);
    $('.lightbox-close', lb).addEventListener('click', closeLightbox);
    $('#lightbox-prev').addEventListener('click', function () { stepLightbox(-1); });
    $('#lightbox-next').addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });

    var startX = 0;
    lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Copy Email ---------- */
  function initCopyEmail() {
    var btn = $('#copy-email-btn');
    var toast = $('#toast');
    var timer = null;
    if (!btn) return;

    function showToast() {
      if (!toast) return;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }

    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(showToast, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = EMAIL;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
        showToast();
      }
    });
  }

  initTheme();
  initProjects();
  initLightbox();
  initCopyEmail();
})();
