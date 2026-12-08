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
// Marker disimpan di markerById supaya warnanya bisa diubah nanti
const markerById = {};
for (const n of NODES) {
  const m = L.circleMarker([n.lat, n.lng], {
    radius: 9,
    color: '#333',
    weight: 2,
    fillColor: '#fff',
    fillOpacity: 1,
    bubblingMouseEvents: false   // klik node TIDAK ikut dianggap klik peta
  })
    .bindTooltip(n.name, { permanent: true, direction: 'top', offset: [0, -8] })
    .addTo(map);

  m.on('click', () => onNodeClick(n.id)); // panggil fungsi saat node diklik
  markerById[n.id] = m;
}

// ===== 8. ALGORITMA DIJKSTRA =====
// Mencari jalur terpendek dari node 'start' ke node 'end'.
// Hasil: { path: ['its', 'galaxy', ...], distance: 5.32 }  atau null jika tak terjangkau
function dijkstra(start, end) {
  const dist = {};            // dist[x] = jarak terpendek sementara dari start ke x
  const prev = {};            // prev[x] = node sebelum x pada jalur terpendek
  const visited = new Set();  // node yang jaraknya sudah final

  // Inisialisasi: semua jarak tak hingga, kecuali start = 0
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

  // Langkah 5: telusuri mundur dari end ke start pakai prev
  const path = [];
  let cur = end;
  while (cur !== null) {
    path.push(cur);
    cur = prev[cur];
  }
  path.reverse(); // hasilnya terbalik (end -> start), jadi dibalik

  return { path: path, distance: dist[end] };
}

// ===== 9. GAMBAR JALUR DI PETA =====
// path: array id node, misalnya ['its', 'galaxy', 'gubeng']
function drawPath(path, color) {
  const latlngs = path.map(id => [nodeById[id].lat, nodeById[id].lng]);
  return L.polyline(latlngs, { color: color, weight: 6, opacity: 0.8 }).addTo(map);
}

// ===== 10. STATE (keadaan) APLIKASI =====
let startId = null;   // id titik awal
let destIds = [];     // array id titik tujuan, sesuai urutan klik
let ruteLayers = [];  // garis rute yang sedang tampil di peta

// Hapus semua garis rute dari peta
function clearRute() {
  for (const layer of ruteLayers) {
    map.removeLayer(layer);
  }
  ruteLayers = [];
  document.getElementById('hasil').innerHTML = '';
}

// ===== 11. SAAT NODE DIKLIK =====
function onNodeClick(id) {
  if (startId === null) {
    startId = id;                                   // klik pertama = titik awal
  } else if (id === startId) {
    return;                                         // klik titik awal lagi: abaikan
  } else if (destIds.includes(id)) {
    destIds = destIds.filter(d => d !== id);        // sudah dipilih -> batalkan
  } else {
    destIds.push(id);                               // tambahkan sebagai tujuan
  }
  clearRute();       // pilihan berubah, rute lama tidak berlaku lagi
  updateTampilan();
}

// ===== 12. PERBARUI TAMPILAN (warna marker + panel) =====
function updateTampilan() {
  // a. Warna dan label marker
  for (const n of NODES) {
    let warna = '#fff';
    let label = n.name;

    if (n.id === startId) {
      warna = '#2e7d32';                      // hijau = titik awal
      label = 'AWAL: ' + n.name;
    }
    const idx = destIds.indexOf(n.id);
    if (idx !== -1) {
      warna = '#f57c00';                      // oranye = tujuan
      label = (idx + 1) + '. ' + n.name;      // nomor urut klik
    }

    markerById[n.id].setStyle({ fillColor: warna });
    markerById[n.id].setTooltipContent(label);
  }

  // b. Teks petunjuk
  const info = document.getElementById('info');
  if (startId === null) {
    info.innerHTML = 'Klik satu titik sebagai <b>titik awal</b>.';
  } else if (destIds.length === 0) {
    info.innerHTML = `<b>Awal:</b> ${nodeById[startId].name}<br>Sekarang klik titik-titik <b>tujuan</b>.`;
  } else {
    info.innerHTML = `<b>Awal:</b> ${nodeById[startId].name}<br><b>Tujuan</b> (urutan klik):`;
  }

  // c. Daftar tujuan
  const list = document.getElementById('daftar-tujuan');
  list.innerHTML = '';
  for (const id of destIds) {
    const li = document.createElement('li');
    li.textContent = nodeById[id].name;
    list.appendChild(li);
  }

  // d. Tombol mode aktif hanya jika sudah ada awal + minimal 1 tujuan
  const siap = startId !== null && destIds.length > 0;
  document.getElementById('btn-urut').disabled = !siap;
  document.getElementById('btn-greedy').disabled = !siap;
  document.getElementById('btn-bandingkan').disabled = !siap;
}

// ===== 13. TOMBOL =====
document.getElementById('btn-ulang').addEventListener('click', () => {
  startId = null;
  destIds = [];
  clearRute();
  updateTampilan();
});

// ===== 14. HITUNG RUTE DARI SEBUAH URUTAN KUNJUNGAN =====
// urutan: array id, contoh ['its', 'galaxy', 'tp']
// Setiap pasangan berurutan (ruas) dicari jalurnya dengan Dijkstra.
function hitungRute(urutan) {
  const segments = [];
  let total = 0;

  for (let i = 0; i < urutan.length - 1; i++) {
    const dari = urutan[i];
    const ke = urutan[i + 1];
    const r = dijkstra(dari, ke);
    if (r === null) return null;          // ada tujuan yang tidak terjangkau

    segments.push({ from: dari, to: ke, path: r.path, distance: r.distance });
    total += r.distance;
  }

  return { urutan: urutan, segments: segments, total: total };
}

