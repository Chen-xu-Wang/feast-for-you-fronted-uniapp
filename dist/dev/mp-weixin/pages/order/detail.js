"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const utils_auth = require("../../utils/auth.js");
const _sfc_main = {
  data() {
    return {
      loaded: false,
      orderRecord: null,
      orderItems: []
    };
  },
  onLoad(query) {
    this.load(query.orderId);
  },
  methods: {
    async load(orderId) {
      try {
        const data = await api_index.api.orderDetail(orderId, utils_auth.getCurrentUserId());
        this.orderRecord = data.orderRecord || null;
        this.orderItems = data.orderItemDetailList || data.orderItemList || [];
        this.loaded = true;
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.orderRecord
  }, $data.orderRecord ? common_vendor.e({
    b: common_vendor.t($data.orderRecord.orderDate || "-"),
    c: common_vendor.t($data.orderRecord.status),
    d: common_vendor.t($data.orderRecord.remark || "无备注"),
    e: $data.orderRecord.image
  }, $data.orderRecord.image ? {
    f: $data.orderRecord.image
  } : {}) : {}, {
    g: common_vendor.f($data.orderItems, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.dishName || `菜品#${item.dishId}`),
        b: item.dishImage
      }, item.dishImage ? {
        c: item.dishImage
      } : {}, {
        d: common_vendor.t(item.dishFlavor || "-"),
        e: common_vendor.t(item.quantity),
        f: common_vendor.t(item.note || "无"),
        g: item.id
      });
    }),
    h: !$data.orderItems.length && $data.loaded
  }, !$data.orderItems.length && $data.loaded ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-5511cfa9"]]);
wx.createPage(MiniProgramPage);
