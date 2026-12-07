// Pencarian kecamatan untuk peta qgis2web (membutuhkan variabel global: map)
// Dijalankan setelah seluruh halaman (Leaflet, peta, dan data) selesai dimuat
window.addEventListener('load', function () {
  // Kolom yang dicari. Untuk menambah pencarian kode kecamatan, isi nama kolomnya,
  // contoh: ['WADMKC', 'KODE_KEC']. Kolom pertama dipakai sebagai nama yang ditampilkan.
  const CARI_FIELD = ['WADMKC'];
  const NAMA_FIELD = CARI_FIELD[0];

  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const punya = f => f.properties && CARI_FIELD.some(k => f.properties[k] != null);

  // Kumpulkan fitur dari data hasil ekspor QGIS (variabel json_...)
  const fitur = [];
  Object.keys(window).filter(k => k.indexOf('json_') === 0).forEach(k => {
    const fc = window[k];
    if (fc && Array.isArray(fc.features)) fc.features.forEach(f => { if (punya(f)) fitur.push(f); });
  });
  if (!fitur.length) map.eachLayer(l => { if (l.feature && punya(l.feature)) fitur.push(l.feature); });

  // Kotak pencarian
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:10px;left:60px;z-index:9999;width:min(280px,calc(100vw - 70px));font:14px system-ui,sans-serif';
  box.innerHTML =
    '<input type="search" placeholder="Cari kecamatan..." autocomplete="off" ' +
    'style="width:100%;padding:9px 12px;border:0;border-radius:6px;box-shadow:0 1px 5px #0004;box-sizing:border-box;font:inherit">' +
    '<ul style="list-style:none;margin:4px 0 0;padding:0;background:#fff;border-radius:6px;' +
    'box-shadow:0 1px 5px #0004;max-height:240px;overflow:auto;display:none"></ul>';
  document.body.appendChild(box);
  L.DomEvent.disableClickPropagation(box);
  L.DomEvent.disableScrollPropagation(box);
  const inp = box.querySelector('input'), ul = box.querySelector('ul');
  let hl = null, hasil = [];

  function cocok(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return fitur.filter(f => CARI_FIELD.some(k =>
      String(f.properties[k] == null ? '' : f.properties[k]).toLowerCase().includes(q))).slice(0, 8);
  }
  function isi(f) {
    const baris = Object.keys(f.properties)
      .filter(k => f.properties[k] != null && f.properties[k] !== '')
      .map(k => '<tr><td style="padding:2px 8px 2px 0"><b>' + h(k) + '</b></td><td>' + h(f.properties[k]) + '</td></tr>')
      .join('');
    return '<table>' + baris + '</table>';
  }
  function pilih(f) {
    if (hl) map.removeLayer(hl);
    hl = L.geoJSON(f, { interactive: false,
      style: { color: '#a8482a', weight: 4, fillColor: '#f4d58d', fillOpacity: 0.35 } }).addTo(map);
    const b = hl.getBounds();
    map.fitBounds(b, { maxZoom: 11, padding: [30, 30] });
    L.popup().setLatLng(b.getCenter()).setContent(isi(f)).openOn(map);
    inp.value = f.properties[NAMA_FIELD];
    ul.style.display = 'none';
  }
  function tampil() {
    hasil = cocok(inp.value);
    ul.innerHTML = hasil.length
      ? hasil.map((f, i) => '<li data-i="' + i + '" style="padding:9px 12px;cursor:pointer">' + h(f.properties[NAMA_FIELD]) + '</li>').join('')
      : (inp.value.trim() ? '<li style="padding:9px 12px;color:#666">Tidak ditemukan</li>' : '');
    ul.style.display = ul.innerHTML ? 'block' : 'none';
    if (!inp.value.trim() && hl) { map.removeLayer(hl); hl = null; map.closePopup(); }
  }
  inp.addEventListener('input', tampil);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && hasil[0]) pilih(hasil[0]); });
  ul.addEventListener('click', e => {
    const li = e.target.closest('li[data-i]');
    if (li) pilih(hasil[li.dataset.i]);
  });
});
