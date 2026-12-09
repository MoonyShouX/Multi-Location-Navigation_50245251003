// =====================================================================
// ui.js
// Tugas: INTERAKSI dengan pengguna: menyimpan pilihan (state),
//        memperbarui panel, dan menjalankan aksi saat tombol diklik.
// Butuh: semua file lain (dimuat paling akhir)
// =====================================================================

// ===== 1. STATE (keadaan) APLIKASI =====
let startId = null;   // id titik awal
let destIds = [];     // array id titik tujuan, sesuai urutan klik
let ruteLayers = [];  // garis rute yang sedang tampil di peta

// Hapus semua garis rute dari peta + kosongkan panel hasil
function clearRute() {
  for (const layer of ruteLayers) {
    map.removeLayer(layer);
  }
  ruteLayers = [];
  document.getElementById('hasil').innerHTML = '';
}

// ===== 2. SAAT NODE DIKLIK =====
// Dipanggil dari peta.js setiap kali lingkaran node diklik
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

// ===== 3. PERBARUI TAMPILAN (warna marker + panel) =====
function updateTampilan() {
  // a. Warna dan label marker
  for (const n of NODES) {
    let warna = WARNA.node;
    let label = n.name;

    if (n.id === startId) {
      warna = WARNA.awal;                     // hijau = titik awal
      label = 'AWAL: ' + n.name;
    }
    const idx = destIds.indexOf(n.id);
    if (idx !== -1) {
      warna = WARNA.tujuan;                   // oranye = tujuan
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

// ===== 4. TABEL HASIL DI PANEL =====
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

// ===== 5. TOMBOL =====
document.getElementById('btn-ulang').addEventListener('click', () => {
  startId = null;
  destIds = [];
  clearRute();
  updateTampilan();
});

document.getElementById('btn-urut').addEventListener('click', () => {
  clearRute();
  const hasil = hitungRute(urutanSesuaiKlik(startId, destIds));
  if (hasil === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }
  ruteLayers = gambarRute(hasil, WARNA.urut, false);
  document.getElementById('hasil').innerHTML = buatTabelHasil('Mode: Sesuai Urutan', hasil);
});

document.getElementById('btn-greedy').addEventListener('click', () => {
  clearRute();
  const hasil = hitungRute(urutanGreedy(startId, destIds));
  if (hasil === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }
  ruteLayers = gambarRute(hasil, WARNA.greedy, false);
  document.getElementById('hasil').innerHTML = buatTabelHasil('Mode: Otomatis (Greedy)', hasil);
});

document.getElementById('btn-bandingkan').addEventListener('click', () => {
  clearRute();
  const a = hitungRute(urutanSesuaiKlik(startId, destIds));
  const b = hitungRute(urutanGreedy(startId, destIds));
  if (a === null || b === null) {
    document.getElementById('hasil').innerHTML = PESAN_ERROR;
    return;
  }

  // biru tebal = Sesuai Urutan, merah putus-putus = Greedy
  ruteLayers = gambarRute(a, WARNA.urut, false)
    .concat(gambarRute(b, WARNA.greedy, true));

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
    buatTabelHasil('Sesuai Urutan', a) +
    buatTabelHasil('Otomatis (Greedy)', b) +
    `<p class="kesimpulan">${kesimpulan}</p>`;
});

// ===== 6. TAMPILAN AWAL SAAT HALAMAN DIBUKA =====
updateTampilan();
