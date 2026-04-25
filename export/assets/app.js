
// SO2Guide — minimal client-side runtime.
// Handles: copy promo code on click, catalog filtering/search, mobile menu.
(function () {
  // Mobile menu
  var t = document.getElementById('menuToggle');
  var n = document.getElementById('primaryNav');
  if (t && n) {
    t.addEventListener('click', function () {
      var open = n.classList.toggle('is-open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Copy promo code
  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.getAttribute('data-code');
      if (!code) return;
      var card = btn.closest('.promo-card, .promo-claim');
      var codeEl = card ? card.querySelector('.promo-code, .promo-code-big') : null;
      // Reveal code
      if (codeEl) codeEl.textContent = code;
      // Copy to clipboard with fallback
      var done = function () {
        var orig = btn.textContent;
        btn.textContent = 'Скопировано';
        btn.classList.add('is-copied');
        setTimeout(function () {
          btn.textContent = orig;
          btn.classList.remove('is-copied');
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, done);
      } else {
        // Legacy fallback
        var ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  // Catalog filtering
  var grid = document.getElementById('catalogGrid');
  var empty = document.getElementById('catalogEmpty');
  var search = document.getElementById('catalogSearch');
  var filterBtns = document.querySelectorAll('.filter-btn');
  var activeFilter = 'all';

  function applyFilters() {
    if (!grid) return;
    var q = (search && search.value || '').trim().toLowerCase();
    var visible = 0;
    grid.querySelectorAll('.promo-card').forEach(function (card) {
      var cat = card.getAttribute('data-category') || '';
      var hay = card.getAttribute('data-search') || '';
      var byCat = activeFilter === 'all' || cat === activeFilter;
      var byQ = !q || hay.indexOf(q) !== -1;
      var show = byCat && byQ;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.classList.toggle('hidden', visible !== 0);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filterBtns.forEach(function (x) { x.classList.remove('is-active'); });
      b.classList.add('is-active');
      activeFilter = b.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });
  if (search) search.addEventListener('input', applyFilters);
})();
