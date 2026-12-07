// Menampilkan data Supabase di peta (variabel global: map)
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
(async () => {
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:9999;' +
    'background:#fff;padding:8px 14px;border-radius:6px;box-shadow:0 1px 5px #0004;font:14px sans-serif';
  bar.innerHTML = '<a href="input.html">Input data</a> &nbsp;|&nbsp; <a href="data.html">Data</a> &nbsp;|&nbsp; <a href="#" onclick="logout();return false">Logout</a>';
  document.body.appendChild(bar);

  const { data, error } = await db.from('lokasi').select('*');
  if (error) { console.error(error); return; }
  data.forEach(d =>
    L.marker([d.lat, d.lng]).addTo(map)
      .bindPopup('<b>' + esc(d.nama) + '</b><br>' + esc(d.keterangan)));
})();
