/* Rumah Belajar — logika aplikasi */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rp = n => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHECK = '<svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>';
const EYE = '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const UNDO = '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>';
const TRASH = '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';

// ---------- Tanggal (tanpa zona waktu UTC, jadi tidak bergeser sehari/sebulan) ----------
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const pad = n => String(n).padStart(2, '0');
const fmtBulan = k => { const [y, m] = k.split('-'); return `${BULAN[+m - 1]} ${y}`; };
const fmtTgl = d => { const [y, m, t] = d.split('-'); return `${+t} ${BULAN[+m - 1]} ${y}`; };
const ymNow = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const ymdNow = () => `${ymNow()}-${pad(new Date().getDate())}`;
function monthKeys(sel) {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 3);
  const keys = [];
  for (let i = 0; i < 16; i++) { keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); d.setMonth(d.getMonth() + 1); }
  if (sel && !keys.includes(sel)) keys.push(sel);
  return keys.sort();
}
const hariUTC = d => { const [y, m, t] = d.split('-').map(Number); return Date.UTC(y, m - 1, t) / 864e5; };
const selisih = (a, b) => Math.round(hariUTC(a) - hariUTC(b)); // a dikurangi b, dalam hari
const terlambat = r => r.status !== 'lunas' && !!r.jatuhTempo && r.jatuhTempo < ymdNow();
const statusDari = r => r.status === 'lunas' ? 'lunas' : terlambat(r) ? 'telat' : 'belum';
const LABEL_STATUS = { lunas: 'Lunas', belum: 'Belum lunas', telat: 'Terlambat' };
function periodeLabel(keys) {
  const u = [...new Set(keys)].sort();
  return u.length > 1 ? `${fmtBulan(u[0])} – ${fmtBulan(u[u.length - 1])}` : fmtBulan(u[0]);
}

// ---------- State ----------
let riwayat = loadRiwayat();
let filterJenis = 'all';
let currentInv = null;
let items = [];
let invBack = '#tagihan'; // halaman tujuan tombol kembali di invoice
let hal = 1; const PER_HAL = 10; // halaman aktif & jumlah tagihan per halaman di Riwayat
let focusNo = null;       // invoice yang disorot saat membuka Riwayat dari Home

function loadRiwayat() {
  try { const s = localStorage.getItem('rb_riwayat_v' + DATA_VERSION); if (s) return JSON.parse(s); } catch (e) { }
  return [...RIWAYAT_AWAL];
}
function saveRiwayat() {
  try {
    localStorage.setItem('rb_riwayat_v' + DATA_VERSION, JSON.stringify(riwayat));
    return true;
  } catch (e) {
    console.warn('Gagal menyimpan riwayat ke localStorage:', e);
    return false;
  }
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2400); }

// ---------- Router ----------
function route() {
  const name = location.hash.slice(1) || 'home';
  const id = ['home', 'paket', 'tagihan', 'riwayat', 'invoice'].includes(name) ? name : 'home';
  if (id === 'invoice' && !currentInv) return (location.hash = '#home');
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + id));
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === id || (id === 'invoice' && a.dataset.nav === (invBack === '#riwayat' ? 'riwayat' : 'tagihan'))));
  $('#links').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  if (id === 'home') renderDashboard();
  if (id === 'riwayat') { hal = 1; filterRiwayat(); }
  if (id === 'invoice') fitInvoice();
  window.scrollTo({ top: 0 });
  if (id === 'riwayat' && focusNo) {
    const tr = $$('#histList tr').find(t => t.dataset.no === focusNo); focusNo = null;
    if (tr) { tr.classList.add('flash'); tr.scrollIntoView({ block: 'center' }); setTimeout(() => tr.classList.remove('flash'), 2400); }
  }
}
window.addEventListener('hashchange', route);
window.addEventListener('resize', fitInvoice);

