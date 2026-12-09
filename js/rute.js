// =====================================================================
// rute.js
// Tugas: menentukan URUTAN KUNJUNGAN (mode Sesuai Urutan & mode Greedy)
//        dan menghitung rute lengkapnya (jarak tiap ruas + total).
// Butuh: dijkstra.js
// =====================================================================

// ===== 1. HITUNG RUTE DARI SEBUAH URUTAN KUNJUNGAN =====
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

// ===== 2. MODE SESUAI URUTAN =====
// Urutan = titik awal, lalu tujuan persis sesuai urutan input pengguna.
function urutanSesuaiKlik(start, tujuan) {
  return [start].concat(tujuan);          // gabungkan: [awal, tujuan1, tujuan2, ...]
}

// ===== 3. MODE GREEDY (NEAREST NEIGHBOR) =====
// Dari posisi sekarang, selalu pergi ke tujuan TERDEKAT yang belum dikunjungi.
function urutanGreedy(start, tujuan) {
  const urutan = [start];
  const sisa = tujuan.slice();            // salinan array, supaya array asli tidak berubah
  let posisi = start;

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
