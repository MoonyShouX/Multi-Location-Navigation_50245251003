# 🌙 Navigasi Multi Tujuan

**Proyek 2 – Struktur Data dan Analisa Algoritma (EC234303)**

| | |
|---|---|
| **Nama** | Rafi Aditya Tsany Saputra |
| **NRP** | 5024251003 |
| **Program Studi** | S-1 Teknik Komputer, ITS |

Aplikasi web navigasi multi tujuan, mirip fitur multi tujuan pada Grab atau Gojek. Pengguna memilih **satu titik awal** dan **beberapa titik tujuan** di peta, lalu aplikasi menampilkan rute yang harus ditempuh dengan dua cara: **Sesuai Urutan** dan **Otomatis (Greedy)**. Jalur antara dua titik dicari dengan **algoritma Dijkstra**.

🔗 **Demo langsung:** <!-- GANTI dengan link GitHub Pages-mu --> https://USERNAME.github.io/NAMA-REPO/

---

## 🎬 Video Simulasi

<!--
CARA MENAMBAHKAN VIDEO:
1. Buka README.md ini di github.com, lalu klik ikon pensil (Edit).
2. Drag & drop file video (.mp4, maks. 10 MB) ke sini.
3. GitHub akan otomatis membuat link video. Hapus komentar ini, lalu klik "Commit changes".
-->

*(Video simulasi akan ditambahkan di sini.)*

---

## ✨ Fitur

- **Peta interaktif** berbasis OpenStreetMap, dengan graph berisi 13 lokasi di Surabaya dan 17 jalan penghubung.
- **Pilih titik dengan klik:**
  - Klik pertama → **titik awal** (hijau)
  - Klik berikutnya → **titik tujuan** (oranye, bernomor sesuai urutan klik)
  - Klik tujuan sekali lagi → batal dipilih
- **Mode Sesuai Urutan:** tujuan dikunjungi persis sesuai urutan input pengguna.
- **Mode Otomatis (Greedy):** urutan input diabaikan. Dari posisi sekarang, aplikasi selalu menuju tujuan yang **paling dekat** lebih dulu, lalu mengulanginya sampai semua tujuan dikunjungi.
- **Bandingkan:** menampilkan kedua rute sekaligus beserta selisih total jaraknya.
- Untuk setiap mode ditampilkan:
  - garis rute di peta,
  - urutan kunjungan titik tujuan,
  - jarak tiap ruas (beserta node perantara yang dilewati) dan jarak total.

---

## 🛠️ Teknologi