// ---------- Dashboard ----------
const lineJenis = l => l.jenis || PAKET.find(p => p.nama === l.nama)?.jenis || 'lain';
function renderDashboard() {
  const total = riwayat.reduce((a, r) => a + r.total, 0);
  const siswa = new Set(riwayat.map(r => r.nama.trim().toLowerCase())).size;
  $('#stats').innerHTML = [
    ['Total siswa', siswa, ''], ['Total tagihan', riwayat.length, ''],
    ['Paket aktif', PAKET.length, ''], ['Total pendapatan', rp(total), 'hl']
  ].map(([l, v, c]) => `<div class="stat ${c}"><span>${l}</span><strong>${v}</strong></div>`).join('');

  // Pendapatan dihitung per rincian (bukan per invoice), jadi invoice campuran tetap akurat
  const per = {};
  riwayat.forEach(r => r.items.forEach(l => { const j = lineJenis(l); per[j] = (per[j] || 0) + l.harga * (l.qty || 1) - (l.diskon || 0); }));
  const max = Math.max(1, ...Object.values(per));
  const daftar = [...JENIS.filter(j => j.id !== 'all'), { id: 'lain', nama: 'Biaya lain' }];
  $('#bars').innerHTML = daftar.map(j => {
    const v = per[j.id] || 0, klik = j.id !== 'lain';
    return `<div class="bar ${klik ? '' : 'static'}" data-j="${j.id}" ${klik ? `title="Lihat paket ${j.nama}"` : ''}><div class="bar-top"><span>${j.nama}</span><span>${rp(v)}</span></div><div class="bar-track"><div class="bar-fill" style="width:0" data-w="${v / max * 100}%"></div></div></div>`;
  }).join('');
  requestAnimationFrame(() => $$('.bar-fill').forEach(b => b.style.width = b.dataset.w));
  $$('.bar:not(.static)').forEach(b => b.onclick = () => { filterJenis = b.dataset.j; renderPaket(); location.hash = '#paket'; });
  renderInvList();
}
function renderInvList() {
  const q = $('#searchInv').value.trim().toLowerCase();
  const list = [...riwayat].reverse().filter(r => r.nama.toLowerCase().includes(q)).slice(0, 8);
  $('#invList').innerHTML = list.length ? list.map(invRow).join('') : '<li class="empty">Tagihan tidak ditemukan.</li>';
  bindInvRows($('#invList'));
}
function invRow(r) {
  const s = statusDari(r);
  const info = r.jatuhTempo ? `Jatuh tempo ${fmtTgl(r.jatuhTempo)}` : r.bulan;
  return `<li><button class="inv-item" data-no="${esc(r.no)}" title="Lihat di Riwayat"><span class="avatar">${esc(r.nama[0].toUpperCase())}</span>
     <div><b>${esc(r.nama)}</b><small>${esc(r.kelas)} · ${esc(info)}</small></div><span class="amt">${rp(r.total)}<em class="st ${s === 'lunas' ? 'ok' : 'no'}">${LABEL_STATUS[s]}</em></span></button></li>`;
}
// Klik tagihan di Home membuka halaman Riwayat dan menyorot barisnya
function bukaDiRiwayat(no) {
  focusNo = no;
  $('#fCari').value = ''; $('#fStatus').value = ''; $('#fTanggal').value = '';
  location.hash = '#riwayat';
}
function bindInvRows(box) {
  $$('.inv-item', box).forEach(b => b.onclick = () => bukaDiRiwayat(b.dataset.no));
}
$('#searchInv').addEventListener('input', renderInvList);

