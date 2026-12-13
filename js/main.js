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

  // Footer year
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
