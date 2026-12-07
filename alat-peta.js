// alat-peta.js
// Tiga fitur untuk peta di index.html: Lokasi saya (GPS), Alat ukur (jarak & luas), Pilihan peta dasar.
// Tidak mengubah database. Memakai variabel global: map, L, layer_GoogleTerrain_0.
window.addEventListener('load', function () {
  if (typeof map === 'undefined' || typeof L === 'undefined') return;

  // ---------- Gaya ----------
  var css = document.createElement('style');
  css.textContent =
    '.alat-bar a.aktif{background:#1f6feb;color:#fff}' +
    '.alat-panel{display:none;background:#fff;padding:8px 10px;border-radius:4px;box-shadow:0 1px 5px #0004;' +
      'font:13px system-ui,sans-serif;max-width:230px;color:#222}' +
    '.alat-panel button{font:inherit;padding:4px 8px;margin:2px 2px 2px 0;border:1px solid #888;border-radius:4px;background:#f4f4f4;cursor:pointer}' +
    '.alat-panel button.on{background:#1f6feb;border-color:#1f6feb;color:#fff}' +
    '.alat-panel label{display:block;padding:3px 0;cursor:pointer}' +
    '.alat-panel .hasil{margin-top:6px;font-weight:600;min-height:18px}' +
    '.ukur-mode,.ukur-mode .leaflet-interactive{cursor:crosshair !important}';
  document.head.appendChild(css);

  // Pane di atas layer kepadatan (z 401) supaya garis ukur dan titik lokasi terlihat
  map.createPane('pane_alat');
  map.getPane('pane_alat').style.zIndex = 650;

  // ---------- Pilihan peta dasar ----------
  var PANE_DASAR = 'pane_GoogleTerrain_0';   // z 400, di bawah layer kepadatan
  var dasar = {
    'Google Terrain': (typeof layer_GoogleTerrain_0 !== 'undefined') ? layer_GoogleTerrain_0 : null,
    'OpenStreetMap': L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      pane: PANE_DASAR, maxZoom: 28, maxNativeZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }),
    'Satelit (Esri)': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      pane: PANE_DASAR, maxZoom: 28, maxNativeZoom: 19,
      attribution: 'Tiles &copy; Esri'
    }),
    'Tanpa peta dasar': null
  };
  function pilihDasar(nama) {
    Object.keys(dasar).forEach(function (k) {
      if (dasar[k] && map.hasLayer(dasar[k])) map.removeLayer(dasar[k]);
    });
    if (dasar[nama]) dasar[nama].addTo(map);
  }

  // ---------- Lokasi saya ----------
  var posisi = null;
  function lokasiSaya() {
    if (!navigator.geolocation) { alert('Browser ini tidak mendukung GPS.'); return; }
    map.locate({ setView: true, maxZoom: 17, enableHighAccuracy: true, timeout: 15000 });
  }
  map.on('locationfound', function (e) {
    if (posisi) map.removeLayer(posisi);
    var titik = L.circleMarker(e.latlng, {
      pane: 'pane_alat', radius: 8, color: '#fff', weight: 2, fillColor: '#1f6feb', fillOpacity: 1
    }).bindPopup('Lokasi Anda<br>Akurasi sekitar ' + Math.round(e.accuracy) + ' m');
    posisi = L.layerGroup([
      L.circle(e.latlng, { pane: 'pane_alat', radius: e.accuracy, color: '#1f6feb', weight: 1, fillOpacity: 0.1, interactive: false }),
      titik
    ]).addTo(map);
    if (!ukur.mode) titik.openPopup();
  });
  map.on('locationerror', function (e) {
    var alasan = { 1: 'izin lokasi ditolak', 2: 'posisi tidak tersedia', 3: 'waktu habis' }[e.code] || e.message;
    alert('Lokasi tidak dapat diambil: ' + alasan + '. Pastikan GPS dan izin lokasi di browser aktif.');
  });

  // ---------- Alat ukur ----------
  var ukur = { mode: null, pts: [], grup: L.layerGroup().addTo(map) };
  var hasilEl;

  function fmtJarak(m) { return m >= 1000 ? (m / 1000).toFixed(2) + ' km' : Math.round(m) + ' m'; }
  function fmtLuas(m2) {
    var ha = (m2 / 1e4).toFixed(2);
    return m2 >= 1e6 ? (m2 / 1e6).toFixed(2) + ' km\u00B2 (' + ha + ' ha)'
                     : Math.round(m2).toLocaleString('id-ID') + ' m\u00B2 (' + ha + ' ha)';
  }
  // Luas poligon di permukaan bola (pendekatan, cukup untuk keperluan tugas)
  function hitungLuas(ll) {
    var n = ll.length, R = 6378137, a = 0;
    if (n < 3) return 0;
    for (var i = 0; i < n; i++) {
      var p = ll[i], q = ll[(i + 1) % n];
      a += (q.lng - p.lng) * Math.PI / 180 *
           (2 + Math.sin(p.lat * Math.PI / 180) + Math.sin(q.lat * Math.PI / 180));
    }
    return Math.abs(a * R * R / 2);
  }
  function gambarUkur() {
    var pts = ukur.pts;
    ukur.grup.clearLayers();
    if (!pts.length) { hasilEl.textContent = 'Klik peta untuk mulai mengukur.'; return; }
    var gaya = { pane: 'pane_alat', color: '#d32f2f', weight: 3, interactive: false };
    if (ukur.mode === 'luas' && pts.length >= 3) {
      L.polygon(pts, Object.assign({ fillOpacity: 0.2 }, gaya)).addTo(ukur.grup);
    } else if (pts.length > 1) {
      L.polyline(pts, gaya).addTo(ukur.grup);
    }
    pts.forEach(function (p) {
      L.circleMarker(p, { pane: 'pane_alat', radius: 4, color: '#d32f2f', weight: 2, fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(ukur.grup);
    });
    if (ukur.mode === 'luas') {
      hasilEl.textContent = pts.length < 3 ? 'Tambah titik (minimal 3).' : 'Luas: ' + fmtLuas(hitungLuas(pts));
    } else {
      var j = 0;
      for (var i = 1; i < pts.length; i++) j += map.distance(pts[i - 1], pts[i]);
      hasilEl.textContent = pts.length < 2 ? 'Tambah titik berikutnya.' : 'Jarak: ' + fmtJarak(j);
    }
  }
  function setModeUkur(m) {
    ukur.mode = m;
    ukur.pts = [];
    document.getElementById('ukur-jarak').classList.toggle('on', m === 'jarak');
    document.getElementById('ukur-luas').classList.toggle('on', m === 'luas');
    gambarUkur();
  }
  map.on('click', function (e) {
    if (!ukur.mode) return;
    ukur.pts.push(e.latlng);
    gambarUkur();
  });
  // Selama mengukur, jangan biarkan pop-up kecamatan/lokasi menutupi peta
  map.on('popupopen', function () { if (ukur.mode) map.closePopup(); });

  function mulaiUkur() {
    map.getContainer().classList.add('ukur-mode');
    map.doubleClickZoom.disable();
    setModeUkur('jarak');
  }
  function akhiriUkur() {
    ukur.mode = null;
    ukur.pts = [];
    ukur.grup.clearLayers();
    map.getContainer().classList.remove('ukur-mode');
    map.doubleClickZoom.enable();
  }

  // ---------- Tombol dan panel ----------
  var tombol = {};
  var bar = L.control({ position: 'topleft' });
  bar.onAdd = function () {
    var d = L.DomUtil.create('div', 'leaflet-bar alat-bar');
    [['gps', '\uD83D\uDCCD', 'Lokasi saya'],
     ['ukur', '\uD83D\uDCCF', 'Alat ukur jarak dan luas'],
     ['dasar', '\uD83D\uDDFA\uFE0F', 'Pilihan peta dasar']].forEach(function (t) {
      var a = L.DomUtil.create('a', '', d);
      a.href = '#'; a.title = t[2]; a.setAttribute('role', 'button'); a.setAttribute('aria-label', t[2]);
      a.textContent = t[1];
      a.style.fontSize = '16px';
      tombol[t[0]] = a;
    });
    L.DomEvent.disableClickPropagation(d);
    return d;
  };
  bar.addTo(map);

  var panelCtrl = L.control({ position: 'topleft' });
  var panelUkur, panelDasar;
  panelCtrl.onAdd = function () {
    var wrap = L.DomUtil.create('div', '');

    panelUkur = L.DomUtil.create('div', 'alat-panel', wrap);
    panelUkur.innerHTML =
      '<button type="button" id="ukur-jarak" class="on">Jarak</button>' +
      '<button type="button" id="ukur-luas">Luas</button><br>' +
      '<button type="button" id="ukur-undo">Batal titik</button>' +
      '<button type="button" id="ukur-hapus">Hapus</button>' +
      '<div class="hasil" id="ukur-hasil"></div>';

    panelDasar = L.DomUtil.create('div', 'alat-panel', wrap);
    panelDasar.innerHTML = Object.keys(dasar).map(function (k, i) {
      return '<label><input type="radio" name="dasar" value="' + k + '"' + (i === 0 ? ' checked' : '') + '> ' + k + '</label>';
    }).join('');

    L.DomEvent.disableClickPropagation(wrap);
    return wrap;
  };
  panelCtrl.addTo(map);
  hasilEl = document.getElementById('ukur-hasil');

  var terbuka = null;   // 'ukur' | 'dasar' | null
  function bukaPanel(nama) {
    if (terbuka === 'ukur' && nama !== 'ukur') akhiriUkur();
    terbuka = (terbuka === nama) ? null : nama;
    panelUkur.style.display = terbuka === 'ukur' ? 'block' : 'none';
    panelDasar.style.display = terbuka === 'dasar' ? 'block' : 'none';
    tombol.ukur.classList.toggle('aktif', terbuka === 'ukur');
    tombol.dasar.classList.toggle('aktif', terbuka === 'dasar');
    if (terbuka === 'ukur') mulaiUkur();
  }

  tombol.gps.addEventListener('click', function (e) { e.preventDefault(); lokasiSaya(); });
  tombol.ukur.addEventListener('click', function (e) { e.preventDefault(); bukaPanel('ukur'); });
  tombol.dasar.addEventListener('click', function (e) { e.preventDefault(); bukaPanel('dasar'); });

  document.getElementById('ukur-jarak').addEventListener('click', function () { setModeUkur('jarak'); });
  document.getElementById('ukur-luas').addEventListener('click', function () { setModeUkur('luas'); });
  document.getElementById('ukur-undo').addEventListener('click', function () { ukur.pts.pop(); gambarUkur(); });
  document.getElementById('ukur-hapus').addEventListener('click', function () { ukur.pts = []; gambarUkur(); });
  panelDasar.addEventListener('change', function (e) {
    if (e.target.name === 'dasar') pilihDasar(e.target.value);
  });
});
