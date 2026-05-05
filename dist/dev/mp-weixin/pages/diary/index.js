"use strict";
const common_vendor = require("../../common/vendor.js");
const api_index = require("../../api/index.js");
const utils_auth = require("../../utils/auth.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      date: "",
      title: "",
      content: "",
      editingId: null,
      showDiaryPopup: false
    };
  },
  computed: {
    marks() {
      return [...new Set(this.list.map((x) => x.diaryDate).filter(Boolean))];
    }
  },
  onShow() {
    this.load();
  },
  methods: {
    async load() {
      const uid = utils_auth.getCurrentUserId();
      if (!uid)
        return;
      this.list = await api_index.api.myDiaries(uid);
    },
    async create() {
      try {
        await api_index.api.createDiary({
          currentUserId: utils_auth.getCurrentUserId(),
          diaryDate: this.date,
          title: this.title,
          content: this.content,
          styleTag: "heart"
        });
        common_vendor.index.showToast({ title: "发布成功" });
        this.closeDiaryPopup();
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    fillEdit(item) {
      this.editingId = item.id;
      this.date = item.diaryDate;
      this.title = item.title;
      this.content = item.content;
      this.showDiaryPopup = true;
    },
    async update(id) {
      try {
        await api_index.api.updateDiary({
          id: id || this.editingId,
          currentUserId: utils_auth.getCurrentUserId(),
          diaryDate: this.date,
          title: this.title,
          content: this.content,
          styleTag: "heart"
        });
        common_vendor.index.showToast({ title: "修改成功" });
        this.closeDiaryPopup();
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    async remove(id) {
      try {
        await api_index.api.deleteDiary(id, utils_auth.getCurrentUserId());
        this.load();
      } catch (e) {
        common_vendor.index.showToast({ title: e.message, icon: "none" });
      }
    },
    openDiaryPopup() {
      this.showDiaryPopup = true;
    },
    closeDiaryPopup() {
      this.showDiaryPopup = false;
      this.editingId = null;
      this.date = "";
      this.title = "";
      this.content = "";
    },
    onDateChange(e) {
      this.date = e.detail.value;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($options.marks, (d, k0, i0) => {
      return {
        a: common_vendor.t(d),
        b: d
      };
    }),
    b: common_vendor.f($data.list, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.diaryDate || "-"),
        b: common_vendor.t(item.title || "未命名日记"),
        c: common_vendor.t(item.content || "今天还没写内容"),
        d: common_vendor.o(($event) => $options.fillEdit(item), item.id),
        e: common_vendor.o(($event) => $options.update(item.id), item.id),
        f: common_vendor.o(($event) => $options.remove(item.id), item.id),
        g: item.id
      };
    }),
    c: !$data.list.length
  }, !$data.list.length ? {} : {}, {
    d: common_vendor.o((...args) => $options.openDiaryPopup && $options.openDiaryPopup(...args), "8e"),
    e: $data.showDiaryPopup
  }, $data.showDiaryPopup ? common_vendor.e({
    f: common_vendor.t($data.editingId ? "编辑恋爱日记" : "发布恋爱日记"),
    g: common_vendor.o((...args) => $options.closeDiaryPopup && $options.closeDiaryPopup(...args), "79"),
    h: common_vendor.t($data.date || "请选择日记日期"),
    i: $data.date,
    j: common_vendor.o((...args) => $options.onDateChange && $options.onDateChange(...args), "02"),
    k: $data.title,
    l: common_vendor.o(($event) => $data.title = $event.detail.value, "9b"),
    m: $data.content,
    n: common_vendor.o(($event) => $data.content = $event.detail.value, "54"),
    o: common_vendor.o((...args) => $options.closeDiaryPopup && $options.closeDiaryPopup(...args), "6e"),
    p: $data.editingId
  }, $data.editingId ? {
    q: common_vendor.o(($event) => $options.update(), "32")
  } : {
    r: common_vendor.o((...args) => $options.create && $options.create(...args), "4d")
  }, {
    s: common_vendor.o(() => {
    }, "c3"),
    t: common_vendor.o((...args) => $options.closeDiaryPopup && $options.closeDiaryPopup(...args), "a4")
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f59bc1bc"]]);
wx.createPage(MiniProgramPage);
