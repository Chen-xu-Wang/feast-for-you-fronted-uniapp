"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  methods: {
    go(url) {
      common_vendor.index.navigateTo({ url });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o(($event) => $options.go("/pages/auth/login"), "93"),
    b: common_vendor.o(($event) => $options.go("/pages/dish/index"), "d2"),
    c: common_vendor.o(($event) => $options.go("/pages/order/index"), "40"),
    d: common_vendor.o(($event) => $options.go("/pages/diary/index"), "e6"),
    e: common_vendor.o(($event) => $options.go("/pages/profile/index"), "03")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2c5296db"]]);
wx.createPage(MiniProgramPage);
