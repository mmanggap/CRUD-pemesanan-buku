
/* Komponen modal konfirmasi umum */
window.BAComponents = window.BAComponents || {};
window.BAComponents.registerAppModal = function (templates) {
  Vue.component('ba-app-modal', {
    props: {
      show: { type: Boolean, default: false },
      title: { type: String, default: 'Konfirmasi' },
      message: { type: String, default: '' },
      cancelLabel: { type: String, default: 'Batal' },
      confirmLabel: { type: String, default: 'OK' }
    },
    template: templates.appModal
  });
};
