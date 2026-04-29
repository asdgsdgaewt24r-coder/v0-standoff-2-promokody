// Decimenia — minimal client-side enhancements
(function () {
  'use strict';

  // Cookie banner
  function initCookie() {
    if (localStorage.getItem('dm-cookie-accepted')) return;
    var banner = document.getElementById('dm-cookie');
    if (!banner) return;
    setTimeout(function () { banner.classList.add('is-visible'); }, 600);
    var btn = banner.querySelector('button');
    if (btn) {
      btn.addEventListener('click', function () {
        localStorage.setItem('dm-cookie-accepted', '1');
        banner.classList.remove('is-visible');
      });
    }
  }

  // Mark active nav link
  function markActiveNav() {
    var path = window.location.pathname.replace(/\/$/, '') || '/';
    var links = document.querySelectorAll('.dm-nav a');
    links.forEach(function (a) {
      var href = a.getAttribute('href').replace(/\/$/, '') || '/';
      if (href === path) a.classList.add('is-active');
      // also match parent section (e.g. /android/)
      else if (path.indexOf(href) === 0 && href !== '/') a.classList.add('is-active');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCookie();
    markActiveNav();
  });
})();
