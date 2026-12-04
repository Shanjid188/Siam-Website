/* Portfolio v2 — lightweight vanilla JS (no extra dependencies). */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Scroll reveal ---------------------------------------------------- */
  var revealEls = [].slice.call(document.querySelectorAll('.reveal'));
  // stagger siblings inside grids/lists
  ['.pf-projects', '.pf-logos', '.pf-timeline', '.pf-cap-list', '.pf-tech-list', '.pf-skills'].forEach(function (sel) {
    [].forEach.call(document.querySelectorAll(sel), function (wrap) {
      [].forEach.call(wrap.querySelectorAll(':scope > .reveal'), function (el, i) {
        el.style.setProperty('--d', Math.min(i * 0.07, 0.35) + 's');
      });
    });
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Project filter ---------------------------------------------------- */
  var filterWrap = document.querySelector('.pf-filters');
  var projects = [].slice.call(document.querySelectorAll('#pf-projects .pf-project'));
  if (filterWrap) {
    filterWrap.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-filter]');
      if (!btn) return;
      [].forEach.call(filterWrap.querySelectorAll('button'), function (b) { b.classList.toggle('active', b === btn); });
      var f = btn.getAttribute('data-filter');
      projects.forEach(function (p) {
        var show = f === 'all' || p.getAttribute('data-cat') === f;
        p.classList.toggle('is-hidden', !show);
        if (show) { p.classList.add('in'); }
      });
    });
  }

  /* ---- Timeline progress line ------------------------------------------- */
  var timeline = document.getElementById('pf-timeline');
  function updateTimeline() {
    if (!timeline) return;
    var r = timeline.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (vh * 0.6 - r.top) / r.height;
    timeline.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
  }

  /* ---- Scroll spy: mobile dock + desktop menu ---------------------------- */
  var dock = document.getElementById('pf-dock');
  var dockLinks = dock ? [].slice.call(dock.querySelectorAll('a')) : [];
  var pill = dock ? dock.querySelector('.pf-dock-pill') : null;
  var ids = ['home', 'about', 'services', 'service', 'experience', 'work', 'journey', 'capabilities', 'blog', 'contact'];
  var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  // map each section to the dock item that "owns" it
  var dockOwner = { home: 'home', about: 'about', services: 'service', service: 'service', experience: 'service', work: 'work', journey: 'work', capabilities: 'work', blog: 'work', contact: 'contact' };
  var current = '';

  function movePill() {
    if (!pill) return;
    var active = dock.querySelector('a.active');
    if (!active || !active.offsetWidth) return;
    dock.style.setProperty('--x', active.offsetLeft + 'px');
    dock.style.setProperty('--w', active.offsetWidth + 'px');
  }
  function setActive(id) {
    if (id === current) return;
    current = id;
    var owner = dockOwner[id] || id;
    dockLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-target') === owner); });
    movePill();
    // desktop menu highlight
    [].forEach.call(document.querySelectorAll('#top-menu .nav-link'), function (a) {
      a.classList.toggle('pf-current', a.getAttribute('href') === '#' + id);
    });
  }
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.35;
    var found = sections[0] && sections[0].id;
    sections.forEach(function (s) { if (s.offsetTop <= y) found = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) found = 'contact';
    if (found) setActive(found);
  }

  /* ---- Dock: hide while the footer is in view --------------------------- */
  var footer = document.querySelector('.pf-footer');
  function dockVisibility() {
    if (!dock || !footer) return;
    var r = footer.getBoundingClientRect();
    dock.classList.toggle('is-hidden', r.top < window.innerHeight * 0.55 && window.scrollY > 400);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { spy(); updateTimeline(); dockVisibility(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { movePill(); onScroll(); });
  window.addEventListener('load', function () { movePill(); onScroll(); });
  movePill(); onScroll();

  /* ---- Contact form ------------------------------------------------------
     The site is static (no mail backend), so a valid message opens the
     visitor's email app with everything pre-filled.                         */
  var form = document.getElementById('pf-form');
  if (form) {
    var note = form.querySelector('.pf-form-note');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    form.addEventListener('input', function (e) {
      var f = e.target.closest('.pf-field'); if (f) f.classList.remove('invalid');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim(), email = form.email.value.trim();
      var subject = form.subject.value.trim(), message = form.message.value.trim();
      var bad = [];
      if (!name) bad.push(form.name);
      if (!emailRe.test(email)) bad.push(form.email);
      if (!message) bad.push(form.message);
      [].forEach.call(form.querySelectorAll('.pf-field'), function (f) { f.classList.remove('invalid'); });
      if (bad.length) {
        bad.forEach(function (el) { el.closest('.pf-field').classList.add('invalid'); });
        note.className = 'pf-form-note err';
        note.textContent = 'Please fill in your name, a valid email and a message.';
        bad[0].focus();
        return;
      }
      var body = message + '\n\n— ' + name + ' (' + email + ')';
      var href = 'mailto:shanjidamin6256@gmail.com?subject=' + encodeURIComponent(subject || 'Portfolio enquiry from ' + name) +
        '&body=' + encodeURIComponent(body);
      var btn = form.querySelector('.pf-submit');
      btn.disabled = true;
      note.className = 'pf-form-note ok';
      note.textContent = 'Opening your email app with the message ready to send…';
      window.location.href = href;
      setTimeout(function () { btn.disabled = false; }, 2500);
    });
  }
})();