// ---------- Riwayat ----------
// tanggal tiap rincian (tagihan lama tanpa tanggal rincian memakai tanggal terbit)
const tglRincian = r => [...new Set(r.items.map(l => l.tgl || r.tanggal))].sort();
function filterRiwayat() {
  const q = $('#fCari').value.trim().toLowerCase(), status = $('#fStatus').value, tgl = $('#fTanggal').value;
  $('#fTanggal').parentElement.classList.toggle('kosong', !tgl);
  const semua = riwayat.filter(r =>
    [r.nama, r.sekolah].some(v => String(v || '').toLowerCase().includes(q)) &&
    (!status || (status === 'belum' ? r.status !== 'lunas' : statusDari(r) === status)) &&
    (!tgl || tglRincian(r).includes(tgl))
  ).reverse();
  if (focusNo) { const i = semua.findIndex(r => r.no === focusNo); if (i >= 0) hal = Math.floor(i / PER_HAL) + 1; }
  const maks = Math.max(1, Math.ceil(semua.length / PER_HAL));
  hal = Math.min(Math.max(1, hal), maks);
  const list = semua.slice((hal - 1) * PER_HAL, hal * PER_HAL);
  renderPager(semua.length, maks);
  $('#histList').innerHTML = list.length ? list.map(r => {
    const s = statusDari(r), lunas = s === 'lunas';
    return `<tr data-no="${esc(r.no)}" class="${s === 'telat' ? 'late' : ''}">
      <td><b>${esc(r.nama)}</b><small>${esc(r.kelas)} · ${esc(r.sekolah || '-')}</small><small>${esc(r.no)}</small></td>
      <td data-l="Tanggal">${tglRincian(r).map(fmtTgl).join('<br>')}</td>
      <td data-l="Jatuh tempo">${r.jatuhTempo ? `<div><span class="jt-date">${fmtTgl(r.jatuhTempo)}</span>${jtInfo(r)}</div>` : '<span class="jt-none">–</span>'}</td>
      <td data-l="Total"><b>${rp(r.total)}</b></td>
      <td data-l="Status"><span class="badge ${s}">${LABEL_STATUS[s]}</span></td>
      <td><div class="aksi">
        <button type="button" class="btn btn-primary sm" data-act="lihat" title="Buka invoice">${EYE} Lihat</button>
        ${lunas
          ? `<button type="button" class="btn btn-ghost sm" data-act="status" title="Kembalikan ke belum lunas">${UNDO} Batal lunas</button>`
          : `<button type="button" class="btn btn-ok sm" data-act="status" title="Tandai tagihan ini sudah dibayar">${CHECK} Tandai lunas</button>`}
        <button type="button" class="btn btn-danger sm" data-act="hapus" title="Hapus tagihan">${TRASH} Hapus</button>
      </div></td></tr>`;
  }).join('') : `<tr><td colspan="6" class="empty">${riwayat.length ? 'Tagihan tidak ditemukan.' : 'Belum ada tagihan.'}</td></tr>`;
}
function renderPager(total, maks) {
  const p = $('#pager');
  if (!total) { p.innerHTML = ''; return; }
  const dari = (hal - 1) * PER_HAL + 1, ke = Math.min(hal * PER_HAL, total), nomor = [];
  for (let i = 1; i <= maks; i++) {
    if (i === 1 || i === maks || Math.abs(i - hal) <= 1) nomor.push(i);
    else if (nomor[nomor.length - 1] !== '…') nomor.push('…');
  }
  p.innerHTML = `<span class="pg-info">Menampilkan ${dari}–${ke} dari ${total} tagihan</span>
    <div class="pg-nav" role="navigation" aria-label="Halaman riwayat">
      <button type="button" class="pg-btn" data-p="${hal - 1}" ${hal === 1 ? 'disabled' : ''}>‹ Sebelumnya</button>
      ${nomor.map(n => n === '…' ? '<span class="pg-gap">…</span>' : `<button type="button" class="pg-btn num ${n === hal ? 'on' : ''}" data-p="${n}" ${n === hal ? 'aria-current="page"' : ''}>${n}</button>`).join('')}
      <button type="button" class="pg-btn" data-p="${hal + 1}" ${hal === maks ? 'disabled' : ''}>Berikutnya ›</button>
    </div>`;
}
$('#pager').addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b || b.disabled) return;
  hal = +b.dataset.p; filterRiwayat();
  $('#view-riwayat .panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
function jtInfo(r) {
  if (r.status === 'lunas') return '';
  const d = selisih(r.jatuhTempo, ymdNow());
  if (d < 0) return `<small class="jt late">Terlambat ${-d} hari</small>`;
  if (d === 0) return '<small class="jt soon">Jatuh tempo hari ini</small>';
  return `<small class="jt ${d <= 3 ? 'soon' : ''}">${d} hari lagi</small>`;
}
['fCari', 'fStatus', 'fTanggal'].forEach(id => ['input', 'change'].forEach(ev => $('#' + id).addEventListener(ev, () => { hal = 1; filterRiwayat(); })));
// klik di mana saja pada kotak tanggal langsung membuka kalender
$('#fTanggal').addEventListener('click', e => { try { e.target.showPicker(); } catch (err) { } });
$('#histList').addEventListener('click', e => {
  const btn = e.target.closest('[data-act]'); if (!btn) return;
  const r = riwayat.find(x => x.no === btn.closest('tr').dataset.no); if (!r) return;
  const act = btn.dataset.act;
  if (act === 'lihat') { currentInv = r; return showInvoice('#riwayat'); }
  if (act === 'status') r.status = r.status === 'lunas' ? 'belum' : 'lunas';
  else {
    if (!confirm(`Hapus tagihan ${r.no} a.n. ${r.nama}? Data tidak bisa dikembalikan.`)) return;
    riwayat = riwayat.filter(x => x !== r);
    if (currentInv === r) currentInv = null;
  }
  const saved = saveRiwayat();
  filterRiwayat();
  toast(!saved ? 'Gagal tersimpan ke penyimpanan browser' : act === 'hapus' ? 'Tagihan dihapus' : 'Status diubah');
});

// ---------- Paket ----------
function renderPaket() {
  $('#chips').innerHTML = JENIS.map(j => `<button class="chip ${j.id === filterJenis ? 'active' : ''}" data-j="${j.id}">${j.nama}</button>`).join('');
  $$('.chip').forEach(c => c.onclick = () => { filterJenis = c.dataset.j; renderPaket(); });
  const list = PAKET.filter(p => filterJenis === 'all' || p.jenis === filterJenis);
  $('#cards').innerHTML = list.map(p => `
    <article class="card">
      <span class="tag">${JENIS.find(j => j.id === p.jenis).nama}</span>
      <h3>${p.nama}</h3>
      <div class="sub">${[p.ket, p.pertemuan ? p.pertemuan + 'x pertemuan' : ''].filter(Boolean).join(' · ')}</div>
      <div class="price">${rp(p.harga)} <small>${p.ket === 'Modul' ? '/ modul' : '/ bulan'}</small></div>
      <button class="btn btn-primary" data-id="${p.id}">Pilih paket</button>
    </article>`).join('');
  $$('.card .btn').forEach(b => b.onclick = () => { resetForm(b.dataset.id); location.hash = '#tagihan'; });
}

// ---------- Form tagihan ----------
const form = $('#form');
form.elements.kelas.innerHTML = '<option value="">Pilih kelas</option>' + KELAS.map(k => `<option>${k}</option>`).join('');

const CHEV = '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
const digits = s => String(s).replace(/\D/g, '');
const fmtNum = n => (n ? Number(n).toLocaleString('id-ID') : '');

// Dropdown custom: daftar panjang bisa di-scroll, dikelompokkan per kategori
function grupRincian() {
  return [
    ...JENIS.filter(j => j.id !== 'all').map(j => ({ label: j.nama, opts: PAKET.filter(p => p.jenis === j.id).map(p => ({ v: p.id, t: p.nama, s: rp(p.harga) })) })),
    { label: 'Biaya lain', opts: BIAYA_LAIN.map(b => ({ v: b.id, t: b.nama, s: rp(b.harga) })) },
    { label: '', opts: [{ v: 'custom', t: 'Isi sendiri…', s: '' }] }
  ].filter(g => g.opts.length);
}
function ddHTML(f, value, groups, ph) {
  let cur = null; groups.forEach(g => g.opts.forEach(o => { if (o.v === value) cur = o; }));
  const label = cur ? `${esc(cur.t)}${cur.s ? ` <small>${esc(cur.s)}</small>` : ''}` : esc(ph);
  return `<div class="dd" data-f="${f}"><button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="${cur ? '' : 'ph'}">${label}</span>${CHEV}</button>
    <div class="dd-menu" role="listbox">${groups.map(g => (g.label ? `<div class="dd-group">${esc(g.label)}</div>` : '') +
    g.opts.map(o => `<button type="button" role="option" class="dd-opt ${o.v === value ? 'on' : ''}" data-v="${o.v}"><span>${esc(o.t)}</span><small>${esc(o.s || '')}</small></button>`).join('')).join('')}</div></div>`;
}
function closeDd(except) { $$('.dd.open').forEach(d => { if (d !== except) { d.classList.remove('open'); $('.dd-btn', d).setAttribute('aria-expanded', 'false'); } }); }
function toggleDd(dd) {
  const open = !dd.classList.contains('open'); closeDd(dd);
  dd.classList.toggle('open', open); $('.dd-btn', dd).setAttribute('aria-expanded', open);
  if (!open) return;
  const r = dd.getBoundingClientRect(), below = innerHeight - r.bottom;
  dd.classList.toggle('up', below < 300 && r.top > below);
  const m = $('.dd-menu', dd), on = $('.dd-opt.on', dd); if (on) m.scrollTop = on.offsetTop - m.clientHeight / 2;
}
document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeDd(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDd(); });

