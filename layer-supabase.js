// Menampilkan data Supabase di peta (variabel global: map)
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
(async () => {
  const bar = document.createElement('div');
  bar.className = 'bar-menu';
  bar.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:9999;' +
    'background:#fff;padding:8px 14px;border-radius:6px;box-shadow:0 1px 5px #0004;font:14px sans-serif';
  bar.innerHTML = '<span id="nama-pengguna" style="display:inline-block;max-width:180px;overflow:hidden;text-overflow:ellipsis;' +
    'white-space:nowrap;vertical-align:bottom;font-weight:600"></span> &nbsp;|&nbsp; ' +
    '<a href="input.html">Input data</a> &nbsp;|&nbsp; <a href="data.html">Data</a> &nbsp;|&nbsp; <a href="#" onclick="logout();return false">Logout</a>';
  document.body.appendChild(bar);
  db.auth.getSession().then(({ data }) => {
    const u = data.session && data.session.user;
    const el = document.getElementById('nama-pengguna');
    if (u && el) { el.textContent = '\u{1F464} ' + u.email; el.title = u.email; }
  });

  const { data, error } = await db.from('lokasi').select('*');
  if (error) { console.error(error); return; }
  const marker = {};
  data.forEach(d => {
    marker[d.id] = L.marker([d.lat, d.lng]).addTo(map)
      .bindPopup('<b>' + esc(d.nama) + '</b><br>' + esc(d.keterangan));
  });

  // Dari tabel data: ?lat=..&lng=..&id=.. -> zoom ke titik dan buka pop-up
  const q = new URLSearchParams(location.search);
  const lat = parseFloat(q.get('lat')), lng = parseFloat(q.get('lng'));
  if (!isNaN(lat) && !isNaN(lng)) {
    map.setView([lat, lng], 17);
    const m = marker[q.get('id')];
    if (m) m.openPopup();
  }
})();
