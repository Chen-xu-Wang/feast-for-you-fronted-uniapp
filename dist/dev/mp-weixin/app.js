"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/home/index.js";
  "./pages/auth/login.js";
  "./pages/dish/index.js";
  "./pages/order/index.js";
  "./pages/order/detail.js";
  "./pages/diary/index.js";
  "./pages/profile/index.js";
}
const _sfc_main = {
  onLaunch() {
    console.log("Feast For You miniapp launched");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
