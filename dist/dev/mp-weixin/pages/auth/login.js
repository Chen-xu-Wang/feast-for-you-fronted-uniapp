"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const utils_auth = require("../../utils/auth.js");
const _sfc_main = {
  data() {
    return {
      account: "",
      username: "",
      email: "",
      password: ""
    };
  },
  methods: {
    async login() {
      try {
        const data = await api_index.api.login({ account: this.account, password: this.password });
        utils_auth.setAuth(data.token, data.user);
        common_vendor.index.showToast({ title: "登录成功" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async register() {
      try {
        const data = await api_index.api.register({
          username: this.username,
          email: this.email,
          password: this.password
        });
        utils_auth.setAuth(data.token, data.user);
        common_vendor.index.showToast({ title: "注册成功" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async sendCode() {
      if (!this.email)
        return common_vendor.index.showToast({ title: "请先输入邮箱", icon: "none" });
      try {
        await api_index.api.sendMailCode(this.email);
        common_vendor.index.showToast({ title: "发送成功" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.account,
    b: common_vendor.o(($event) => $data.account = $event.detail.value, "3b"),
    c: $data.username,
    d: common_vendor.o(($event) => $data.username = $event.detail.value, "21"),
    e: $data.email,
    f: common_vendor.o(($event) => $data.email = $event.detail.value, "c2"),
    g: $data.password,
    h: common_vendor.o(($event) => $data.password = $event.detail.value, "51"),
    i: common_vendor.o((...args) => $options.login && $options.login(...args), "0a"),
    j: common_vendor.o((...args) => $options.register && $options.register(...args), "0e"),
    k: common_vendor.o((...args) => $options.sendCode && $options.sendCode(...args), "f0")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-6c56cc25"]]);
wx.createPage(MiniProgramPage);
