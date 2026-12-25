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

/* ---------- Aksi tombol tambahan (contoh front-end, tanpa server) ---------- */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  var txt = function (el) { return el.textContent.trim().replace(/\s+/g, ' '); };
  var kind = function (el) { return (el.getAttribute('class') || '').split(' ')[0].replace(/-\d+$/, ''); };
  var leaves = function (el) {
    return $$('div', el).filter(function (d) { return !d.children.length && d.textContent.trim(); });
  };

  var style = document.createElement('style');
  style.textContent =
    '.x-back{position:fixed;inset:0;background:rgba(31,26,23,.45);z-index:100;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.x-box{background:#fff;border-radius:16px;padding:22px;width:360px;max-width:100%;max-height:90vh;overflow:auto;color:#1f1a17;font-size:14px}' +
    '.x-box h3{font-size:17px;margin-bottom:10px}.x-box p{margin:4px 0;color:#57534e}' +
    '.x-box label{display:block;margin:10px 0 4px;font-weight:600;font-size:12px}' +
    '.x-box input{width:100%;border:1px solid #d6d3cc;border-radius:10px;padding:10px 12px}' +
    '.x-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:18px}' +
    '.x-btn{font:600 13px inherit;font-family:inherit;border:1px solid #d6d3cc;background:#fff;border-radius:10px;padding:10px 16px;cursor:pointer}' +
    '.x-btn.main{background:#e0241b;border-color:#e0241b;color:#fff}' +
    '.x-menu{position:fixed;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;z-index:101;max-height:260px;overflow:auto;font-size:13px}' +
    '.x-menu div{padding:9px 12px;border-radius:8px;cursor:pointer}.x-menu div:hover{background:#f8f6f1}' +
    '.x-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1f1a17;color:#fff;padding:12px 18px;border-radius:12px;font-size:13px;z-index:102;max-width:90vw}';
  document.head.appendChild(style);

  function make(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function toast(msg) {
    $$('.x-toast').forEach(function (t) { t.remove(); });
    var t = make('div', 'x-toast', msg);
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2800);
  }
  function closeAll() { $$('.x-back, .x-menu').forEach(function (e) { e.remove(); }); }

  // dialog: isi = daftar teks, fields = [[label, nilai, tipe]]
  function dialog(title, lines, fields, okText, onOk) {
    closeAll();
    var back = make('div', 'x-back'), box = make('div', 'x-box');
    box.appendChild(make('h3', '', title));
    (lines || []).forEach(function (l) { box.appendChild(make('p', '', l)); });
    var inputs = (fields || []).map(function (f) {
      box.appendChild(make('label', '', f[0]));
      var i = make('input');
      i.type = f[2] || 'text';
      i.value = f[1] || '';
      box.appendChild(i);
      return i;
    });
    var actions = make('div', 'x-actions');
    var cancel = make('button', 'x-btn', onOk ? 'Batal' : 'Tutup');
    cancel.onclick = closeAll;
    actions.appendChild(cancel);
    if (onOk) {
      var ok = make('button', 'x-btn main', okText);
      ok.onclick = function () {
        var values = inputs.map(function (i) { return i.value.trim(); });
        closeAll();
        onOk(values);
      };
      actions.appendChild(ok);
    }
    box.appendChild(actions);
    back.appendChild(box);
    back.onclick = function (e) { if (e.target === back) closeAll(); };
    document.body.appendChild(back);
  }

  function menu(anchor, options, pick) {
    closeAll();
    var m = make('div', 'x-menu');
    options.forEach(function (o) {
      var item = make('div', '', o);
      item.onclick = function () { closeAll(); pick(o); };
      m.appendChild(item);
    });
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    m.style.minWidth = r.width + 'px';
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = (r.bottom + m.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 4) : r.bottom + 4) + 'px';
  }

  function download(name, rows) {
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var a = make('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
    a.download = name + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('File ' + name + '.csv diunduh (data contoh).');
  }
  function tableRows() {
    return $$('.js-row').filter(function (r) { return !r.classList.contains('is-hidden'); })
      .map(function (r) { return leaves(r).map(txt); });
  }

  // saring baris berdasarkan pilihan dropdown
  function filterBy(value) {
    var all = /^Semua/.test(value), shown = 0;
    $$('.js-row').forEach(function (r) {
      var ok = all || r.textContent.indexOf(value) !== -1;
      r.classList.toggle('is-hidden', !ok);
      if (ok) shown++;
    });
    if (!shown) toast('Tidak ada data contoh untuk "' + value + '".');
  }

  var LOKASI = ['Freezer A', 'Chiller A', 'Chiller B', 'Rak kering 1', 'Rak kering 2', 'Rak kering 3', 'Gudang tenant'];
  function options(value) {
    if (value === 'Semua lokasi' || LOKASI.indexOf(value) !== -1) return (page === 'stock' ? ['Semua lokasi'] : []).concat(LOKASI);
    if (/^Semua staf|^Agus$|^Budi$|^Dewi$/.test(value)) return ['Semua staf', 'Agus', 'Budi', 'Dewi'];
    if (/^(kg|L|butir|botol|ikat)$/.test(value)) return ['kg', 'L', 'butir', 'botol', 'ikat'];
    if (/Sop Iga|Sate Taichan|Chinese Food|Kelapa Gading/.test(value)) return ['Sop Iga', 'Sate Taichan', 'Chinese Food', 'Kelapa Gading'];
    if (/Dine-in|GoFood|GrabFood|ShopeeFood|Catering/.test(value)) return ['Dine-in', 'GoFood', 'GrabFood', 'ShopeeFood', 'Catering'];
    if (/^(Harian|Mingguan|Bulanan)$/.test(value)) return ['Harian', 'Mingguan', 'Bulanan'];
    if (/06:00|12:00|18:00/.test(value)) {
      var p = value.indexOf('Tgl') === 0 ? 'Tgl 1 ' : 'Sen ';
      return [p + '06:00', p + '12:00', p + '18:00'];
    }
    if (/^20\d\d$/.test(value)) return ['2026', '2025'];
    if (/hari terakhir/.test(value)) return ['Hari ini', '7 hari terakhir', '30 hari terakhir'];
    if (/– Des|^Des 2026$|^Nov 2026$/.test(value)) return ['Nov – Des 2026', 'Des 2026', 'Nov 2026'];
    return null;
  }

  // tukar tampilan dua elemen (mis. centang aktif dan tidak aktif)
  function classesOf(el) { return [el].concat($$('*', el)).map(function (n) { return n.getAttribute('class'); }); }
  function setClasses(el, list) {
    [el].concat($$('*', el)).forEach(function (n, i) { if (list[i]) n.setAttribute('class', list[i]); });
  }

  // Tandai elemen yang bisa diklik
  var CLICK = /^(button|ikon-button|field|notifikasi|toggle|entri)/;
  $$('.screen div').forEach(function (el) {
    if (CLICK.test(kind(el)) && !el.querySelector('input')) el.classList.add('is-click');
    if (/^(Lihat struk|Lupa kata sandi\?)$/.test(txt(el))) el.style.cursor = 'pointer';
  });

  // Kotak centang berlabel (Download Report)
  var checks = $$('.screen-desktop div').filter(function (el) {
    var box = el.firstElementChild;
    return box && el.children.length === 2 && el.offsetHeight === 28 && box.offsetWidth === 16 && box.offsetHeight === 16;
  });
  var onStyle = null, offStyle = null;
  checks.forEach(function (c) {
    var on = !!c.firstElementChild.querySelector('svg');
    c.dataset.checked = on ? '1' : '';
    c.style.cursor = 'pointer';
    if (on && !onStyle) onStyle = c;
    if (!on && !offStyle) offStyle = c;
  });
  var onHTML, offHTML, onClass, offClass;
  if (onStyle && offStyle) {
    onHTML = onStyle.firstElementChild.outerHTML; onClass = [onStyle.className, onStyle.lastElementChild.className];
    offHTML = offStyle.firstElementChild.outerHTML; offClass = [offStyle.className, offStyle.lastElementChild.className];
  }

  var initial = $$('.screen input').map(function (i) { return [i, i.value]; });

  function chartRange(seg, chosen) {
    var tabs = Array.prototype.slice.call(seg.children);
    var label = txt(chosen);
    if (label === '30 hari') return toast('Desain hanya menyediakan data 14 hari.');
    var on = tabs.filter(function (t) { return t.dataset.on; })[0] || tabs[1];
    if (on !== chosen) {
      var a = classesOf(on), b = classesOf(chosen);
      setClasses(chosen, a); setClasses(on, b);
      delete on.dataset.on; chosen.dataset.on = '1';
    }
    var card = seg.parentElement.parentElement;
    var cols = leaves(card).filter(function (d) { return /^([1-9]|[12]\d|3[01])$/.test(txt(d)); })
      .map(function (d) { return d.parentElement; });
    cols.forEach(function (c, i) { c.style.display = label === '7 hari' && i < cols.length - 7 ? 'none' : ''; });
  }

  function rowAction(btn, row) {
    var siblings = $$('div', btn.parentElement).filter(function (d) { return kind(d) === 'ikon-button'; });
    var parts = leaves(row).map(txt);
    if (page === 'download-report') return dialog('Pratinjau laporan', parts);
    if (page.indexOf('stock') === 0 && siblings.indexOf(btn) === 1) {
      return dialog('Hapus data?', [parts[1] + ' (' + parts[0] + ') akan dihapus dari tampilan.'], [], 'Ya, hapus', function () {
        row.remove(); toast('Data dihapus (contoh, muncul lagi saat dimuat ulang).');
      });
    }
    // ubah data
    var targets = leaves(row).filter(function (d) {
      return page === 'revenue' ? /^Rp /.test(txt(d)) : /^[\d.,]+ (kg|L|butir|botol|ikat)$/.test(txt(d));
    });
    if (!targets.length) return toast('Data ini tidak bisa diubah.');
    var t = targets[0];
    dialog('Ubah data', [parts.slice(0, 2).join(' · ')], [[page === 'revenue' ? 'Nominal' : 'Jumlah', txt(t)]], 'Simpan', function (v) {
      if (v[0]) { t.textContent = v[0]; toast('Perubahan disimpan (contoh).'); }
    });
  }

  function handle(e) {
    if (e.target.closest('.x-back, .x-menu, input')) return false;
    var el, screen = e.target.closest('.screen');
    if (!screen) { closeAll(); return false; }

    // centang
    if ((el = checks.filter(function (c) { return c.contains(e.target); })[0]) && onHTML) {
      var on = !el.dataset.checked;
      el.dataset.checked = on ? '1' : '';
      el.className = (on ? onClass : offClass)[0];
      el.lastElementChild.className = (on ? onClass : offClass)[1];
      el.firstElementChild.outerHTML = on ? onHTML : offHTML;
      return true;
    }

    // cari elemen interaktif terdekat
    for (el = e.target; el && el !== screen; el = el.parentElement) {
      var k = kind(el), label = txt(el);

      if (label === 'Buka struk' || label === 'Lihat struk') {
        var row = el.closest('.js-row');
        dialog('Struk pembelian', row ? leaves(row).map(txt).slice(0, 3) : ['Telur ayam 60 butir', 'Total Rp 270.000']);
        return true;
      }
      if (label === 'Lupa kata sandi?') { toast('Reset kata sandi dilakukan oleh Admin MJO.'); return true; }
      if (el.matches('a[href], [data-href], [data-back]')) return false;

      if (k === 'segmen') {
        var tab = Array.prototype.slice.call(el.children).filter(function (c) { return c.contains(e.target); })[0];
        if (tab) chartRange(el, tab);
        return true;
      }
      if (/^notifikasi/.test(k)) {
        menu(el, ['5 bahan di bawah batas minimum', 'Laporan Stok Mingguan sudah dibuat'], function (o) {
          location.href = o.indexOf('Laporan') === 0 ? 'download-report.html' : 'stock.html';
        });
        return true;
      }
      if (/^toggle/.test(k)) {
        var off = !el.dataset.off;
        el.dataset.off = off ? '1' : '';
        el.style.background = off ? '#d6d3cc' : '';
        if (el.firstElementChild) el.firstElementChild.style.transform = off ? 'translateX(-16px)' : '';
        toast(off ? 'Laporan otomatis dimatikan.' : 'Laporan otomatis diaktifkan.');
        return true;
      }
      if (/^ikon-button/.test(k) || (/^frame/.test(k) && label === '1' && el.offsetWidth === 34)) {
        var r = el.closest('.js-row');
        if (r) rowAction(el, r);
        else if (label !== '1') toast('Data contoh hanya tersedia untuk halaman 1.');
        return true;
      }
      if (/^field/.test(k) && !el.querySelector('input')) {
        var value = leaves(el).map(txt).filter(function (v) { return v !== 'Rp'; })[0] || '';
        var target = leaves(el).filter(function (d) { return txt(d) === value; })[0];
        var field = el;
        var set = function (v) {
          target.textContent = v;
          if (!field.closest('.is-drawer') && (page === 'stock' || page === 'story-stock') &&
              (LOKASI.concat(['Semua lokasi', 'Semua staf', 'Agus', 'Budi', 'Dewi']).indexOf(v) !== -1)) filterBy(v);
        };
        var list = options(value);
        if (list) menu(el, list, set);
        else if (target) dialog('Pilih tanggal', [], [['Tanggal', '', 'date']], 'Pilih', function (v) {
          if (v[0]) set(new Date(v[0] + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }));
        });
        return true;
      }
      if (/^entri/.test(k)) { dialog('Detail perubahan', leaves(el).map(txt).filter(function (v) { return v.length > 2; })); return true; }
      if (/^button/.test(k)) return button(el, label, screen);
    }
    return false;
  }

  function button(el, label, screen) {
    var row = el.closest('.js-row');
    switch (label) {
      case 'Masuk': return false;
      case 'Unduh laporan': location.href = 'download-report.html'; return true;
      case 'Tambah stok': location.href = 'stock-tambah.html'; return true;
      case 'Ekspor': download('stok-bahan-baku', tableRows()); return true;
      case 'Ekspor riwayat': download('riwayat-stok', tableRows()); return true;
      case 'Unduh': download(leaves(row)[0].textContent.trim().replace(/[^\w ]/g, '').replace(/ /g, '-'), [leaves(row).map(txt)]); return true;
      case 'Buat laporan manual': download('laporan-manual', tableRows()); return true;
      case 'Riwayat koreksi': dialog('Riwayat koreksi', ['TRX-261130-087 · Chinese Food · dikoreksi oleh Agus']); return true;
      case 'Catat pendapatan':
      case 'Ubah kata sandi': {
        var target = $$('input', screen).filter(function (i) {
          return label === 'Catat pendapatan' ? i.value.indexOf('TRX') === 0 : i.type === 'password';
        })[0];
        if (target) { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.focus({ preventScroll: true }); }
        return true;
      }
      case 'Reset':
      case 'Batal':
        if (page !== 'revenue' && page !== 'profile') return false;
        initial.forEach(function (p) { p[0].value = p[1]; });
        toast('Isian dikembalikan.');
        return true;
      case 'Tinjau & setujui rekomendasi':
        dialog('Setujui rekomendasi?', ['Ayam fillet +24 kg', 'Beras +25 kg', 'Minyak goreng +9 L'], [], 'Setujui', function () {
          toast('Rekomendasi disetujui (contoh).');
        });
        return true;
      case 'Simpan kata sandi': {
        var pw = $$('input', screen).map(function (i) { return i.value; });
        toast(pw.some(function (v) { return !v; }) ? 'Lengkapi semua kolom kata sandi.' :
          pw[1].length < 8 ? 'Kata sandi baru minimal 8 karakter.' :
          pw[1] !== pw[2] ? 'Konfirmasi kata sandi tidak sama.' : 'Kata sandi disimpan (contoh).');
        return true;
      }
      case 'Simpan pendapatan': toast('Pendapatan disimpan (contoh, belum ada database).'); return true;
      case 'Simpan pengaturan': toast('Pengaturan disimpan (contoh).'); return true;
      default: return false;
    }
  }

  // fase capture: dijalankan sebelum aksi dasar di atas
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.x-back, .x-menu')) $$('.x-menu').forEach(function (m) { m.remove(); });
    if (handle(e)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  window.addEventListener('scroll', function () { $$('.x-menu').forEach(function (m) { m.remove(); }); });
})();