| Teknologi | Fungsi | Alasan dipilih |
|---|---|---|
| **HTML, CSS, JavaScript** (tanpa framework) | Struktur, tampilan, dan logika aplikasi | Ringan, langsung jalan di browser tanpa instalasi, dan setiap baris kode mudah dijelaskan |
| **[Leaflet](https://leafletjs.com/)** | Menampilkan peta interaktif, garis, dan marker | Library peta open-source yang ringan dan mudah dipakai |
| **[OpenStreetMap](https://www.openstreetmap.org/)** | Data dan gambar peta latar | Gratis dan tanpa API key. Warnanya dibuat gelap dengan filter CSS supaya garis rute lebih jelas |
| **GitHub Pages** | Hosting | Gratis dan langsung terhubung dengan repository |

> Algoritma **Dijkstra** dan **Greedy** ditulis sendiri, tanpa library atau API rute. Leaflet hanya dipakai untuk **menggambar**.

---

## 🚀 Cara Menjalankan

**Online:** buka link demo di atas.

**Lokal:**
1. Clone repository ini:
   ```bash
   git clone https://github.com/USERNAME/NAMA-REPO.git
   ```
2. Buka folder di VS Code, lalu klik kanan `index.html` → **Open with Live Server**.

> Sebaiknya jangan membuka `index.html` dengan double-click langsung, karena server peta kadang menolak permintaan dari file lokal. Koneksi internet diperlukan untuk memuat gambar peta.

## 🧭 Cara Pakai

1. Klik satu titik sebagai **titik awal**.
2. Klik satu atau lebih titik sebagai **tujuan**.
3. Pilih **Sesuai Urutan**, **Otomatis (Greedy)**, atau **Bandingkan**.
4. Lihat rute di peta dan rinciannya di panel. Arahkan kursor ke garis untuk melihat jarak tiap ruas.
5. Klik **Ulang** untuk memulai dari awal.

---

## 📁 Struktur Proyek

```
├── index.html        → kerangka halaman, panel, dan urutan pemuatan script
├── css/
│   └── style.css     → tampilan (tema malam)
└── js/
    ├── data.js       → data lokasi (NODES) dan jalan (EDGES)
    ├── graph.js      → rumus Haversine dan pembentukan adjacency list
    ├── dijkstra.js   → algoritma Dijkstra (jalur terpendek dua titik)
    ├── rute.js       → mode Sesuai Urutan, mode Greedy, dan perhitungan jarak
    ├── peta.js       → semua yang digambar di peta (Leaflet)
    └── ui.js         → state aplikasi, panel, dan tombol
```

File JavaScript dimuat **berurutan** di `index.html`, karena setiap file memakai isi file sebelumnya:

```mermaid
flowchart LR
    A[data.js] --> B[graph.js] --> C[dijkstra.js] --> D[rute.js] --> E[peta.js] --> F[ui.js]
```

---

## 🧠 Penjelasan Struktur Data & Algoritma

### 1. Graph

Peta dimodelkan sebagai **graph tidak berarah dan berbobot**:
- **Node** = lokasi (Kampus ITS, Galaxy Mall, Tunjungan Plaza, dan lain-lain).
- **Edge** = jalan yang menghubungkan dua lokasi. Karena jalan bisa dilewati dua arah, setiap edge dimasukkan **dua kali** (A → B dan B → A).
- **Bobot edge** = jarak antara dua lokasi dalam km, dihitung otomatis dengan **rumus Haversine**, yaitu rumus jarak dua koordinat di permukaan bumi yang berbentuk bola.

Graph disimpan sebagai **adjacency list**:
```js
graph = {
  its:    [ { to: 'pakuwon', weight: 1.36 }, { to: 'galaxy', weight: 1.64 }, ... ],
  galaxy: [ { to: 'its', weight: 1.64 }, ... ],
  ...
}
```

**Kenapa adjacency list, bukan adjacency matrix?** Graph ini *sparse* (13 node, 17 edge). Adjacency matrix butuh memori O(V²) yang sebagian besar isinya kosong, sedangkan adjacency list hanya O(V + E). Selain itu, tetangga sebuah node bisa langsung diambil dari daftarnya.

### 2. Dijkstra (`js/dijkstra.js`)

Dipakai untuk mencari **jalur terpendek antara dua node**.

1. Semua node diberi jarak `∞`, kecuali node awal yang jaraknya `0`.
2. Ambil node **belum dikunjungi** dengan jarak **terkecil**, sebut `u`.
3. **Relaksasi:** untuk setiap tetangga `v` dari `u`, jika `jarak[u] + bobot(u, v) < jarak[v]`, perbarui `jarak[v]` dan catat `prev[v] = u`.
4. Tandai `u` sebagai dikunjungi, lalu ulangi langkah 2 sampai node tujuan terpilih.
5. Jalur disusun dengan menelusuri `prev` **mundur** dari tujuan ke awal, lalu dibalik. Polanya LIFO, seperti **stack**.

Struktur data yang dipakai: object `dist` dan `prev`, `Set` untuk `visited`, dan array untuk `path`. Kumpulan pointer `prev` membentuk **shortest path tree** yang berakar di titik awal.

**Kompleksitas:** O(V²), karena node minimum dicari secara linear. Dengan *priority queue* (min-heap), kompleksitasnya bisa menjadi O((V + E) log V).

> Dijkstra dipilih karena bobot edge berbeda-beda dan tidak negatif. **BFS** hanya menjamin jalur terpendek pada graph tanpa bobot, sedangkan **DFS** tidak menjamin jalur terpendek sama sekali.

### 3. Mode Sesuai Urutan (`js/rute.js`)

Urutan kunjungan = `[titik awal, tujuan 1, tujuan 2, ...]` sesuai urutan klik. Setiap pasangan titik yang berurutan (satu **ruas**) dicari jalurnya dengan Dijkstra, lalu jaraknya dijumlahkan.

### 4. Mode Otomatis – Greedy / Nearest Neighbor (`js/rute.js`)

1. Mulai dari titik awal.
2. Hitung jarak Dijkstra dari posisi sekarang ke **semua tujuan yang belum dikunjungi**.
3. Pergi ke tujuan dengan jarak **terkecil**.
4. Ulangi sampai semua tujuan dikunjungi.

Greedy selalu mengambil pilihan **terbaik saat itu** (*locally optimal*) dan tidak pernah merevisinya. Karena itu hasilnya cepat, tetapi **tidak selalu menghasilkan total jarak terpendek**. Mencari urutan yang benar-benar optimal adalah masalah **Travelling Salesman Problem (TSP)**, yang secara pasti harus mencoba k! kemungkinan urutan.

**Kompleksitas:** dengan *k* tujuan, Dijkstra dijalankan sekitar k²/2 kali, masing-masing O(V²).

### Contoh Hasil

Titik awal **Kampus ITS**, tujuan diklik berurutan: Royal Plaza → Pakuwon City Mall → Tugu Pahlawan → UPN Veteran Jatim.

| Mode | Urutan kunjungan | Total |
|---|---|---|
| Sesuai Urutan | ITS → Royal Plaza → Pakuwon City Mall → Tugu Pahlawan → UPN Veteran Jatim | 48,31 km |
| Greedy | ITS → Pakuwon City Mall → UPN Veteran Jatim → Royal Plaza → Tugu Pahlawan | 22,18 km |

Pada contoh ini, greedy jauh lebih efisien karena urutan input pengguna membuat rute bolak-balik melintasi kota.

---

## ⚠️ Keterbatasan & Pengembangan

- **Garis rute berupa garis lurus** antar node, dan jaraknya jarak lurus (Haversine), bukan jarak jalan raya yang sebenarnya. Edge adalah abstraksi dari adanya jalan antara dua lokasi. Pengembangannya bisa dengan mengambil bentuk jalan asli dari layanan seperti OSRM, atau menambah node di setiap persimpangan.
- Koordinat lokasi adalah perkiraan.
- Dijkstra bisa dioptimasi dengan **min-heap**.
- Mode greedy bisa dibandingkan dengan solusi optimal (brute force permutasi) untuk jumlah tujuan yang sedikit.
- Lokasi baru bisa ditambahkan cukup dengan mengedit `js/data.js`. Bobot edge dihitung otomatis.

---

## 📚 Materi Terkait (Persiapan EAS)

| Materi | Penerapan di proyek |
|---|---|
| Graph | Model peta: node = lokasi, edge = jalan, disimpan sebagai adjacency list |
| Tree | Pointer `prev` dari Dijkstra membentuk *shortest path tree* |
| BFS / DFS | Dibandingkan dengan Dijkstra: tidak cocok untuk jalur terpendek pada graph berbobot |
| Greedy | Mode Otomatis (nearest neighbor) |
| Dijkstra | Mencari jalur terpendek setiap ruas |
