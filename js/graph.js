// =====================================================================
// graph.js
// Tugas: mengubah data mentah (NODES, EDGES) menjadi struktur data GRAPH
//        berbentuk ADJACENCY LIST, lengkap dengan bobot (jarak km).
// Butuh: data.js
// =====================================================================

// ===== 1. FUNGSI JARAK (HAVERSINE) =====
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

// ===== 2. LOOKUP NODE BERDASARKAN ID =====
// Supaya bisa ambil data node dengan cepat: nodeById['its'] -> {id, name, lat, lng}
const nodeById = {};
for (const n of NODES) {
  nodeById[n.id] = n;
}

// ===== 3. BANGUN ADJACENCY LIST =====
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