function resolve(it) {
  let r = null;
  if (it.sel === 'custom') r = { nama: (it.nama || '').trim() || 'Rincian lain', harga: it.harga || 0, jenis: 'lain' };
  else {
    const p = PAKET.find(x => x.id === it.sel), b = BIAYA_LAIN.find(x => x.id === it.sel);
    if (p) r = { nama: p.nama, harga: p.harga, jenis: p.jenis }; else if (b) r = { nama: b.nama, harga: b.harga, jenis: 'lain' };
  }
  if (!r) return null;
  const d = it.dtype === 'pct' ? Math.round(r.harga * Math.min(it.diskon || 0, 100) / 100) : Math.min(it.diskon || 0, r.harga);
  return { ...r, diskon: d, jumlah: r.harga - d };
}
function itemError(it) {
  if (!it.sel) return 'Pilih rincian SPP';
  if (!it.tgl) return 'Pilih tanggal';
  if (it.sel === 'custom') {
    if (!(it.nama || '').trim()) return 'Isi nama rincian';
    if (!(it.harga > 0)) return 'Isi harga lebih dari 0';
  }
  return '';
}
function newItem(sel = '') { return { sel, tgl: items.length ? items[items.length - 1].tgl : ymdNow(), diskon: 0, dtype: 'rp', err: '' }; }

