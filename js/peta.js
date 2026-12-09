// =====================================================================
// peta.js
// Tugas: semua yang berhubungan dengan GAMBAR di peta (library Leaflet):
//        peta latar, garis edge, lingkaran node, dan garis rute.
// Butuh: graph.js (nodeById, haversine)
// =====================================================================

// ===== 1. SETUP PETA =====
// Pusat peta di tengah Surabaya, zoom 13 supaya semua node kelihatan
const map = L.map('map').setView([-7.2800, 112.7650], 13);

// Peta latar dari OpenStreetMap (gratis, tanpa API key).
// Warnanya dibuat gelap lewat CSS (lihat .leaflet-tile-pane di style.css).
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Warna yang dipakai di peta
const WARNA = {
  edge: '#6b7280',     // abu-abu: jalan di graph
  node: '#fff',        // putih: node biasa
  awal: '#2e7d32',     // hijau: titik awal
  tujuan: '#f57c00',   // oranye: titik tujuan
  urut: '#4dabf7',     // biru: rute Sesuai Urutan
  greedy: '#d32f2f'    // merah: rute Greedy
};

// ===== 2. GAMBAR EDGE (garis abu-abu putus-putus) =====
for (const [u, v] of EDGES) {
  const a = nodeById[u];
  const b = nodeById[v];
  L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
    color: WARNA.edge,
    weight: 3,
    dashArray: '6 6'
  })
    .bindTooltip(haversine(a, b).toFixed(2) + ' km') // muncul saat garis di-hover
    .addTo(map);
}

// ===== 3. GAMBAR NODE (lingkaran + nama) =====
// Marker disimpan di markerById supaya warnanya bisa diubah nanti (di ui.js)
// Node digambar SETELAH edge supaya lingkarannya ada di atas garis
const markerById = {};
for (const n of NODES) {
  const m = L.circleMarker([n.lat, n.lng], {
    radius: 9,
    color: '#333',
    weight: 2,
    fillColor: WARNA.node,
    fillOpacity: 1,
    bubblingMouseEvents: false   // klik node TIDAK ikut dianggap klik peta
  })
    .bindTooltip(n.name, { permanent: true, direction: 'top', offset: [0, -8] })
    .addTo(map);

  m.on('click', () => onNodeClick(n.id)); // onNodeClick ada di ui.js
  markerById[n.id] = m;
}

// ===== 4. GAMBAR SATU JALUR =====
// path: array id node, misalnya ['its', 'galaxy', 'gubeng']
function drawPath(path, color) {
  const latlngs = path.map(id => [nodeById[id].lat, nodeById[id].lng]);
  return L.polyline(latlngs, { color: color, weight: 6, opacity: 0.8 }).addTo(map);
}

// ===== 5. GAMBAR SATU RUTE LENGKAP (semua ruas) =====
// hasil  : keluaran hitungRute() dari rute.js
// putus  : true -> garis putus-putus (dipakai saat mode Bandingkan)
// Mengembalikan array garis, supaya nanti bisa dihapus dari peta.
function gambarRute(hasil, warna, putus) {
  const layers = [];
  hasil.segments.forEach((s, i) => {
    const garis = drawPath(s.path, warna);
    if (putus) {
      garis.setStyle({ weight: 3, dashArray: '10 8' });
    }
    garis.bindTooltip(`Ruas ${i + 1}: ${s.distance.toFixed(2)} km`);
    layers.push(garis);
  });
  return layers;
}
