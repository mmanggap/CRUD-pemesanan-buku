/* Komponen halaman stok bahan ajar */
window.BAComponents = window.BAComponents || {};
window.BAComponents.registerStockTable = function (templates) {
  Vue.component('ba-stock-table', {
    props: {
      items: { type: Array, default: function () { return []; } }, // daftar stok yang akan ditampilkan
      upbjjList: { type: Array, default: function () { return []; } }, // daftar pilihan upbjj
      kategoriList: { type: Array, default: function () { return []; } } // daftar pilihan kategori
    },
    template: templates.stockTable,

    // data sementara supaya tampilan bisa berubah sesuai pilihan pengguna
    data: function () {
      return {
        searchKeyword: '',
        selectedUpbjj: '',
        selectedKategori: '',
        stockMode: 'all',
        sortKey: 'judul',
        sortDir: 'asc',
        showCreate: false,
        editMode: false,
        editId: null,
        deleteTarget: null,
        showDeleteModal: false,
        formError: '',
        form: {
          kode: '',
          judul: '',
          kategori: '',
          upbjj: '',
          lokasiRak: '',
          harga: 0,
          qty: 0,
          safety: 0,
          catatanHTML: ''
        }
      };
    },
    computed: {
      // untuk menampilkan kategori yang sesuai dengan UPBJJ yang dipilih.
      availableCategories: function () { 
        var self = this;
        if (!this.selectedUpbjj) return [];
        var set = {};
        this.items.forEach(function (item) {
          if (item.upbjj === self.selectedUpbjj) set[item.kategori] = true;
        });
        return Object.keys(set).sort();
      },
      filteredItems: function () {
        var self = this;
        var keyword = String(this.searchKeyword || '').toLowerCase();
        return this.items.filter(function (item) {
          var matchKeyword = !keyword ||
            String(item.kode).toLowerCase().indexOf(keyword) > -1 ||
            String(item.judul).toLowerCase().indexOf(keyword) > -1;
          var matchUpbjj = !self.selectedUpbjj || item.upbjj === self.selectedUpbjj;
          var matchKategori = !self.selectedKategori || item.kategori === self.selectedKategori;
          var qty = Number(item.qty);
          var safety = Number(item.safety);
          var matchStock = true;
          if (self.stockMode === 'warning') matchStock = qty < safety;
          if (self.stockMode === 'empty') matchStock = qty === 0;
          if (self.stockMode === 'reorder') matchStock = qty <= safety;
          return matchKeyword && matchUpbjj && matchKategori && matchStock;
        });
      },
      sortedItems: function () {
        var arr = this.filteredItems.slice();
        var key = this.sortKey;
        var dir = this.sortDir === 'asc' ? 1 : -1;
        arr.sort(function (a, b) {
          var left = a[key];
          var right = b[key];
          if (key === 'judul') return String(left).localeCompare(String(right)) * dir;
          return (Number(left) - Number(right)) * dir;
        });
        return arr;
      }
    },
    watch: {
      /* Watcher 1: kategori ikut disesuaikan saat UT-Daerah berubah */
      selectedUpbjj: function () {
        if (!this.selectedUpbjj) {
          this.selectedKategori = '';
          return;
        }
        if (this.availableCategories.indexOf(this.selectedKategori) === -1) {
          this.selectedKategori = '';
        }
      },
      /* Watcher 2: perubahan mode stock mengembalikan sort ke ASC agar konsisten */
      stockMode: function () {
        this.sortDir = 'asc';
      }
    },
    methods: {
      formatCurrency: window.BAApi.formatCurrency,
      toggleSortDir: function () {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      },
      resetFilters: function () {
        this.searchKeyword = '';
        this.selectedUpbjj = '';
        this.selectedKategori = '';
        this.stockMode = 'all';
        this.sortKey = 'judul';
        this.sortDir = 'asc';
      },
      clearForm: function () {
        this.editMode = false;
        this.editId = null;
        this.formError = '';
        this.form = {
          kode: '',
          judul: '',
          kategori: '',
          upbjj: '',
          lokasiRak: '',
          harga: 0,
          qty: 0,
          safety: 0,
          catatanHTML: ''
        };
      },
      startEdit: function (item) {
        this.showCreate = true;
        this.editMode = true;
        this.editId = item.id;
        this.formError = '';
        this.form = window.BAApi.clone(item);
      },
      validateForm: function () {
        if (!this.form.kode || !this.form.judul || !this.form.kategori || !this.form.upbjj || !this.form.lokasiRak) {
          return 'Semua field utama harus diisi.';
        }
        if (Number(this.form.harga) < 0 || Number(this.form.qty) < 0 || Number(this.form.safety) < 0) {
          return 'Harga, qty, dan safety tidak boleh negatif.';
        }
        return '';
      },
      saveStock: function () {
        var msg = this.validateForm();
        if (msg) {
          this.formError = msg;
          return;
        }
        var payload = window.BAApi.clone(this.form);
        payload.id = this.editMode ? this.editId : Date.now();
        payload.harga = Number(payload.harga);
        payload.qty = Number(payload.qty);
        payload.safety = Number(payload.safety);

        var next = this.items.slice();
        if (this.editMode) {
          var idx = next.findIndex(function (x) { return x.id === payload.id; });
          if (idx > -1) next.splice(idx, 1, payload);
        } else {
          next.unshift(payload);
        }
        this.$emit('change', next);
        this.clearForm();
        this.showCreate = false;
      },
      askDelete: function (item) {
        this.deleteTarget = item;
        this.showDeleteModal = true;
      },
      cancelDelete: function () {
        this.showDeleteModal = false;
        this.deleteTarget = null;
      },
      confirmDelete: function () {
        if (!this.deleteTarget) return;
        var targetId = this.deleteTarget.id;
        var next = this.items.filter(function (x) {
          return x.id !== targetId;
        });
        this.$emit('change', next);
        this.cancelDelete();
        if (this.editId === targetId) {
          this.clearForm();
        }
      }
    }
  });
};