function renderItems(focusLast = false) {
  $('#items').innerHTML = items.map((it, i) => `
    <div class="item ${it.err ? 'invalid' : ''}" data-i="${i}">
      ${ddHTML('sel', it.sel, grupRincian(), 'Pilih rincian')}
      <input type="date" class="date-in" data-f="tgl" value="${esc(it.tgl || '')}" aria-label="Tanggal" title="Pilih tanggal">

      <button type="button" class="del" data-del="${i}" aria-label="Hapus rincian" title="Hapus">${TRASH}</button>
      ${it.sel === 'custom' ? `<div class="custom">
        <input data-f="nama" placeholder="Nama rincian (mis. Les tambahan)" value="${esc(it.nama || '')}" aria-label="Nama rincian" autocomplete="off">
        <div class="money"><span>Rp</span><input data-f="harga" inputmode="numeric" placeholder="Harga" value="${fmtNum(it.harga)}" aria-label="Harga" autocomplete="off"></div></div>` : ''}
      <div class="item-foot">
        <div class="disc"><span>Diskon</span>
          <div class="money">${it.dtype === 'pct' ? '' : '<span>Rp</span>'}<input data-f="diskon" inputmode="numeric" placeholder="0" value="${fmtNum(it.diskon)}" aria-label="Diskon" autocomplete="off"></div>
          <div class="seg" role="group" aria-label="Jenis diskon"><button type="button" data-dtype="rp" class="${it.dtype === 'pct' ? '' : 'on'}">Rp</button><button type="button" data-dtype="pct" class="${it.dtype === 'pct' ? 'on' : ''}">%</button></div>
        </div>
        <div class="sub">Subtotal <b>${rp(resolve(it)?.jumlah || 0)}</b></div>
      </div>
      <small class="err">${esc(it.err || '')}</small>
    </div>`).join('');
  updateTotal();
  if (focusLast) $$('#items .item').pop()?.querySelector('.dd-btn').focus();
}
function updateTotal() {
  $('#total').textContent = rp(items.reduce((a, it) => a + (resolve(it)?.jumlah || 0), 0));
  $$('.item').forEach(el => { $('.sub b', el).textContent = rp(resolve(items[el.dataset.i])?.jumlah || 0); });
}
$('#items').addEventListener('click', e => {
  const row = e.target.closest('.item'); if (!row) return; const i = +row.dataset.i;
  const del = e.target.closest('[data-del]');
  if (del) { items.splice(i, 1); if (!items.length) items.push(newItem()); return renderItems(); }
  const seg = e.target.closest('[data-dtype]');
  if (seg) { items[i].dtype = seg.dataset.dtype; items[i].diskon = 0; return renderItems(); }
  const opt = e.target.closest('.dd-opt');
  if (opt) { const f = opt.closest('.dd').dataset.f; items[i][f] = opt.dataset.v; if (f === 'sel') items[i].err = ''; return renderItems(); }
  const btn = e.target.closest('.dd-btn'); if (btn) toggleDd(btn.closest('.dd'));
});
// Input uang: otomatis berformat 1.500.000, hanya angka, kursor tidak loncat
$('#items').addEventListener('input', e => {
  const f = e.target.dataset.f, row = e.target.closest('.item'); if (!f) return;
  const it = items[row.dataset.i];
  if (f === 'nama') it.nama = e.target.value;
  else if (f === 'tgl') it.tgl = e.target.value;
  else {
    const el = e.target, before = digits(el.value.slice(0, el.selectionStart)).length;
    let n = Math.min(+digits(el.value) || 0, 999999999);
    if (f === 'diskon' && it.dtype === 'pct') n = Math.min(n, 100);
    it[f] = n; el.value = fmtNum(n);
    let pos = 0, c = 0; while (pos < el.value.length && c < before) { if (/\d/.test(el.value[pos])) c++; pos++; }
    el.setSelectionRange(pos, pos);
  }
  it.err = ''; row.classList.remove('invalid'); updateTotal();
});
$('#addItem').onclick = () => { items.push(newItem()); renderItems(true); };

