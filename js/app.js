/* Boot aplikasi: memuat JSON, template, lalu mendaftarkan komponen Vue */
(function () {

  //  pasangan nama tamplate dan file html nya
  var TEMPLATE_MAP = {
    statusBadge: './templates/status-badge.html',
    appModal: './templates/app-modal.html',
    stockTable: './templates/stock-table.html',
    doTracking: './templates/do-tracking.html',
    orderForm: './templates/order-form.html'
  };

  // menentukan lokasi data json
  var DATA_URL = './data/dataBahanAjar.json';

  // tentukan key localStorage
  var STORAGE_KEYS = {
    stock: 'vue-ut-stock-items',
    tracking: 'vue-ut-tracking-items',
    order: 'vue-ut-order-items'
  };

  //  Membaca semua template HTML dengan fetchText 
  // Hasilnya disimpan ke objek templates
  function loadTemplates() {
    var keys = Object.keys(TEMPLATE_MAP);
    var promises = keys.map(function (key) {
      return window.BAApi.fetchText(TEMPLATE_MAP[key]).then(function (html) {
        return { key: key, html: html };
      });
    });
    return Promise.all(promises).then(function (results) {
      var map = {};
      results.forEach(function (item) {
        map[item.key] = item.html;
      });
      return map;
    });
  }
  //  Mendaftarkan semua komponen: status bade, modal, stok tabel, tracking do, order form
  function registerAllComponents(templates) {
    window.BAComponents.registerStatusBadge(templates);
    window.BAComponents.registerAppModal(templates);
    window.BAComponents.registerStockTable(templates);
    window.BAComponents.registerDoTracking(templates);
    window.BAComponents.registerOrderForm(templates);
  }

  // bagian inti pada aplikasi vue
  function startApp(initialData, templates) {
    registerAllComponents(templates);

    new Vue({
      el: '#app',
      data: function () {
        var base = initialData || {};
        return {
          activeTab: 'stok',  // tab awal adalah stok
          upbjjList: base.upbjjList || [],  // diambil dari data JSON
          kategoriList: base.kategoriList || [],  // diambil dari data JSON
          paketList: base.paketList || [],  // diambil dari data JSON
          ekspedisiList: ['JNE Regular', 'JNE Express'], // ditulis langsung di program  ini
          stockItems: window.BAApi.readStoredList(STORAGE_KEYS.stock, base.stockList || []), // diambil dari localStorage atau data awal
          trackingItems: window.BAApi.readStoredList(STORAGE_KEYS.tracking, base.trackingList || []), // diambil dari localStorage atau data awal
          orderItems: window.BAApi.readStoredList(STORAGE_KEYS.order, base.orderList || []) // diambil dari localStorage atau data awals
        };
      },

      // Untuk methods penyimpanan
      methods: {
        saveStockItems: function (next) {
          this.stockItems = next;
          window.BAApi.saveStoredList(STORAGE_KEYS.stock, this.stockItems);
        },
        saveTrackingItems: function (next) {
          this.trackingItems = next;
          window.BAApi.saveStoredList(STORAGE_KEYS.tracking, this.trackingItems);
        },
        saveOrderItems: function (next) {
          this.orderItems = next;
          window.BAApi.saveStoredList(STORAGE_KEYS.order, this.orderItems);
        }
      }
    });
  }

  Promise.all([
    window.BAApi.fetchJson(DATA_URL),
    loadTemplates()
  ])
    .then(function (results) {
      var initialData = results[0];
      var templates = results[1];
      startApp(initialData, templates);
    })
    .catch(function (err) {
      document.body.innerHTML =
        '<div style="font-family:Arial;padding:24px;color:#b91c1c;">' +
        '<h2>Gagal memuat aplikasi</h2>' +
        '<pre style="white-space:pre-wrap;">' + err.message + '</pre>' +
        '<p>Pastikan membuka lewat Live Server / local server.</p>' +
        '</div>';
      console.error(err);
    });
})();
