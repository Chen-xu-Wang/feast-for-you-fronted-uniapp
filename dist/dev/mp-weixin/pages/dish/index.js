"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      keyword: "",
      imgPath: "",
      showCreatePopup: false,
      form: { name: "", flavor: "", description: "" }
    };
  },
  computed: {
    filteredList() {
      const key = this.keyword.trim();
      if (!key)
        return this.list;
      return this.list.filter((d) => (d.name || "").includes(key));
    }
  },
  onShow() {
    this.load();
  },
  methods: {
    async load() {
      try {
        this.list = await api_index.api.dishList();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 1,
        success: (res) => {
          this.imgPath = res.tempFilePaths[0];
        }
      });
    },
    async createDish() {
      try {
        await api_index.api.createDish({ filePath: this.imgPath, formData: this.form });
        common_vendor.index.showToast({ title: "新增成功" });
        this.closeCreatePopup();
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    openCreatePopup() {
      this.showCreatePopup = true;
    },
    closeCreatePopup() {
      this.showCreatePopup = false;
      this.form = { name: "", flavor: "", description: "" };
      this.imgPath = "";
    },
    async edit(item) {
      try {
        await api_index.api.updateDish({
          id: item.id,
          filePath: this.imgPath || "",
          formData: {
            name: item.name,
            flavor: item.flavor || "",
            description: item.description || "",
            image: item.image || ""
          }
        });
        common_vendor.index.showToast({ title: "修改成功" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async remove(id) {
      try {
        await api_index.api.deleteDish(id);
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async like(id) {
      try {
        await api_index.api.likeDish(id);
        common_vendor.index.showToast({ title: "已点赞" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async favorite(id) {
      try {
        await api_index.api.favoriteDish(id);
        common_vendor.index.showToast({ title: "已收藏" });
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.keyword,
    b: common_vendor.o(($event) => $data.keyword = $event.detail.value, "3c"),
    c: common_vendor.f($options.filteredList, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: item.image
      }, item.image ? {
        c: item.image
      } : {}, {
        d: common_vendor.t(item.flavor || "家常"),
        e: common_vendor.t(item.description || "暂无描述"),
        f: common_vendor.o(($event) => $options.like(item.id), item.id),
        g: common_vendor.o(($event) => $options.favorite(item.id), item.id),
        h: common_vendor.o(($event) => $options.edit(item), item.id),
        i: common_vendor.o(($event) => $options.remove(item.id), item.id),
        j: item.id
      });
    }),
    d: common_vendor.o((...args) => $options.openCreatePopup && $options.openCreatePopup(...args), "c6"),
    e: $data.showCreatePopup
  }, $data.showCreatePopup ? common_vendor.e({
    f: common_vendor.o((...args) => $options.closeCreatePopup && $options.closeCreatePopup(...args), "76"),
    g: $data.form.name,
    h: common_vendor.o(($event) => $data.form.name = $event.detail.value, "b5"),
    i: $data.form.flavor,
    j: common_vendor.o(($event) => $data.form.flavor = $event.detail.value, "c4"),
    k: $data.form.description,
    l: common_vendor.o(($event) => $data.form.description = $event.detail.value, "d1"),
    m: $data.imgPath
  }, $data.imgPath ? {
    n: $data.imgPath
  } : {}, {
    o: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args), "b4"),
    p: common_vendor.o((...args) => $options.closeCreatePopup && $options.closeCreatePopup(...args), "dc"),
    q: common_vendor.o((...args) => $options.createDish && $options.createDish(...args), "e1"),
    r: common_vendor.o(() => {
    }, "c8"),
    s: common_vendor.o((...args) => $options.closeCreatePopup && $options.closeCreatePopup(...args), "58")
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-60965e03"]]);
wx.createPage(MiniProgramPage);
