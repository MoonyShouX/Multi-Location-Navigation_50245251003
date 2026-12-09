// =====================================================================
// data.js
// Tugas: menyimpan DATA GRAPH (lokasi dan jalan penghubungnya).
// File ini hanya berisi data, tidak ada logika.
// =====================================================================

// NODES: daftar lokasi. Setiap node punya id unik, nama, dan koordinat.
const NODES = [
  { id: 'its',      name: 'Kampus ITS',         lat: -7.2820, lng: 112.7950 },
  { id: 'unairC',   name: 'Kampus C Unair',     lat: -7.2700, lng: 112.7845 },
  { id: 'galaxy',   name: 'Galaxy Mall',        lat: -7.2753, lng: 112.7818 },
  { id: 'pakuwon',  name: 'Pakuwon City Mall',  lat: -7.2765, lng: 112.8060 },
  { id: 'kenjeran', name: 'Pantai Kenjeran',    lat: -7.2380, lng: 112.7960 },
  { id: 'soetomo',  name: 'RSUD Dr. Soetomo',   lat: -7.2683, lng: 112.7579 },
  { id: 'gubeng',   name: 'Stasiun Gubeng',     lat: -7.2652, lng: 112.7522 },
  { id: 'tp',       name: 'Tunjungan Plaza',    lat: -7.2623, lng: 112.7398 },
  { id: 'tugu',     name: 'Tugu Pahlawan',      lat: -7.2456, lng: 112.7378 },
  { id: 'bungkul',  name: 'Taman Bungkul',      lat: -7.2911, lng: 112.7398 },
  { id: 'kbs',      name: 'Kebun Binatang Sby', lat: -7.2960, lng: 112.7368 },
  { id: 'royal',    name: 'Royal Plaza',        lat: -7.3086, lng: 112.7345 },
  { id: 'upn',      name: 'UPN Veteran Jatim',  lat: -7.3333, lng: 112.7887 },
];

// EDGES: pasangan node yang terhubung jalan (tidak berarah / dua arah).
const EDGES = [
  ['its', 'pakuwon'],
  ['its', 'galaxy'],
  ['its', 'unairC'],
  ['its', 'upn'],
  ['galaxy', 'unairC'],
  ['galaxy', 'gubeng'],
  ['unairC', 'kenjeran'],
  ['unairC', 'soetomo'],
  ['pakuwon', 'kenjeran'],
  ['kenjeran', 'tugu'],
  ['soetomo', 'gubeng'],
  ['gubeng', 'tp'],
  ['tp', 'tugu'],
  ['tp', 'bungkul'],
  ['bungkul', 'kbs'],
  ['kbs', 'royal'],
  ['royal', 'upn'],
];
