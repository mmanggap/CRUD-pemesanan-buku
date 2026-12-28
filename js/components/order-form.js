
/* Komponen halaman order baru */
window.BAComponents = window.BAComponents || {};
window.BAComponents.registerOrderForm = function (templates) {
  Vue.component('ba-order-form', {
    props: {
      orderItems: { type: Array, default: function () { return []; } },
      packages: { type: Array, default: function () { return []; } }
    },
    template: templates.orderForm,
    data: function () {
      return {
        formError: '',
        form: {
          nama: '',
          nim: '',
          paketCode: '',
          qty: 1,
          alamat: '',
          notes: ''
        }
      };
    },
    computed: {
      selectedPackage: function () {
        var self = this;
        return this.packages.find(function (pkt) {
          return pkt.kode === self.form.paketCode;
        }) || null;
      },
      nextOrderNo: function () {
        var year = new Date().getFullYear();
        return window.BAApi.nextSequence('ORD', this.orderItems, year, 'orderNo');
      }
    },
    watch: {
      /* Watcher 1: paket yang dipilih akan mengisi catatan awal */
      'form.paketCode': function () {
        if (this.selectedPackage && !this.form.notes) {
          this.form.notes = 'Paket ' + this.selectedPackage.nama;
        }
      },
      /* Watcher 2: qty minimal 1 */
      'form.qty': function (val) {
        if (Number(val) < 1) this.form.qty = 1;
      }
    },
    methods: {
      formatCurrency: window.BAApi.formatCurrency,
      resetForm: function () {
        this.formError = '';
        this.form = {
          nama: '',
          nim: '',
          paketCode: '',
          qty: 1,
          alamat: '',
          notes: ''
        };
      },
      validateForm: function () {
        if (!this.form.nama || !this.form.nim || !this.form.paketCode || !this.form.alamat) {
          return 'Nama, NIM, paket, dan alamat wajib diisi.';
        }
        if (!this.selectedPackage) return 'Paket tidak valid.';
        if (Number(this.form.qty) < 1) return 'Qty minimal 1.';
        return '';
      },
      createOrder: function () {
        var msg = this.validateForm();
        if (msg) {
          this.formError = msg;
          return;
        }
        var pkg = this.selectedPackage;
        var item = {
          id: Date.now(),
          orderNo: this.nextOrderNo,
          nama: this.form.nama,
          nim: this.form.nim,
          paketCode: pkg.kode,
          paketNama: pkg.nama,
          qty: Number(this.form.qty),
          alamat: this.form.alamat,
          notes: this.form.notes,
          status: 'Menunggu',
          createdAt: window.BAApi.formatDateTimeIndo(new Date().toISOString())
        };
        var next = this.orderItems.slice();
        next.unshift(item);
        this.$emit('change', next);
        this.resetForm();
      }
    }
  });
};
