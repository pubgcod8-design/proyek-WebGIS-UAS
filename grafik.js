// Grafik statistik per kecamatan (membutuhkan: map, Leaflet, dan data json_ dari qgis2web)
window.addEventListener('load', function () {
  const NAMA_FIELD = 'WADMKC';                       // kolom nama kecamatan
  const ABAIKAN = /kode|^kd|_kd|^id$|fid|objectid|shape|^no$|^cod/i; // kolom angka yang bukan statistik
  const CHART_JS = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';

  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const label = k => k.replace(/_/g, ' ');

  // Kumpulkan fitur kecamatan dari data hasil ekspor QGIS
  const fitur = [];
  Object.keys(window).filter(k => k.indexOf('json_') === 0).forEach(k => {
    const fc = window[k];
    if (fc && Array.isArray(fc.features))
      fc.features.forEach(f => { if (f.properties && f.properties[NAMA_FIELD] != null) fitur.push(f); });
  });
  if (!fitur.length) return;

  // Deteksi otomatis kolom angka (jumlah penduduk, kepadatan, luas, jumlah desa, dst.)
  const kolom = Object.keys(fitur[0].properties).filter(k =>
    k !== NAMA_FIELD && !ABAIKAN.test(k) &&
    fitur.filter(f => { const v = f.properties[k]; return v !== null && v !== '' && isFinite(Number(v)); }).length >= fitur.length * 0.8);
  if (!kolom.length) return;

  // Tombol dan panel
  const tombol = document.createElement('button');
  tombol.textContent = 'Grafik';
  tombol.style.cssText = 'position:fixed;bottom:28px;left:10px;z-index:9999;padding:9px 14px;border:0;border-radius:6px;' +
    'background:#a8482a;color:#f2ead7;font:600 14px system-ui,sans-serif;box-shadow:0 1px 5px #0004;cursor:pointer';
  const panel = document.createElement('div');
  panel.style.cssText = 'display:none;position:fixed;z-index:10000;left:50%;top:50%;transform:translate(-50%,-50%);' +
    'width:min(760px,94vw);max-height:90vh;background:#fff;border-radius:8px;box-shadow:0 8px 40px #0007;' +
    'font:14px system-ui,sans-serif;flex-direction:column';
  panel.innerHTML =
    '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;border-bottom:1px solid #ddd">' +
    '<b style="flex:1;min-width:150px">Statistik per kecamatan</b>' +
    '<select id="gk-kol">' + kolom.map(k => '<option value="' + h(k) + '">' + h(label(k)) + '</option>').join('') + '</select>' +
    '<select id="gk-urut"><option value="desc">Terbesar</option><option value="asc">Terkecil</option><option value="abc">A-Z</option></select>' +
    '<button id="gk-tutup" style="border:0;background:#eee;border-radius:4px;padding:6px 10px;cursor:pointer">&#10005;</button></div>' +
    '<div id="gk-ring" style="padding:8px 14px;color:#444;line-height:1.5"></div>' +
    '<div style="overflow:auto;flex:1;min-height:0;padding:0 14px 14px"><div id="gk-wrap" style="position:relative"><canvas id="gk-canvas"></canvas></div></div>';
  document.body.appendChild(tombol);
  document.body.appendChild(panel);

  const $ = id => document.getElementById(id);
  let chart = null;

  function zoom(f) {
    panel.style.display = 'none';
    map.fitBounds(L.geoJSON(f).getBounds(), { maxZoom: 11, padding: [30, 30] });
  }

  function gambar() {
    const k = $('gk-kol').value, urut = $('gk-urut').value;
    const data = fitur.map(f => ({ f, nama: f.properties[NAMA_FIELD], v: Number(f.properties[k]) }))
      .filter(d => isFinite(d.v));
    data.sort(urut === 'abc' ? (a, b) => String(a.nama).localeCompare(String(b.nama))
      : urut === 'asc' ? (a, b) => a.v - b.v : (a, b) => b.v - a.v);

    const total = data.reduce((s, d) => s + d.v, 0);
    const mx = data.reduce((a, b) => (b.v > a.v ? b : a));
    const mn = data.reduce((a, b) => (b.v < a.v ? b : a));
    $('gk-ring').innerHTML =
      (/padat|rasio|persen|rata/i.test(k) ? '' : 'Jumlah: <b>' + fmt(total) + '</b> &nbsp; ') +
      'Rata-rata: <b>' + fmt(total / data.length) + '</b><br>' +
      'Tertinggi: <b>' + h(mx.nama) + ' (' + fmt(mx.v) + ')</b> &nbsp; Terendah: <b>' + h(mn.nama) + ' (' + fmt(mn.v) + ')</b>';

    $('gk-wrap').style.height = Math.max(280, data.length * 26 + 40) + 'px';
    if (chart) chart.destroy();
    chart = new Chart($('gk-canvas'), {
      type: 'bar',
      data: { labels: data.map(d => d.nama),
        datasets: [{ label: label(k), data: data.map(d => d.v), backgroundColor: '#a8482a' }] },
      options: {
        indexAxis: 'y', maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => fmt(c.parsed.x) } } },
        scales: { x: { ticks: { callback: v => fmt(v) } } },
        onClick: (e, els) => { if (els.length) zoom(data[els[0].index].f); },
        onHover: (e, els) => { e.native.target.style.cursor = els.length ? 'pointer' : 'default'; }
      }
    });
  }

  function siap(fn) {
    if (window.Chart) { fn(); return; }
    const s = document.createElement('script');
    s.src = CHART_JS; s.onload = fn;
    s.onerror = () => { $('gk-ring').textContent = 'Gagal memuat Chart.js. Periksa koneksi internet.'; };
    document.head.appendChild(s);
  }

  tombol.addEventListener('click', () => { panel.style.display = 'flex'; siap(gambar); });
  $('gk-tutup').addEventListener('click', () => { panel.style.display = 'none'; });
  $('gk-kol').addEventListener('change', () => siap(gambar));
  $('gk-urut').addEventListener('change', () => siap(gambar));
});
