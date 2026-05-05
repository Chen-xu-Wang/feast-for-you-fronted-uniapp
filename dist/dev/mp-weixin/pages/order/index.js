"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const utils_auth = require("../../utils/auth.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      orderDate: "",
      remark: "",
      dishId: "",
      quantity: "1"
    };
  },
  onShow() {
    this.load();
  },
  methods: {
    userId() {
      return utils_auth.getCurrentUserId();
    },
    async load() {
      const uid = this.userId();
      if (!uid)
        return;
      try {
        this.list = await api_index.api.myOrders(uid);
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async create() {
      const uid = this.userId();
      if (!uid)
        return common_vendor.index.showToast({ title: "请先登录", icon: "none" });
      try {
        await api_index.api.createOrder({
          currentUserId: uid,
          orderDate: this.orderDate,
          remark: this.remark,
          itemList: [
            { dishId: Number(this.dishId), quantity: Number(this.quantity), note: "" }
          ]
        });
        common_vendor.index.showToast({ title: "创建成功" });
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    detail(id) {
      common_vendor.index.navigateTo({ url: `/pages/order/detail?orderId=${id}` });
    },
    async confirm(id) {
      try {
        await api_index.api.confirmOrder(id, this.userId());
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async complete(id) {
      try {
        await api_index.api.completeOrder(id, this.userId());
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async cancel(id) {
      try {
        await api_index.api.cancelOrder(id, this.userId());
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.orderDate,
    b: common_vendor.o(($event) => $data.orderDate = $event.detail.value, "25"),
    c: $data.remark,
    d: common_vendor.o(($event) => $data.remark = $event.detail.value, "d0"),
    e: $data.dishId,
    f: common_vendor.o(($event) => $data.dishId = $event.detail.value, "83"),
    g: $data.quantity,
    h: common_vendor.o(($event) => $data.quantity = $event.detail.value, "55"),
    i: common_vendor.o((...args) => $options.create && $options.create(...args), "95"),
    j: common_vendor.f($data.list, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.id),
        b: common_vendor.t(item.orderDate),
        c: common_vendor.t(item.status),
        d: common_vendor.o(($event) => $options.detail(item.id), item.id),
        e: common_vendor.o(($event) => $options.confirm(item.id), item.id),
        f: common_vendor.o(($event) => $options.complete(item.id), item.id),
        g: common_vendor.o(($event) => $options.cancel(item.id), item.id),
        h: item.id
      };
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-a4b7abaf"]]);
wx.createPage(MiniProgramPage);
