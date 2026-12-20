// Tactical Hacker site: small enhancements, no dependencies.
(function () {
  'use strict';

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Highlight the nav link for the section on screen
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var active = byId[entry.target.id];
        if (active) { active.classList.add('is-active'); active.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // YouTube: show a thumbnail first, load the player only when clicked
  document.querySelectorAll('.video-player[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-video');
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = btn.getAttribute('aria-label') || 'YouTube video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
      iframe.focus();
    });
  });

  // SquadFit screenshot: the figure stays hidden until assets/squadfit.png loads
  document.querySelectorAll('.feature-shot img').forEach(function (img) {
    function reveal() { img.parentNode.classList.add('has-image'); }
    if (img.complete && img.naturalWidth > 0) reveal();
    else img.addEventListener('load', reveal);
  });

  // Copy button on the terminal
  document.querySelectorAll('.copy[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    var status = btn.parentNode.querySelector('[data-copy-status]');
    var timer;

    function show(message, spoken) {
      clearTimeout(timer);
      btn.textContent = message;
      if (status) status.textContent = spoken;
      timer = setTimeout(function () {
        btn.textContent = label;
        if (status) status.textContent = '';
      }, 3000);
    }

    function failed() {
      show('Select and copy it', 'Copy failed. Select the command in the terminal and copy it.');
    }

    btn.addEventListener('click', function () {
      if (!navigator.clipboard) { failed(); return; }
      navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(function () {
        show('Copied ✓', 'Command copied');
      }, failed);
    });
  });

  // Logos and images: open a preview on the background it was made for.
  // Without JS (or with a modifier key) the link opens the file itself.
  var viewer = document.querySelector('.viewer');
  if (viewer && viewer.showModal) {
    var stage = viewer.querySelector('.viewer-stage');
    document.querySelectorAll('.asset-view').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var title = link.getAttribute('data-title');
        var tile = ['on-light', 'on-dark', 'on-stone'].filter(function (c) { return link.classList.contains(c); })[0];
        viewer.querySelector('h2').textContent = title;
        stage.className = 'viewer-stage ' + tile;
        var img = document.createElement('img');
        img.src = link.href;
        img.alt = title;
        stage.replaceChildren(img);
        viewer.querySelector('.viewer-downloads').replaceChildren(link.parentNode.querySelector('.downloads').cloneNode(true));
        viewer.showModal();
      });
    });
    viewer.querySelector('.viewer-close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('click', function (e) {
      if (e.target !== viewer) return;
      var r = viewer.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
    });
  }

  // Activity strips: 5 blocks, one per month (oldest first), shaded by commit count.
  // data/activity.json is rebuilt once a day by .github/workflows/activity.yml.
  // A repo missing from the file keeps its strip hidden.
  var strips = document.querySelectorAll('.activity[data-repo]');
  if (strips.length && window.fetch) {
    fetch('data/activity.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.months || !data.repos) return;
        var names = data.months.map(function (m) {
          var parts = m.split('-');
          var d = new Date(Date.UTC(+parts[0], +parts[1] - 1, 1));
          return d.toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
        });
        function level(n) { return n === 0 ? 0 : n < 3 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4; }
        function plural(n) { return n + (n === 1 ? ' commit' : ' commits'); }
        strips.forEach(function (strip) {
          var counts = data.repos[strip.getAttribute('data-repo')];
          if (!Array.isArray(counts) || counts.length !== names.length) return;
          var blocks = document.createElement('span');
          blocks.className = 'activity-blocks';
          var total = 0;
          var spoken = counts.map(function (n, i) {
            total += n;
            var b = document.createElement('span');
            b.className = 'l' + level(n);
            b.title = names[i] + ': ' + plural(n);
            blocks.appendChild(b);
            return names[i] + ' ' + n;
          });
          blocks.setAttribute('role', 'img');
          blocks.setAttribute('aria-label', 'Commits per month: ' + spoken.join(', '));
          var label = document.createElement('span');
          label.className = 'activity-total';
          label.setAttribute('aria-hidden', 'true');
          label.textContent = plural(total) + ' since ' + names[0].split(' ')[0];
          strip.replaceChildren(blocks, label);
          strip.hidden = false;
        });
      })
      .catch(function () {});
  }

  // Last week on GitHub: 2 or 3 lines from data/weekly.json.
  // A scheduled Claude run rewrites that file every Monday. Missing file or no lines: block stays hidden.
  var weekly = document.querySelector('.weekly');
  if (weekly && window.fetch) {
    fetch('data/weekly.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.lines)) return;
        var lines = data.lines.filter(function (l) { return typeof l === 'string' && l.trim(); }).slice(0, 3);
        if (!lines.length) return;
        var list = weekly.querySelector('[data-weekly-lines]');
        list.replaceChildren.apply(list, lines.map(function (l) {
          var li = document.createElement('li');
          li.textContent = l.trim();
          return li;
        }));
        var dates = weekly.querySelector('[data-weekly-dates]');
        var range = dateRange(data.week_start, data.week_end);
        if (dates && range) dates.textContent = range;
        weekly.hidden = false;
      })
      .catch(function () {});
  }

  // "13–19 Dec 2026" from two YYYY-MM-DD strings, or '' if either is not a date.
  function dateRange(start, end) {
    function parse(s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
      return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    }
    var a = parse(start), b = parse(end);
    if (!a || !b) return '';
    function fmt(d, opts) { opts.timeZone = 'UTC'; return d.toLocaleDateString('en-GB', opts); }
    var full = { day: 'numeric', month: 'short', year: 'numeric' };
    if (a.getUTCFullYear() !== b.getUTCFullYear()) return fmt(a, full) + ' – ' + fmt(b, full);
    if (a.getUTCMonth() !== b.getUTCMonth()) return fmt(a, { day: 'numeric', month: 'short' }) + ' – ' + fmt(b, full);
    return a.getUTCDate() + '–' + fmt(b, full);
  }

  // Footer year
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
