
/* Komponen halaman tracking DO */
window.BAComponents = window.BAComponents || {};
window.BAComponents.registerDoTracking = function (templates) {
  Vue.component('ba-do-tracking', {
    props: {
      trackingItems: { type: Array, default: function () { return []; } },
      packages: { type: Array, default: function () { return []; } },
      ekspedisiList: { type: Array, default: function () { return []; } }
    },
    template: templates.doTracking,
    data: function () {
      return {
        searchText: '',
        showTips: true,
        selectedId: null,
        formError: '',
        progressError: '',
        form: {
          nim: '',
          nama: '',
          ekspedisi: '',
          paketCode: '',
          tanggalKirim: '',
          totalHarga: 0
        },
        progressForm: {
          doId: '',
          keterangan: ''
        }
      };
    },
    computed: {
      filteredItems: function () {
        var keyword = String(this.searchText || '').toLowerCase();
        if (!keyword) return this.trackingItems;
        return this.trackingItems.filter(function (item) {
          return String(item.doNo).toLowerCase().indexOf(keyword) > -1 ||
            String(item.nim).toLowerCase().indexOf(keyword) > -1;
        });
      },
      selectedTracking: function () {
        var self = this;
        return this.trackingItems.find(function (item) {
          return item.id === self.selectedId;
        }) || null;
      },
      selectedPackage: function () {
        var self = this;
        return this.packages.find(function (pkt) {
          return pkt.kode === self.form.paketCode;
        }) || null;
      },
      nextDoNumber: function () {
        var year = new Date().getFullYear();
        return window.BAApi.nextSequence('DO', this.trackingItems, year, 'doNo');
      }
    },
    watch: {
      /* Watcher 1: saat paket dipilih, total harga otomatis ikut berubah */
      'form.paketCode': function () {
        var pkg = this.selectedPackage;
        this.form.totalHarga = pkg ? Number(pkg.harga) : 0;
      },
      /* Watcher 2: saat pencarian kosong, detail yang aktif tidak dipaksa hilang */
      searchText: function () {
        // Sengaja tidak dihapus agar UX tetap aman; watcher ini tetap memantau perubahan data.
      }
    },
    mounted: function () {
      this.resetForm();
    },
    methods: {
      formatCurrency: window.BAApi.formatCurrency,
      formatDate: window.BAApi.formatDateIndo,
      applySearch: function () {
        this.selectedId = this.filteredItems[0] ? this.filteredItems[0].id : this.selectedId;
      },
      clearSearch: function () {
        this.searchText = '';
        this.selectedId = null;
      },
      resetForm: function () {
        var today = new Date().toISOString().slice(0, 10);
        this.form = {
          nim: '',
          nama: '',
          ekspedisi: '',
          paketCode: '',
          tanggalKirim: today,
          totalHarga: 0
        };
        this.formError = '';
        this.progressError = '';
      },
      validateDoForm: function () {
        if (!this.form.nim || !this.form.nama || !this.form.ekspedisi || !this.form.paketCode || !this.form.tanggalKirim) {
          return 'Semua field DO harus diisi.';
        }
        if (!this.selectedPackage) return 'Paket yang dipilih tidak valid.';
        return '';
      },
      createDo: function () {
        var msg = this.validateDoForm();
        if (msg) {
          this.formError = msg;
          return;
        }
        var pkg = this.selectedPackage;
        var item = {
          id: Date.now(),
          doNo: this.nextDoNumber,
          nim: this.form.nim,
          nama: this.form.nama,
          ekspedisi: this.form.ekspedisi,
          paketCode: pkg.kode,
          paketNama: pkg.nama,
          paketIsi: window.BAApi.cloneList(pkg.isi),
          tanggalKirim: this.form.tanggalKirim,
          totalHarga: Number(pkg.harga),
          progress: [
            {
              waktu: window.BAApi.formatDateTimeIndo(new Date().toISOString()),
              keterangan: 'DO dibuat dan menunggu pengiriman.'
            }
          ]
        };
        var next = this.trackingItems.slice();
        next.unshift(item);
        this.$emit('change', next);
        this.resetForm();
      },
      addProgress: function () {
        if (!this.progressForm.doId || !this.progressForm.keterangan) {
          this.progressError = 'Pilih DO dan isi keterangan progress.';
          return;
        }
        var nowText = window.BAApi.formatDateTimeIndo(new Date().toISOString());
        var targetId = Number(this.progressForm.doId);
        var next = this.trackingItems.map(function (item) {
          if (item.id !== targetId) return item;
          var copy = window.BAApi.clone(item);
          copy.progress = copy.progress || [];
          copy.progress.unshift({
            waktu: nowText,
            keterangan: this.progressForm.keterangan
          });
          return copy;
        }, this);
        this.$emit('change', next);
        this.progressForm.keterangan = '';
        this.progressError = '';
      }
    }
  });
};