// ===== 15. MODE SESUAI URUTAN =====
function urutanSesuaiKlik() {
  return [startId].concat(destIds);       // gabungkan: [awal, tujuan1, tujuan2, ...]
}

// ===== 16. MODE GREEDY (NEAREST NEIGHBOR) =====
function urutanGreedy() {
  const urutan = [startId];
  const sisa = destIds.slice();           // salinan array, supaya destIds asli tidak berubah
  let posisi = startId;

  while (sisa.length > 0) {
    // Cari tujuan dengan jarak Dijkstra terkecil dari posisi sekarang
    let terdekat = null;
    let jarakMin = Infinity;

    for (const id of sisa) {
      const r = dijkstra(posisi, id);
      if (r !== null && r.distance < jarakMin) {
        jarakMin = r.distance;
        terdekat = id;
      }
    }

    if (terdekat === null) break;         // sisa tujuan tidak terjangkau

    urutan.push(terdekat);                    // kunjungi yang terdekat
    sisa.splice(sisa.indexOf(terdekat), 1);   // hapus dari daftar sisa
    posisi = terdekat;                        // pindah posisi
  }

  return urutan;
}

// ===== 17. GAMBAR RUTE DI PETA =====
// putus = true -> garis putus-putus (dipakai saat mode Bandingkan)
function gambarRute(hasil, warna, putus) {
  hasil.segments.forEach((s, i) => {
    const garis = drawPath(s.path, warna);
    if (putus) {
      garis.setStyle({ weight: 3, dashArray: '10 8' });
    }
    garis.bindTooltip(`Ruas ${i + 1}: ${s.distance.toFixed(2)} km`);
    ruteLayers.push(garis);               // disimpan supaya bisa dihapus clearRute()
  });
}

// ===== 18. TABEL HASIL DI PANEL =====
function buatTabelHasil(judul, hasil) {
  // Urutan kunjungan: "Kampus ITS → Galaxy Mall → ..."
  const namaUrutan = hasil.urutan.map(id => nodeById[id].name).join(' → ');

  let html = `<h3>${judul}</h3>`;
  html += `<p><b>Urutan kunjungan:</b><br>${namaUrutan}</p>`;
  html += '<table><tr><th>Ruas</th><th>Jarak</th></tr>';

  hasil.segments.forEach((s, i) => {
    // Node perantara yang dilewati (tanpa titik asal & tujuan ruas)
    const perantara = s.path.slice(1, -1).map(id => nodeById[id].name);
    const via = perantara.length > 0
      ? `<br><span class="via">via ${perantara.join(', ')}</span>`
      : '';

    html += `<tr>
      <td>${i + 1}. ${nodeById[s.from].name} → ${nodeById[s.to].name}${via}</td>
      <td>${s.distance.toFixed(2)} km</td>
    </tr>`;
  });

  html += `<tr class="total"><td>Total</td><td>${hasil.total.toFixed(2)} km</td></tr>`;
  html += '</table>';
  return html;
}

const PESAN_ERROR = '<p>Ada tujuan yang tidak bisa dijangkau dari graph.</p>';

// ===== 19. TOMBOL MODE =====
document.getElementById('btn-urut').addEventListener('click', () => {
  clearRute();
  const hasil = hitungRute(urutanSesuaiKlik());
  if (hasil === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }
  gambarRute(hasil, '#1976d2', false);    // biru
  document.getElementById('hasil').innerHTML = buatTabelHasil('Mode: Sesuai Urutan', hasil);
});

document.getElementById('btn-greedy').addEventListener('click', () => {
  clearRute();
  const hasil = hitungRute(urutanGreedy());
  if (hasil === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }
  gambarRute(hasil, '#d32f2f', false);    // merah
  document.getElementById('hasil').innerHTML = buatTabelHasil('Mode: Otomatis (Greedy)', hasil);
});

document.getElementById('btn-bandingkan').addEventListener('click', () => {
  clearRute();
  const a = hitungRute(urutanSesuaiKlik());
  const b = hitungRute(urutanGreedy());
  if (a === null || b === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }

  gambarRute(a, '#1976d2', false);        // biru tebal = Sesuai Urutan
  gambarRute(b, '#d32f2f', true);         // merah putus-putus = Greedy

  // Kesimpulan perbandingan
  const selisih = a.total - b.total;
  let kesimpulan;
  if (Math.abs(selisih) < 0.005) {
    kesimpulan = 'Kedua mode menghasilkan total jarak yang <b>sama</b>.';
  } else if (selisih > 0) {
    kesimpulan = `<b>Greedy lebih pendek ${selisih.toFixed(2)} km.</b>`;
  } else {
    kesimpulan = `<b>Sesuai Urutan lebih pendek ${(-selisih).toFixed(2)} km.</b> ` +
                 'Ini bukti bahwa greedy tidak selalu optimal.';
  }

  document.getElementById('hasil').innerHTML =
    '<p><span style="color:#1976d2">━━</span> Sesuai Urutan &nbsp; ' +
    '<span style="color:#d32f2f">╍╍</span> Greedy</p>' +
    buatTabelHasil('Sesuai Urutan', a) +
    buatTabelHasil('Otomatis (Greedy)', b) +
    `<p class="kesimpulan">${kesimpulan}</p>`;
});
// Tampilan awal saat halaman dibuka
updateTampilan();
