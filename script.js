// ===== 1. SETUP PETA =====
// Pusat peta digeser ke tengah Surabaya, zoom 13 supaya semua node kelihatan
const map = L.map('map').setView([-7.2800, 112.7650], 13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// ===== 2. FUNGSI JARAK (HAVERSINE) =====
// Menghitung jarak dua titik di permukaan bumi, hasilnya dalam km
function haversine(a, b) {
  const R = 6371; // jari-jari bumi (km)
  const toRad = (deg) => deg * Math.PI / 180;

  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);

  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) *
            Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

// ===== 3. LOOKUP NODE BERDASARKAN ID =====
// Supaya bisa ambil data node dengan cepat: nodeById['its'] -> {id, name, lat, lng}
const nodeById = {};
for (const n of NODES) {
  nodeById[n.id] = n;
}

// ===== 4. BANGUN ADJACENCY LIST =====
// Bentuk akhirnya:
// graph = {
//   its:    [ {to: 'pakuwon', weight: 1.2}, {to: 'galaxy', weight: 1.5}, ... ],
//   galaxy: [ {to: 'its', weight: 1.5}, ... ],
//   ...
// }
const graph = {};
for (const n of NODES) {
  graph[n.id] = []; // awalnya setiap node belum punya tetangga
}

for (const [u, v] of EDGES) {
  const w = haversine(nodeById[u], nodeById[v]);
  graph[u].push({ to: v, weight: w }); // u -> v
  graph[v].push({ to: u, weight: w }); // v -> u (karena jalan dua arah)
}

console.log('Adjacency list:', graph);

// ===== 5. GAMBAR EDGE (garis abu-abu putus-putus) =====
for (const [u, v] of EDGES) {
  const a = nodeById[u];
  const b = nodeById[v];
  L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
    color: '#888',
    weight: 3,
    dashArray: '6 6'
  })
    .bindTooltip(haversine(a, b).toFixed(2) + ' km') // muncul saat garis di-hover
    .addTo(map);
}

// ===== 6. GAMBAR NODE (lingkaran + nama) =====
// Digambar SETELAH edge supaya lingkarannya ada di atas garis
for (const n of NODES) {
  L.circleMarker([n.lat, n.lng], {
    radius: 8,
    color: '#333',
    weight: 2,
    fillColor: '#fff',
    fillOpacity: 1
  })
    .bindTooltip(n.name, { permanent: true, direction: 'top', offset: [0, -8] })
    .addTo(map);
}

// ===== 7. ALAT BANTU: klik peta -> tampilkan koordinat =====
map.on('click', function (e) {
  const lat = e.latlng.lat.toFixed(4);
  const lng = e.latlng.lng.toFixed(4);
  L.popup()
    .setLatLng(e.latlng)
    .setContent(`${lat}, ${lng}`)
    .openOn(map);
});