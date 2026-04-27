// FRAG · client-side interactivity (no dependencies)
(function () {
  'use strict';

  // Mobile menu toggle
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Reveal & copy promo codes
  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.getAttribute('data-code');
      if (!code) return;

      // Find paired <code> in the same card / claim block
      var container = btn.closest('.promo-card, .promo-claim, .promo-code-row');
      var codeEl = container ? container.querySelector('[data-code]:not(button)') : null;
      if (codeEl) {
        codeEl.textContent = code;
        codeEl.classList.add('is-revealed');
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          btn.textContent = 'Скопировано';
          btn.classList.add('is-copied');
          setTimeout(function () {
            btn.textContent = 'Показать';
            btn.classList.remove('is-copied');
          }, 1800);
        });
      } else {
        btn.textContent = code;
      }
    });
  });

  // Catalog filters and search
  var grid = document.getElementById('catalogGrid');
  var search = document.getElementById('catalogSearch');
  var empty = document.getElementById('catalogEmpty');
  var filterBtns = document.querySelectorAll('.filter-btn');

  if (grid) {
    var currentFilter = 'all';
    var currentQuery = '';

    function applyFilters() {
      var cards = grid.querySelectorAll('.promo-card');
      var visible = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category') || '';
        var hay = card.getAttribute('data-search') || '';
        var matchCat = currentFilter === 'all' || cat === currentFilter;
        var matchQuery = !currentQuery || hay.indexOf(currentQuery) !== -1;
        var show = matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (empty) empty.classList.toggle('hidden', visible !== 0);
    }

    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        filterBtns.forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        currentFilter = b.getAttribute('data-filter') || 'all';
        applyFilters();
      });
    });

    if (search) {
      search.addEventListener('input', function () {
        currentQuery = search.value.trim().toLowerCase();
        applyFilters();
      });
    }
  }
})();
