(function () {
  'use strict';
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Skala desain mengikuti lebar layar agar proporsinya sama persis dengan Figma
  function fit() {
    $$('.screen').forEach(function (s) {
      s.style.zoom = 1;
      if (getComputedStyle(s).display === 'none') return;
      var mobile = s.classList.contains('screen-mobile');
      var z = Math.min(mobile ? 1.25 : 1, document.documentElement.clientWidth / Number(s.dataset.width));
      s.style.zoom = z;
      // di desktop tinggi minimal mengikuti tinggi jendela
      s.style.setProperty('--h', (window.innerHeight / z) + 'px');
      var drawer = s.querySelector('.is-drawer');
      if (drawer) drawer.style.maxHeight = (window.innerHeight / z) + 'px';
    });
  }
  window.addEventListener('resize', fit);
  fit();

  function go(url) { window.location.href = url; }

  // Login: field kosong menampilkan layar "Login gagal"
  function login(button) {
    var screen = button.closest('.screen');
    var inputs = $$('input', screen);
    var empty = inputs.some(function (i) { return !i.value.trim(); });
    go(empty ? 'login-gagal.html' : 'home.html');
  }

  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('.js-login'))) { e.preventDefault(); return login(el); }

    if ((el = e.target.closest('.js-eye'))) {
      var input = el.parentElement.querySelector('input');
      if (input) input.type = input.type === 'password' ? 'text' : 'password';
      return;
    }
    if (e.target.closest('.js-pick, .js-dropzone')) return pickFile(e.target.closest('.screen'));

    if ((el = e.target.closest('.js-tabs > div'))) return selectTab(el);

    if (e.target.closest('a[href]')) return;
    if ((el = e.target.closest('[data-href]'))) return go(el.dataset.href);
    if (e.target.closest('[data-back]')) return history.back();

    // klik area gelap / di luar dropdown menutup lapisan
    var page = location.pathname.split('/').pop();
    if (e.target.closest('.is-overlay')) {
      if (page === 'logout.html') go('home.html');
      if (page === 'stock-tambah.html' || page === 'stock-hapus.html') go('stock.html');
    } else if (page === 'home-menu.html' && !e.target.closest('.is-dropdown')) {
      go('home.html');
    }
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Enter' && t.tagName === 'INPUT') {
      var btn = t.closest('.screen').querySelector('.js-login');
      if (btn) login(btn);
    }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('[role="button"], [role="link"]')) {
      e.preventDefault();
      t.click();
    }
    if (e.key === 'Escape') {
      var overlay = document.querySelector('.is-overlay');
      if (overlay) overlay.click();
    }
  });

  // Filter tab status + pencarian pada tabel
  var activeStatus = 'Semua';
  var query = '';

  function filterRows() {
    $$('.js-row').forEach(function (row) {
      var chip = row.querySelector('[data-status]');
      var text = row.textContent.toLowerCase();
      var okStatus = activeStatus.indexOf('Semua') === 0 ||
        (chip && chip.dataset.status === activeStatus) ||
        text.indexOf(activeStatus.toLowerCase()) !== -1;
      var okText = row.textContent.toLowerCase().indexOf(query) !== -1;
      row.classList.toggle('is-hidden', !(okStatus && okText));
    });
  }

  function selectTab(tab) {
    var tabs = Array.prototype.slice.call(tab.parentElement.children);
    var current = tabs.filter(function (t) { return t.dataset.active; })[0] || tabs[0];
    if (current === tab) return;
    // tukar gaya tab aktif dan tidak aktif
    var on = [current.className].concat($$('*', current).map(function (n) { return n.getAttribute('class'); }));
    var off = [tab.className].concat($$('*', tab).map(function (n) { return n.getAttribute('class'); }));
    function apply(el, list) {
      [el].concat($$('*', el)).forEach(function (n, i) { if (list[i]) n.setAttribute('class', list[i]); });
    }
    apply(tab, on);
    apply(current, off);
    delete current.dataset.active;
    tab.dataset.active = '1';
    activeStatus = tab.firstElementChild.textContent.trim();
    filterRows();
  }

  $$('input[placeholder^="Cari"]').forEach(function (input) {
    input.addEventListener('input', function () {
      query = input.value.trim().toLowerCase();
      filterRows();
    });
  });

  // Unggah struk: tampilkan nama file yang dipilih
  function pickFile(screen) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.jpg,.jpeg,.png,.pdf';
    input.onchange = function () {
      var file = input.files[0];
      var box = screen.querySelector('.js-file');
      if (!file || !box) return;
      if (file.size > 5 * 1024 * 1024) return alert('Ukuran file maksimal 5 MB.');
      var texts = $$('div', box).filter(function (d) { return !d.children.length && d.textContent.trim(); });
      if (texts[0]) texts[0].textContent = file.name;
      if (texts[1]) texts[1].textContent = (file.size / 1048576).toFixed(1).replace('.', ',') + ' MB · siap diunggah';
    };
    input.click();
  }

  // Transisi otomatis sesuai prototipe (mis. toast setelah logout)
  var timed = document.querySelector('.screen[data-after]');
  if (timed) setTimeout(function () { go(timed.dataset.after); }, Number(timed.dataset.delay));
})();
