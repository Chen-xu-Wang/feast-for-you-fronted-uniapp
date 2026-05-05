"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const utils_auth = require("../../utils/auth.js");
const _sfc_main = {
  data() {
    return {
      me: {},
      toUserId: "",
      message: "",
      received: [],
      relation: null
    };
  },
  computed: {
    isBound() {
      return !!this.relation;
    }
  },
  onShow() {
    this.init();
  },
  methods: {
    uid() {
      return utils_auth.getCurrentUserId();
    },
    async init() {
      await this.fetchMe();
      await this.fetchBindRequests();
      await this.fetchRelationship();
    },
    async fetchMe() {
      try {
        const data = await api_index.api.me();
        this.me = data || {};
        utils_auth.setAuth("", data);
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async sendBind() {
      try {
        await api_index.api.sendBindRequest({
          fromUserId: this.uid(),
          toUserId: Number(this.toUserId),
          message: this.message
        });
        common_vendor.index.showToast({ title: "已发送" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async fetchBindRequests() {
      try {
        this.received = await api_index.api.receivedBindRequests(this.uid());
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async accept(id) {
      await api_index.api.acceptBindRequest(id, this.uid());
      this.init();
    },
    async reject(id) {
      await api_index.api.rejectBindRequest(id, this.uid());
      this.init();
    },
    async fetchRelationship() {
      try {
        const data = await api_index.api.currentRelationship(this.uid());
        this.relation = data || null;
      } catch (e) {
        this.relation = null;
      }
    },
    async unbind() {
      try {
        await api_index.api.unbind(this.uid());
        common_vendor.index.showToast({ title: "已解除" });
        this.fetchRelationship();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.me.id || "-"),
    b: common_vendor.t($data.me.nickname || $data.me.username || "未设置"),
    c: common_vendor.t($data.me.email || "-"),
    d: common_vendor.t($data.me.status === 1 ? "正常" : "异常"),
    e: common_vendor.o((...args) => $options.fetchMe && $options.fetchMe(...args), "00"),
    f: $options.isBound
  }, $options.isBound ? {
    g: common_vendor.t($data.relation.id || "-"),
    h: common_vendor.t($data.relation.createdTime || $data.relation.createTime || "-")
  } : {}, {
    i: $options.isBound
  }, $options.isBound ? {
    j: common_vendor.o((...args) => $options.unbind && $options.unbind(...args), "f7")
  } : {}, {
    k: common_vendor.n($options.isBound ? "bound" : "unbound"),
    l: $data.toUserId,
    m: common_vendor.o(($event) => $data.toUserId = $event.detail.value, "dc"),
    n: $data.message,
    o: common_vendor.o(($event) => $data.message = $event.detail.value, "1c"),
    p: common_vendor.o((...args) => $options.sendBind && $options.sendBind(...args), "44"),
    q: !$data.received.length
  }, !$data.received.length ? {} : {}, {
    r: common_vendor.f($data.received, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.id),
        b: common_vendor.t(item.fromUserId),
        c: common_vendor.t(item.message || "想和你绑定成为情侣"),
        d: common_vendor.o(($event) => $options.accept(item.id), item.id),
        e: common_vendor.o(($event) => $options.reject(item.id), item.id),
        f: item.id
      };
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f97f9319"]]);
wx.createPage(MiniProgramPage);
