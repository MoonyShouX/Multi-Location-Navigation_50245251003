// 1. Buat peta di dalam <div id="map">,
//    pusatnya di kampus ITS, zoom level 15
const map = L.map('map').setView([-7.2820, 112.7950], 15);

// 2. Pasang "tile" (gambar peta) dari OpenStreetMap
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// 3. (Alat bantu) Klik peta -> tampilkan koordinatnya.
//    Nanti dipakai untuk mencatat lokasi node graph kita.
map.on('click', function (e) {
  const lat = e.latlng.lat.toFixed(5);
  const lng = e.latlng.lng.toFixed(5);
  L.popup()
    .setLatLng(e.latlng)
    .setContent(`${lat}, ${lng}`)
    .openOn(map);
});