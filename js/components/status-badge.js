
/* Komponen badge status stok dan tooltip catatan */
window.BAComponents = window.BAComponents || {};
window.BAComponents.registerStatusBadge = function (templates) {
  Vue.component('ba-status-badge', {
    props: ['item'],
    template: templates.statusBadge,
    data: function () {
      return { showTip: false };
    },
    computed: {
      statusInfo: function () {
        return window.BAApi.buildStatus(this.item);
      }
    }
  });
};
