// Tombol Cetak peta: memakai fitur cetak browser (bisa juga disimpan sebagai PDF)
(function () {
  const css = document.createElement('style');
  css.textContent =
    '@media print{' +
    '@page{size:landscape;margin:8mm}' +
    '.leaflet-control-container,.tombol-cetak,.bar-menu{display:none!important}' +
    '#map{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.judul-cetak{display:block!important}}' +
    '.judul-cetak{display:none;position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:1000;' +
    'background:#fff;padding:6px 16px;border:1px solid #333;font:600 16px system-ui,sans-serif}';
  document.head.appendChild(css);

  const judul = document.createElement('div');
  judul.className = 'judul-cetak';
  judul.textContent = (document.title || 'Peta').trim();
  document.body.appendChild(judul);

  const tb = document.createElement('button');
  tb.className = 'tombol-cetak';
  tb.textContent = 'Cetak peta';
  tb.style.cssText = 'position:fixed;bottom:72px;right:10px;z-index:9999;padding:9px 14px;border:0;border-radius:6px;' +
    'background:#1a1512;color:#f2ead7;font:600 14px system-ui,sans-serif;box-shadow:0 1px 5px #0004;cursor:pointer';
  tb.addEventListener('click', () => {
    if (window.map && map.invalidateSize) map.invalidateSize();
    setTimeout(() => window.print(), 300);   // beri waktu peta menyesuaikan ukuran
  });
  document.body.appendChild(tb);
})();
