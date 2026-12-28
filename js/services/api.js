window.BAApi = (function () {
  // Mengambil file HTML template
  // Dipakai untuk memuat file templates/*.html
  function fetchText(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('Gagal memuat ' + url + ' (' + res.status + ')');
      return res.text();
    });
  }

  // Mengambil data JSON
  // Dipakai untuk membaca dataBahanAjar.json
  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('Gagal memuat ' + url + ' (' + res.status + ')');
      return res.json();
    });
  }

  // Membaca data dari localStorage
  // Kalau belum ada data, memakai data cadangan (fallback)
  function readStoredList(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback.slice();
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback.slice();
    } catch (err) {
      return fallback.slice();
    }
  }

  // Menyimpan data ke localStorage
  function saveStoredList(key, list) { 
    localStorage.setItem(key, JSON.stringify(list));
  }

  // Mengubah angka menjadi format rupiah
  // Contoh: 125000 → Rp125.000
  function formatCurrency(value) {
    var num = Number(value || 0);
    return 'Rp' + num.toLocaleString('id-ID');
  }

  // Mengubah tanggal menjadi format Indonesia
  function formatDateIndo(value) {
    if (!value) return '-';
    var d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d);
  }

  // Mengubah tanggal + jam menjadi format Indonesia
  function formatDateTimeIndo(value) {
    if (!value) return '-';
    var d = new Date(value);
    if (isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d);
  }

  // Menyalin data supaya tidak mengubah objek asli secara langsung
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  //   Membuat nomor otomatis
  // Contoh: DO2026-001, ORD2026-001
  function nextSequence(prefix, list, year, keyName) {
    var max = 0;
    (list || []).forEach(function (item) {
      var code = item[keyName];
      if (!code) return;
      var m = String(code).match(new RegExp('^' + prefix + year + '-(\\d+)$'));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + year + '-' + String(max + 1).padStart(3, '0');
  }

  // Menentukan status stok: Kosong/ Menipis/ Aman
  function buildStatus(item) {
    if (!item) return { label: '-', className: 'warning', icon: '●' };
    if (Number(item.qty) === 0) return { label: 'Kosong', className: 'danger', icon: '⛔' };
    if (Number(item.qty) < Number(item.safety)) return { label: 'Menipis', className: 'warning', icon: '⚠' };
    return { label: 'Aman', className: 'success', icon: '✓' };
  }

  // Menyalin data supaya tidak mengubah objek asli secara langsung
  function cloneList(list) {
    return JSON.parse(JSON.stringify(list || []));
  }

  return {
    fetchText: fetchText,
    fetchJson: fetchJson,
    readStoredList: readStoredList,
    saveStoredList: saveStoredList,
    formatCurrency: formatCurrency,
    formatDateIndo: formatDateIndo,
    formatDateTimeIndo: formatDateTimeIndo,
    clone: clone,
    nextSequence: nextSequence,
    buildStatus: buildStatus,
    cloneList: cloneList
  };
})();