form.addEventListener('input', e => { const t = e.target.closest('.tgl'); if (t) t.classList.toggle('kosong', !e.target.value); });
form.addEventListener('change', e => { const t = e.target.closest('.tgl'); if (t) t.classList.toggle('kosong', !e.target.value); });
// klik di mana saja pada kotak tanggal langsung membuka kalender
form.elements.jatuhTempo.addEventListener('click', e => { try { e.target.showPicker(); } catch (err) { } });

function resetForm(selPaket = '') {
  form.reset();
  $$('.tgl', form).forEach(t => t.classList.add('kosong'));
  $$('.field', form).forEach(f => f.classList.remove('invalid'));
  items = []; items = [newItem(selPaket)]; renderItems();
}
form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  ['nama', 'kelas', 'sekolah', 'jatuhTempo'].forEach(n => {
    const bad = !form.elements[n].value.trim(); form.elements[n].closest('.field').classList.toggle('invalid', bad); if (bad) ok = false;
  });
  items.forEach(it => { it.err = itemError(it); if (it.err) ok = false; });
  renderItems();
  if (!ok) { toast('Lengkapi data yang ditandai merah'); return $('.field.invalid input, .field.invalid select, .item.invalid .dd-btn, .item.invalid input')?.focus(); }

  const lines = items.map(it => { const r = resolve(it); return { nama: r.nama, harga: r.harga, qty: 1, diskon: r.diskon, dpersen: it.dtype === 'pct' ? it.diskon : 0, jenis: r.jenis, key: it.tgl.slice(0, 7), bulan: fmtBulan(it.tgl.slice(0, 7)), tgl: it.tgl }; });
  const ymd = ymdNow(); let n = riwayat.filter(r => r.tanggal === ymd).length + 1, no;
  do { no = `INV-${ymd.replaceAll('-', '')}-${pad(n++).padStart(3, '0')}`; } while (riwayat.some(r => r.no === no));
  currentInv = {
    no, tanggal: ymd, jatuhTempo: form.elements.jatuhTempo.value, status: 'belum', nama: form.elements.nama.value.trim(), kelas: form.elements.kelas.value, sekolah: form.elements.sekolah.value.trim(),
    bulan: periodeLabel(lines.map(l => l.key)), items: lines,
    total: lines.reduce((a, l) => a + l.harga * l.qty - l.diskon, 0)
  };
  riwayat.push(currentInv);
  if (!saveRiwayat()) {
    toast('Peringatan: gagal menyimpan ke browser (penyimpanan penuh)');
  }
  resetForm();            // form kosong lagi, jadi tidak membuat invoice dobel
  showInvoice('#tagihan');
});

