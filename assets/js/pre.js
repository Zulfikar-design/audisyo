/* Shared state + rendering that must happen before each page's own script. */
(function () {
  var KEY = 'audisyo:v1';
  var mem = {};
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || mem; } catch (e) { return mem; }
  }
  var state = load();
  function save() {
    mem = state;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: keep in memory */ }
  }
  state.submissions = state.submissions || [];

  var page = document.body.dataset.page;
  var all = window.PROGRAMS.slice();
  state.submissions.filter(function (s) { return s.approved; }).forEach(function (s) { all.push(s); });

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function find(slug) { return all.filter(function (p) { return p.slug === slug; })[0]; }

  window.Audisyo = { state: state, save: save, all: all, $: $, $$: $$, find: find };

  /* Admin-approved submissions appear in the category gallery */
  if (page === 'kategori') {
    var sections = { open: document.getElementById('pendaftaran-aktif'), past: document.getElementById('arsip-berlalu') };
    var templates = { open: $('article', sections.open), past: $('article', sections.past) };
    var bump = function (el) { el.textContent = el.textContent.replace(/\d+/, function (n) { return +n + 1; }); };
    state.submissions.filter(function (s) { return s.approved; }).forEach(function (p) {
      var key = p.status === 'Buka' ? 'open' : 'past';
      var card = templates[key].cloneNode(true);
      var img = $('img', card); img.src = p.img; img.alt = '';
      var media = img.parentElement;
      var caption = media.querySelector('.inset-x-0'); if (caption) caption.remove();
      var badge = media.lastElementChild;
      if (key === 'open') badge.lastElementChild.textContent = 'Pendaftaran Aktif';
      else badge.textContent = p.status;
      var title = $('h3', card); title.textContent = p.title;
      title.previousElementSibling.textContent = p.kategori;
      title.nextElementSibling.textContent = p.organizer + ' • ' + (key === 'open' ? 'Diajukan penyelenggara' : p.lokasi);
      if (key === 'open') {
        var dd = $$('dd', card); dd[0].textContent = p.lokasi; dd[1].textContent = p.date;
      } else {
        title.nextElementSibling.nextElementSibling.textContent = p.date;
      }
      $('a', card).href = 'detail.html#' + p.slug;
      templates[key].parentElement.appendChild(card);
      bump(sections[key].querySelector('h2').parentElement.nextElementSibling);
      $$('.status-tab').forEach(function (tab) {
        var f = tab.dataset.statusFilter;
        if (f === 'all' || f === (key === 'open' ? 'aktif' : 'berlalu')) bump(tab.lastElementChild);
      });
    });
  }

  /* Detail page: show the program named in the URL hash */
  if (page === 'detail') {
    var p = find(decodeURIComponent(location.hash.slice(1))) || window.PROGRAMS[0];
    window.PROGRAM = p;
    window.addEventListener('hashchange', function () { location.reload(); });
    if (p.slug !== window.PROGRAMS[0].slug) renderDetail(p);
    if (p.poster) fitPoster($('section[aria-labelledby="audition-title"] img'), p);
  }

  /* posters are shown whole instead of cropped */
  function fitPoster(img, p) {
    img.style.objectFit = 'contain';
    img.parentElement.style.background = '#001945';
    img.alt = 'Poster ' + p.title;
    var tag = img.nextElementSibling;
    if (tag) tag.lastElementChild.textContent = 'Poster program';
  }

  function renderDetail(p) {
    document.title = p.title + ' — Audisyo';
    var open = p.status === 'Buka';
    var hero = $('section[aria-labelledby="audition-title"]');
    $('img', hero).src = p.img;
    $('img', hero).alt = '';
    $('#audition-title').textContent = p.title;
    var badges = $('#audition-title').parentElement.previousElementSibling.children;
    badges[0].lastElementChild.textContent = 'Status ' + p.status;
    badges[1].firstElementChild.textContent = p.approved ? 'Diajukan penyelenggara' : 'Sumber publik';
    badges[2].firstElementChild.textContent = p.kategori;
    if (!open) badges[0].className = badges[0].className.replace('bg-status-open-bg text-on-status-open-bg', 'bg-surface-subtle text-on-surface-subtle');
    $('strong', hero).textContent = p.organizer;
    var facts = $$('p', hero).filter(function (el) { return /Pendaftaran online|Biaya pendaftaran/.test(el.textContent); });
    facts[0].textContent = p.dateLabel; facts[0].nextElementSibling.textContent = p.date;
    facts[1].nextElementSibling.textContent = p.fee;

    $('#catatan-heading').nextElementSibling.textContent = open
      ? 'Pendaftaran masih dibuka. Konfirmasikan jadwal terbaru ke penyelenggara.'
      : 'Program ini berstatus "' + p.status + '" dan ditampilkan sebagai arsip.';

    var list = $('section[aria-labelledby="syarat-heading"] ul');
    var item = list.firstElementChild.cloneNode(true);
    list.textContent = '';
    ['Kategori peserta: ' + p.kategori, 'Syarat lengkap belum tercantum, cek pengumuman resmi ' + p.organizer].forEach(function (t) {
      var li = item.cloneNode(true); li.lastElementChild.textContent = t; list.appendChild(li);
    });

    var dl = $('section[aria-labelledby="jadwal-heading"] dl');
    var row = dl.firstElementChild.cloneNode(true);
    dl.textContent = '';
    [[p.dateLabel, p.date], ['Lokasi / Jalur', p.lokasi]].forEach(function (r) {
      var el = row.cloneNode(true); $('dt', el).textContent = r[0]; $('dd', el).textContent = r[1]; dl.appendChild(el);
    });

    var sum = $$('section[aria-labelledby="ringkasan-heading"] dl > div');
    var values = [p.organizer, p.kategori, p.status, p.date, p.fee];
    sum.forEach(function (el, i) { $('dd', el).textContent = values[i]; });
    $('dt', sum[3]).textContent = p.dateLabel;

    var reg = $('#official-register-btn');
    if (!open) {
      reg.disabled = true;
      reg.firstElementChild.textContent = 'Pendaftaran tidak dibuka';
      reg.style.opacity = '.55'; reg.style.cursor = 'not-allowed';
    }
    $('#detail-bookmark-btn').setAttribute('aria-label', 'Simpan ' + p.title);
  }
})();
