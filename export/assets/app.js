
(function() {
  // Copy-to-clipboard
  document.querySelectorAll('[data-copy]').forEach(function(el) {
    el.addEventListener('click', function() {
      var code = el.getAttribute('data-copy');
      navigator.clipboard.writeText(code).then(function() {
        var orig = el.textContent;
        el.textContent = 'Скопировано!';
        el.classList.add('copied');
        setTimeout(function() { el.textContent = orig; el.classList.remove('copied'); }, 2000);
      }).catch(function() {
        var ta = document.createElement('textarea');
        ta.value = code;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        var orig = el.textContent;
        el.textContent = 'Скопировано!';
        el.classList.add('copied');
        setTimeout(function() { el.textContent = orig; el.classList.remove('copied'); }, 2000);
      });
    });
  });

  // Category filter
  document.querySelectorAll('[data-filter]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var group = btn.getAttribute('data-filter-group') || 'default';
      document.querySelectorAll('[data-filter-group="' + group + '"]').forEach(function(b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      document.querySelectorAll('[data-cat]').forEach(function(item) {
        if (cat === 'all' || item.getAttribute('data-cat') === cat) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Search
  var searchInput = document.getElementById('vault-search');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      var q = searchInput.value.toLowerCase().trim();
      document.querySelectorAll('[data-search]').forEach(function(item) {
        var text = item.getAttribute('data-search').toLowerCase();
        item.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });
  }
})();