// ---------- Invoice ----------
function showInvoice(back = invBack) {
  invBack = back;
  const r = currentInv;
  const jml = l => l.harga * (l.qty || 1) - (l.diskon || 0);
  const ada = r.items.some(l => l.diskon > 0);
  const sub = r.items.reduce((a, l) => a + l.harga * (l.qty || 1), 0), dsk = r.items.reduce((a, l) => a + (l.diskon || 0), 0);
  $('#invNo').textContent = r.no;
  $('#backInv').setAttribute('href', back);
  $('#backInv').title = { '#home': 'Kembali ke Home', '#riwayat': 'Kembali ke Riwayat' }[back] || 'Buat tagihan baru';
  const lunas = r.status === 'lunas';
  $('#stBelum').classList.toggle('on', !lunas); $('#stLunas').classList.toggle('on', lunas);
  const tglItem = l => l.tgl ? fmtTgl(l.tgl) : (l.bulan || r.bulan);
  $('#invoice').innerHTML = `
    <div class="inv-top">
      <div class="inv-brand">
        <img src="${LOGO_INV}" alt="Logo ${esc(USAHA.nama)}">
        <div><h3>${esc(USAHA.nama)}</h3><p class="tag">${esc(USAHA.tagline)}</p><p class="addr">${esc(USAHA.alamat)}</p></div>
      </div>
      <div class="inv-title"><h2>INVOICE</h2><span class="inv-status ${lunas ? 'ok' : 'no'}">${lunas ? 'LUNAS' : 'BELUM LUNAS'}</span></div>
    </div>
    <div class="inv-meta">
      <div class="box">
        <h4>Ditagihkan kepada</h4>
        <dl><dt>Nama siswa</dt><dd>${esc(r.nama)}</dd><dt>Kelas</dt><dd>${esc(r.kelas)}</dd><dt>Asal sekolah</dt><dd>${esc(r.sekolah)}</dd></dl>
      </div>
      <div class="box">
        <h4>Detail invoice</h4>
        <dl><dt>No. invoice</dt><dd>${esc(r.no)}</dd><dt>Tanggal terbit</dt><dd>${fmtTgl(r.tanggal)}</dd><dt>Jatuh tempo</dt><dd>${jatuhTempoHTML(r)}</dd></dl>
      </div>
    </div>
    <table class="inv-table">
      <thead><tr><th class="no">No</th><th>Rincian SPP</th><th>Tanggal</th>${ada ? '<th class="r">Harga</th><th class="r">Diskon</th>' : ''}<th class="r">Jumlah</th></tr></thead>
      <tbody>${r.items.map((l, i) => `<tr><td class="no">${i + 1}</td><td>${esc(l.nama)}</td><td>${esc(tglItem(l))}</td>${ada ? `<td class="r">${rp(l.harga * (l.qty || 1))}</td><td class="r">${l.diskon > 0 ? '−' + rp(l.diskon) + (l.dpersen ? `<small>${l.dpersen}%</small>` : '') : '–'}</td>` : ''}<td class="r">${rp(jml(l))}</td></tr>`).join('')}</tbody>
    </table>
    <div class="inv-sum">
      ${ada ? `<div><span>Subtotal</span><span>${rp(sub)}</span></div><div><span>Total diskon</span><span>−${rp(dsk)}</span></div>` : ''}
      <div class="grand"><span>Total tagihan</span><strong>${rp(r.total)}</strong></div>
    </div>
    <div class="inv-pay">
      <h4>Informasi pembayaran</h4>
      <p>Transfer ke rekening <b>${esc(USAHA.bank)} ${esc(USAHA.rekening)}</b><br>a.n. <b>${esc(USAHA.atasNama)}</b></p>
      ${lunas ? '<p class="paid-note">Pembayaran telah diterima. Terima kasih.</p>' : ''}
    </div>
    <div class="inv-foot">Terima kasih telah mempercayakan pendidikan putra/putri Anda kepada ${esc(USAHA.nama)}.</div>`;
  if (location.hash === '#invoice') fitInvoice(); else location.hash = '#invoice';
}
function jatuhTempoHTML(r) {
  return r.jatuhTempo ? fmtTgl(r.jatuhTempo) : '–'; // tagihan lama belum punya jatuh tempo
}
// Di layar kecil, invoice diperkecil agar muat (tanpa scroll samping). Hasil download tetap ukuran penuh.
function fitInvoice() {
  const box = $('#invScroll'), fr = $('#invFrame'); const cw = box.clientWidth; if (!cw) return;
  const s = Math.min(1, cw / 794);
  fr.style.transform = `scale(${s})`; fr.style.marginLeft = Math.max(0, (cw - 794 * s) / 2) + 'px';
  box.style.height = fr.offsetHeight * s + 'px';
}
async function capture() {
  if (document.fonts?.ready) await document.fonts.ready;
  return html2canvas($('#invoice'), {
    scale: 3, backgroundColor: '#ffffff', useCORS: true, windowWidth: 794,
    onclone: d => { const f = d.getElementById('invFrame'); f.style.transform = 'none'; f.style.margin = '0'; f.style.border = '0'; f.style.boxShadow = 'none'; }
  });
}
async function download(type) {
  const btn = $(type === 'pdf' ? '#dlPdf' : '#dlPng'); const old = btn.innerHTML; btn.disabled = true; btn.textContent = 'Memproses…';
  try {
    const canvas = await capture(); const name = `${currentInv.no}-${currentInv.nama.replace(/\s+/g, '_')}`;
    if (type === 'png') {
      const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = name + '.png'; a.click();
    } else {
      const { jsPDF } = window.jspdf; const w = 595.28, h = canvas.height * w / canvas.width;
      const pdf = new jsPDF({ unit: 'pt', format: [w, Math.max(h, 841.89)], compress: true });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, h); pdf.save(name + '.pdf');
    }
    toast('Invoice berhasil diunduh');
  } catch (err) { console.error(err); toast('Gagal mengunduh, coba lagi'); }
  btn.disabled = false; btn.innerHTML = old;
}
$$('.status-seg button').forEach(b => b.onclick = () => {
  if (!currentInv) return;
  currentInv.status = b.dataset.status;
  const saved = saveRiwayat();
  showInvoice();
  if (!saved) {
    toast('Status diubah, tapi gagal tersimpan ke penyimpanan browser');
  } else {
    toast(currentInv.status === 'lunas' ? 'Status diubah: Lunas' : 'Status diubah: Belum lunas');
  }
});
$('#dlPdf').onclick = () => download('pdf');
$('#dlPng').onclick = () => download('png');

// ---------- Navbar mobile & init ----------
$('#burger').onclick = () => { const o = $('#links').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); };
$('#navLogo').src = LOGO;
$('#footer').textContent = `© 2026 ${USAHA.nama} · ${USAHA.alamat}`;
renderPaket(); resetForm(); route();