// =====================================================================
// dijkstra.js
// Tugas: mencari JALUR TERPENDEK antara dua node dengan algoritma Dijkstra.
// Butuh: graph.js (variabel graph)
// =====================================================================

// Mencari jalur terpendek dari node 'start' ke node 'end'.
// Hasil: { path: ['its', 'galaxy', ...], distance: 5.32 }  atau null jika tak terjangkau
function dijkstra(start, end) {
  const dist = {};            // dist[x] = jarak terpendek sementara dari start ke x
  const prev = {};            // prev[x] = node sebelum x pada jalur terpendek
  const visited = new Set();  // node yang jaraknya sudah final

  // Langkah 1 - Inisialisasi: semua jarak tak hingga, kecuali start = 0
  for (const id in graph) {
    dist[id] = Infinity;
    prev[id] = null;
  }
  dist[start] = 0;

  while (true) {
    // Langkah 2: cari node belum dikunjungi dengan dist terkecil
    let u = null;
    for (const id in graph) {
      if (!visited.has(id) && (u === null || dist[id] < dist[u])) {
        u = id;
      }
    }

    // Berhenti jika: semua sudah dikunjungi, sisa node tak terjangkau,
    // atau node tujuan sudah terpilih (jaraknya pasti sudah final)
    if (u === null || dist[u] === Infinity || u === end) break;

    visited.add(u);

    // Langkah 3: relaksasi semua tetangga u
    for (const { to, weight } of graph[u]) {
      if (visited.has(to)) continue;
      const alt = dist[u] + weight;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
      }
    }
  }

  if (dist[end] === Infinity) return null; // tidak ada jalur

  // Langkah 4: telusuri mundur dari end ke start pakai prev
  const path = [];
  let cur = end;
  while (cur !== null) {
    path.push(cur);
    cur = prev[cur];
  }
  path.reverse(); // hasilnya terbalik (end -> start), jadi dibalik

  return { path: path, distance: dist[end] };
}
