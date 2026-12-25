/* Cross-page behaviour: session, bookmarks, navigation, organizer -> admin flow. Dummy data only. */
(function () {
  var A = window.Audisyo, S = A.state, $ = A.$, $$ = A.$$, save = A.save;
  var page = document.body.dataset.page;
  var SEED = ['the-icon-indonesia-season-2', 'kontes-hipdut-2026'];
  var ROLES = {
    peserta: { home: 'profil.html', name: 'Nadia Putri', label: 'Akun Saya' },
    penyelenggara: { home: 'penyelenggara.html', name: 'Penyelenggara Demo', label: 'Panel' },
    admin: { home: 'admin.html', name: 'Admin Audisyo', label: 'Admin' }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    if (!t) {
      t = el('div', 'fixed left-1/2 -translate-x-1/2 bottom-6 z-50 w-max max-w-[calc(100%-32px)] px-gutter-lg py-gutter-sm rounded-full bg-on-surface text-on-primary font-body text-label-lg shadow-lg text-center');
      t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t);
    }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2800);
  }

  /* ---------- "Profil" menu item (desktop, mobile, footer) ---------- */
  if (page !== 'admin' && page !== 'penyelenggara') {
    $$('header nav, footer nav').forEach(function (nav) {
      var ref = $('a[href="tutorial.html"]', nav);
      if (!ref) return;
      var link = ref.cloneNode(false);
      link.href = 'profil.html'; link.textContent = 'Profil';
      var mobile = /bg-primary-container/.test(link.className);
      ['text-primary', 'border-b-2', 'border-primary', 'bg-primary-container', 'text-on-primary-container'].forEach(function (c) { link.classList.remove(c); });
      var inHeader = !!nav.closest('header');
      if (inHeader && !nav.classList.contains('flex-col')) link.classList.add('text-on-surface-muted');
      if (inHeader && page === 'profil') {
        link.classList.remove('text-on-surface-muted');
        (nav.classList.contains('flex-col') || mobile ? ['bg-primary-container', 'text-on-primary-container'] : ['text-primary', 'border-b-2', 'border-primary'])
          .forEach(function (c) { link.classList.add(c); });
      }
      nav.insertBefore(link, ref.nextSibling);
    });
  }

  /* ---------- header reflects the signed-in user ---------- */
  function logout() { delete S.user; save(); location.href = 'index.html'; }
  if (S.user && page !== 'masuk') {
    var role = ROLES[S.user.role];
    $$('header a[href^="masuk.html"]').forEach(function (a) {
      if (a.textContent.trim() === 'Masuk') {
        a.href = role.home; a.firstElementChild.textContent = role.label;
      } else {
        a.href = '#keluar'; a.firstElementChild.textContent = 'Keluar';
        a.addEventListener('click', function (e) { e.preventDefault(); logout(); });
      }
    });
    if (page === 'admin' || page === 'penyelenggara') {
      var bar = $('header > div');
      var out = el('button', 'px-gutter-md min-h-[40px] rounded-full border border-outline-subtle bg-surface-card text-primary font-body text-label-lg', 'Keluar');
      out.type = 'button'; out.addEventListener('click', logout);
      bar.insertBefore(out, $('#mobile-menu-btn'));
    }
  }

  /* ---------- bookmarks ---------- */
  function saved() { return S.bookmarks || []; }
  function setSaved(slug, on) {
    var list = saved().filter(function (s) { return s !== slug; });
    if (on) list.push(slug);
    S.bookmarks = list; save();
  }
  function paint(btn, on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    ['bg-primary', 'text-on-primary'].forEach(function (c) { btn.classList.toggle(c, on); });
    ['bg-surface-card', 'text-primary'].forEach(function (c) { btn.classList.toggle(c, !on); });
    var icon = $('.material-symbols-outlined', btn);
    icon.textContent = on ? 'bookmark' : 'bookmark_border';
    icon.style.fontVariationSettings = "'FILL' " + (on ? 1 : 0);
  }
  function wireBookmark(btn, slug) {
    if (saved().indexOf(slug) > -1) paint(btn, true);
    /* runs after the page's own toggle, so aria-pressed is already updated */
    btn.addEventListener('click', function () { setSaved(slug, btn.getAttribute('aria-pressed') === 'true'); });
  }

  /* ---------- every card opens its detail page ---------- */
  $$('.audition-card').forEach(function (card) {
    var p = A.all.filter(function (x) { return x.title === card.dataset.title; })[0];
    if (!p) return;
    var url = 'detail.html#' + p.slug;
    var h = $('h3', card);
    var existing = $('a[href^="detail.html"]', card);
    if (existing) existing.href = url;
    else {
      var a = el('a', 'hover:text-primary hover:underline', h.textContent);
      a.href = url; h.textContent = ''; h.appendChild(a);
    }
    card.style.cursor = 'pointer';
    card.addEventListener('click', function (e) { if (!e.target.closest('a,button')) location.href = url; });
    var b = $('.bookmark-btn', card);
    if (b) wireBookmark(b, p.slug);
  });

  if (page === 'detail') {
    var db = $('#detail-bookmark-btn');
    if (saved().indexOf(window.PROGRAM.slug) > -1) { paint(db, true); $('#bookmark-label').textContent = 'Tersimpan'; }
    db.addEventListener('click', function () { setSaved(window.PROGRAM.slug, db.getAttribute('aria-pressed') === 'true'); });
  }

  /* ---------- "Arsip" = past programs on the category page ---------- */
  if (page === 'kategori') {
    var route = function () {
      var arsip = /^#arsip/.test(location.hash);
      $('.status-tab[data-status-filter="' + (arsip ? 'berlalu' : 'all') + '"]').click();
      if (arsip) $('#arsip-berlalu').scrollIntoView();
      $$('header nav a').forEach(function (a) {
        var active = a.getAttribute('href') === (arsip ? 'kategori.html#arsip-berlalu' : 'kategori.html');
        if (a.closest('.hidden')) {
          ['text-primary', 'border-b-2', 'border-primary'].forEach(function (c) { a.classList.toggle(c, active); });
          a.classList.toggle('text-on-surface-muted', !active);
        }
      });
    };
    window.addEventListener('hashchange', route);
    route();
  }

  /* ---------- sign in / register ---------- */
  if (page === 'masuk') {
    var enter = function (role, name, email) {
      S.user = { role: role };
      if (!S.bookmarks) S.bookmarks = SEED.slice();
      if (name) { S.profile = S.profile || {}; S.profile['input-name'] = name; }
      if (email) {
        S.profile = S.profile || {};
        S.profile[email.indexOf('@') > -1 ? 'input-email' : 'input-phone'] = email;
      }
      save(); location.href = ROLES[role].home;
    };
    var fail = function (input, msg) { toast(msg); input.focus(); };
    var submit = function (panel, isRegister) {
      var inputs = $$('input', panel);
      var idInput = inputs[isRegister ? 1 : 0], pass = inputs[inputs.length - 1];
      var id = idInput.value.trim();
      if (isRegister && !inputs[0].value.trim()) return fail(inputs[0], 'Isi nama lengkap Anda.');
      if (!/^\S+@\S+\.\S+$|^0\d{8,13}$/.test(id)) return fail(idInput, 'Isi email atau nomor HP yang valid.');
      if (!pass.value) return fail(pass, 'Isi kata sandi.');
      if (isRegister && pass.value.length < 8) return fail(pass, 'Kata sandi minimal 8 karakter.');
      var role = isRegister ? $('select', panel).value : (/^admin@/i.test(id) ? 'admin' : /^penyelenggara@/i.test(id) ? 'penyelenggara' : 'peserta');
      enter(role === 'talenta' ? 'peserta' : role, isRegister ? inputs[0].value.trim() : null, role === 'admin' || role === 'penyelenggara' ? null : id);
    };
    ['masuk', 'daftar'].forEach(function (mode) {
      var panel = $('#panel-' + mode), reg = mode === 'daftar';
      var link = $('form a[href$=".html"]:not([href^="#"])', panel);
      link.addEventListener('click', function (e) { e.preventDefault(); submit(panel, reg); });
      $('form', panel).addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); submit(panel, reg); }
      });
      var google = $$('button', panel).filter(function (b) { return /Google/.test(b.textContent); })[0];
      google.addEventListener('click', function () {
        enter(reg && $('select', panel).value === 'penyelenggara' ? 'penyelenggara' : 'peserta');
      });
    });
    $('#forgot-link').addEventListener('click', function (e) { e.preventDefault(); toast('Simulasi: tautan atur ulang kata sandi dikirim.'); });

    var demo = el('div', 'flex flex-col items-center gap-gutter-sm pt-gutter-sm border-t border-outline-subtle');
    demo.appendChild(el('span', 'font-body text-label-sm text-on-surface-muted', 'Mode prototipe: masuk cepat sebagai'));
    var row = el('div', 'flex flex-wrap justify-center gap-gutter-sm');
    [['peserta', 'Peserta'], ['penyelenggara', 'Penyelenggara'], ['admin', 'Admin']].forEach(function (r) {
      var b = el('button', 'px-gutter-md min-h-[36px] rounded-full bg-surface-subtle text-primary font-body text-label-sm hover:bg-primary-container', r[1]);
      b.type = 'button'; b.addEventListener('click', function () { enter(r[0]); }); row.appendChild(b);
    });
    demo.appendChild(row);
    $('#panel-masuk').parentElement.appendChild(demo);
    var tab = function () { if (location.hash === '#daftar') $('#tab-daftar').click(); };
    window.addEventListener('hashchange', tab); tab();
  }

  /* ---------- participant profile ---------- */
  if (page === 'profil') {
    if (!S.bookmarks) { S.bookmarks = SEED.slice(); save(); }
    var list = $('#bookmark-list'), empty = $('#bookmark-empty');
    var template = $('.saved-card', list).cloneNode(true);
    var renderSaved = function () {
      var items = saved().map(A.find).filter(Boolean);
      list.textContent = '';
      items.forEach(function (p) {
        var card = template.cloneNode(true);
        var img = $('img', card); img.src = p.img; img.alt = '';
        img.style.objectFit = p.poster ? 'contain' : '';
        img.parentElement.style.background = p.poster ? '#001945' : '';
        var title = $('h3', card); title.textContent = '';
        var a = el('a', 'hover:text-primary hover:underline', p.title); a.href = 'detail.html#' + p.slug; title.appendChild(a);
        title.nextElementSibling.textContent = p.organizer + ' • ' + p.kategori + ' • ' + p.lokasi;
        var date = title.parentElement.lastElementChild.children;
        date[0].textContent = p.dateLabel; date[1].textContent = p.date;
        var status = title.previousElementSibling.firstElementChild;
        status.lastElementChild.textContent = p.status;
        var rm = $('.remove-bookmark-btn', card);
        rm.setAttribute('aria-label', 'Hapus ' + p.title + ' dari bookmark');
        rm.addEventListener('click', function () { setSaved(p.slug, false); renderSaved(); });
        list.appendChild(card);
      });
      $('#saved-count-pill').textContent = items.length + ' Audisi Tersimpan';
      list.hidden = !items.length; empty.hidden = !!items.length;
    };
    renderSaved();

    var showName = function () {
      var name = $('#input-name').value;
      $('#profile-display-name').textContent = name;
      $('#profile-display-meta').textContent = $('#input-city').value + ' • ' + $('#input-age').value;
      var initials = name.trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
      var av = $('#profile-display-name').closest('section').querySelector('span');
      av.textContent = initials;
    };
    Object.keys(S.profile || {}).forEach(function (id) { var i = document.getElementById(id); if (i) i.value = S.profile[id]; });
    showName();
    $('#save-profile-btn').addEventListener('click', function () {
      S.profile = {};
      $$('.profile-input').forEach(function (i) { S.profile[i.id] = i.value; });
      save(); showName();
    });

    var chips = $$('.interest-chip');
    if (S.interests) chips.forEach(function (c) {
      if ((c.getAttribute('aria-pressed') === 'true') !== (S.interests.indexOf(c.dataset.interest) > -1)) c.click();
    });
    var feed = $('#bookmark-list').closest('section').nextElementSibling.querySelector('ul');
    var note = feed.firstElementChild.cloneNode(true);
    var renderFeed = function () {
      var chosen = S.interests;
      if (!chosen) return;
      var hits = A.all.filter(function (p) {
        if (p.status !== 'Buka') return false;
        if (chosen.indexOf(p.sub) > -1 && chosen.indexOf('Musik') > -1) return true;
        return p.cats.some(function (c) { return c !== 'Musik' && chosen.indexOf(c) > -1; });
      }).slice(0, 3);
      feed.textContent = '';
      (hits.length ? hits : [null]).forEach(function (p) {
        var li = note.cloneNode(true), spans = $$('div > span', li);
        spans[0].textContent = p ? p.title + ' (' + p.sub + ')' : 'Belum ada audisi terbuka';
        spans[1].textContent = p ? p.dateLabel + ': ' + p.date : 'Tambah minat untuk melihat rekomendasi.';
        feed.appendChild(li);
      });
    };
    renderFeed();
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        S.interests = chips.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.dataset.interest; });
        save(); renderFeed();
      });
    });

    $$('.notif-switch').forEach(function (sw, i) {
      S.notif = S.notif || [true, true];
      if (S.notif[i] === false) sw.click();
      sw.addEventListener('click', function () { S.notif[i] = sw.getAttribute('aria-checked') === 'true'; save(); });
    });
  }

  /* ---------- organizer submits a program ---------- */
  var TONE = 'inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm ';
  if (page === 'penyelenggara') {
    var form = $('#organizer-form');
    var side = $('aside section h2').parentElement.nextElementSibling;
    var renderMine = function () {
      $$('.mine', side).forEach(function (n) { n.remove(); });
      S.submissions.slice().reverse().forEach(function (s) {
        var first = side.querySelector(':scope > div:not(.mine)');
        var box = el('div', first.className + ' mine');
        var head = el('div', 'flex items-start justify-between gap-gutter-sm');
        head.appendChild(el('h3', 'font-headline text-headline-sm text-on-surface min-w-0 break-words', s.title));
        head.appendChild(el('span', TONE + 'shrink-0 bg-surface-subtle text-on-surface-subtle', s.approved ? 'Terverifikasi' : 'Menunggu verifikasi'));
        box.appendChild(head);
        box.appendChild(el('p', 'font-body text-body-md text-on-surface-muted', s.organizer + ' • ' + s.cats.join(', ')));
        box.appendChild(el('p', 'font-body text-label-sm text-on-surface-muted', s.dateLabel + ': ' + s.date));
        side.insertBefore(box, side.firstChild);
      });
    };
    renderMine();
    var submitBtn = $('#org-submit-btn'), feedback = $('#org-submit-feedback');
    /* capture phase so invalid input never reaches the original "success" handler */
    form.addEventListener('click', function (e) {
      if (!e.target.closest('#org-submit-btn')) return;
      e.preventDefault();
      var title = $('#org-title'), org = $('#org-name');
      var cats = $$('.org-cat-btn[aria-pressed="true"]').map(function (b) { return b.dataset.orgCat; });
      var problem = !title.value.trim() ? [title, 'Isi nama program audisi.'] : !org.value.trim() ? [org, 'Isi nama penyelenggara.'] : !cats.length ? [null, 'Pilih minimal satu kategori.'] : null;
      if (problem) {
        e.stopPropagation(); feedback.hidden = true; toast(problem[1]);
        if (problem[0]) problem[0].focus();
        return;
      }
      var subs = cats.indexOf('Musik') > -1 ? $$('.org-subcat-btn[aria-pressed="true"]').map(function (b) { return b.textContent.trim(); }) : [];
      var fields = $$('input', form);
      var lokasi = fields[2].value.trim() || 'Belum tercantum';
      var date = fields[3].value.trim() || 'Belum tercantum';
      var base = title.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      S.submissions.push({
        slug: base + '-' + Date.now().toString(36), title: title.value.trim(), organizer: org.value.trim(),
        cats: cats, sub: subs[0] || '', status: $('select', form).value, kategori: subs.join(', ') || cats.join(', '),
        lokasi: lokasi, dateLabel: 'Batas Pendaftaran', date: date, fee: 'Biaya belum tercantum',
        img: 'assets/img/mikrofon.webp', approved: false
      });
      save(); renderMine(); title.value = ''; org.value = ''; fields[2].value = fields[3].value = fields[4].value = '';
      feedback.hidden = false;
    }, true);
  }

  /* ---------- admin verifies submissions ---------- */
  if (page === 'admin') {
    var body = $('#admin-table-body');
    var rowTemplate = body.firstElementChild;
    var panel = el('section', 'bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg flex flex-col gap-gutter-md');
    var tableSection = body.closest('section');
    tableSection.parentElement.insertBefore(panel, tableSection);

    var addRow = function (s) {
      var tr = rowTemplate.cloneNode(true), td = $$('td', tr);
      tr.dataset.cats = s.cats.join(',');
      td[0].textContent = s.title; td[1].textContent = s.organizer;
      td[2].textContent = s.cats.join(', ') + (s.sub ? ' (' + s.sub + ')' : '');
      td[3].firstElementChild.textContent = s.status;
      body.appendChild(tr);
      var bump = function (n) { n.textContent = n.textContent.replace(/\d+/, function (x) { return +x + 1; }); };
      $$('main section:first-child span').filter(function (n) { return n.textContent.trim().slice(-s.status.length) === s.status; }).forEach(bump);
      $$('main p').forEach(function (p) {
        if (s.cats.indexOf(p.textContent.trim()) > -1 && p.nextElementSibling) bump(p.nextElementSibling);
      });
    };
    var renderQueue = function () {
      panel.textContent = '';
      panel.appendChild(el('h2', 'font-headline text-headline-sm text-on-surface', 'Antrean Verifikasi'));
      var pending = S.submissions.filter(function (s) { return !s.approved; });
      if (!pending.length) {
        var p = el('p', 'font-body text-body-md text-on-surface-muted', 'Tidak ada pengajuan yang menunggu. ');
        var a = el('a', 'text-primary hover:underline', 'Ajukan dari Panel Penyelenggara');
        a.href = 'penyelenggara.html'; p.appendChild(a); panel.appendChild(p);
      }
      pending.forEach(function (s) {
        var item = el('div', 'flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md rounded bg-surface border border-outline-subtle');
        var info = el('div', 'min-w-0 flex-1 basis-52 break-words');
        info.appendChild(el('p', 'font-body text-title-md text-on-surface', s.title));
        info.appendChild(el('p', 'font-body text-body-md text-on-surface-muted', s.organizer + ' • ' + s.cats.join(', ') + ' • ' + s.lokasi + ' • ' + s.date));
        item.appendChild(info);
        var actions = el('div', 'flex gap-gutter-sm');
        var no = el('button', 'px-gutter-md min-h-[40px] rounded-full border border-outline-subtle bg-surface-card text-error font-body text-label-lg', 'Tolak');
        var yes = el('button', 'px-gutter-md min-h-[40px] rounded-full bg-primary text-on-primary font-body text-label-lg', 'Setujui');
        no.type = yes.type = 'button';
        no.addEventListener('click', function () { S.submissions.splice(S.submissions.indexOf(s), 1); save(); renderQueue(); toast('Pengajuan ditolak.'); });
        yes.addEventListener('click', function () {
          s.approved = true; save(); addRow(s); renderQueue();
          $('#admin-cat-filter').dispatchEvent(new Event('change'));
          toast('Disetujui. Program kini tampil di Kategori Audisi.');
        });
        actions.appendChild(no); actions.appendChild(yes); item.appendChild(actions); panel.appendChild(item);
      });
    };
    S.submissions.filter(function (s) { return s.approved; }).forEach(addRow);
    renderQueue();
  }

  /* ---------- reset demo data (footer) ---------- */
  var footerNav = $('footer nav');
  if (footerNav) {
    var reset = el('button', (page === 'masuk' ? 'text-label-sm text-on-surface-muted' : 'text-body-md text-on-surface-muted') + ' font-body underline', 'Reset data demo');
    reset.type = 'button';
    reset.addEventListener('click', function () {
      Object.keys(S).forEach(function (k) { delete S[k]; });
      S.submissions = []; save();
      location.href = 'index.html';
    });
    footerNav.appendChild(reset);
  }
})();
