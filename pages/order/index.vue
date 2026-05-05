<template>
  <view class="wrap">
    <view class="order-hero">
      <text class="eyebrow">{{ t("order.eyebrow") }}</text>
      <view class="hero-title">{{ t("order.heroTitle") }}</view>
      <text class="hero-subtitle">{{ t("order.heroSubtitle") }}</text>
      <view class="hero-stats">
        <view class="stat-pill">{{ t("order.orderCount") }} {{ list.length }}</view>
        <view class="stat-pill">{{ t("order.dishCount") }} {{ dishOptions.length }}</view>
      </view>
    </view>

    <view class="status-tabs">
      <view class="status-tab" :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">{{ t("order.tabs.pending") }}</view>
      <view class="status-tab" :class="{ active: activeTab === 'doing' }" @click="activeTab = 'doing'">{{ t("order.tabs.doing") }}</view>
      <view class="status-tab" :class="{ active: activeTab === 'done' }" @click="activeTab = 'done'">{{ t("order.tabs.done") }}</view>
      <view class="status-tab" :class="{ active: activeTab === 'history' }" @click="activeTab = 'history'">{{ t("order.tabs.history") }}</view>
    </view>

    <view v-if="!visibleOrders.length" class="empty-card">
      <text class="empty-title">{{ t("order.emptyTitle") }}</text>
      <text class="empty-desc">{{ t("order.emptyDesc") }}</text>
    </view>

    <view class="card order-card" v-for="item in visibleOrders" :key="item.id">
      <view class="item-title">{{ t("order.orderNo") }}{{ item.id }}</view>
      <view class="order-meta">
        <text class="date-pill">{{ item.orderDate || t("order.noDate") }}</text>
        <text class="status-pill">{{ statusText(item.status) }}</text>
      </view>
      <view class="row">
        <button size="mini" class="mini-btn primary" @click="detail(item.id)">{{ t("order.detail") }}</button>
      </view>
    </view>

    <view class="fab" @click="openCreatePopup">✚</view>

    <view v-if="showCreatePopup" class="popup-mask" @click="closeCreatePopup">
      <view class="popup-card" @click.stop>
        <view class="popup-head">
          <view>
            <view class="popup-title">{{ t("order.createTitle") }}</view>
            <view class="popup-subtitle">{{ t("order.createSubtitle") }}</view>
          </view>
          <view class="close-btn" @click="closeCreatePopup">×</view>
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("order.date") }}</text>
          <picker mode="date" :value="orderDate" @change="onDateChange">
            <view class="ipt picker-value">{{ orderDate || t("order.chooseDate") }}</view>
          </picker>
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("order.dishSelect") }}</text>
          <picker :value="selectedDishIndex" :range="dishOptions" range-key="name" @change="onDishChange">
            <view class="ipt picker-value">{{ selectedDishLabel }}</view>
          </picker>
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("order.quantity") }}</text>
          <input v-model="quantity" class="ipt" type="number" :placeholder="t('order.quantityPlaceholder')" />
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("order.remark") }}</text>
          <input v-model="remark" class="ipt" :placeholder="t('order.remarkPlaceholder')" />
        </view>

        <view class="popup-actions">
          <button size="mini" class="ghost-btn" @click="closeCreatePopup">{{ t("common.cancel") }}</button>
          <button size="mini" class="btn-primary" @click="create">{{ t("order.createConfirm") }}</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { api } from "../../api";
import { getCurrentUserId } from "../../utils/auth";
import { setNavigationTitle } from "../../utils/i18n";
import { t } from "../../utils/i18n";

export default {
  data() {
    return {
      list: [],
      orderDate: "",
      remark: "",
      quantity: "1",
      dishOptions: [],
      selectedDishIndex: -1,
      activeTab: "pending",
      showCreatePopup: false
    };
  },
  computed: {
    selectedDishLabel() {
      if (this.selectedDishIndex < 0 || !this.dishOptions[this.selectedDishIndex]) {
        return t("order.chooseDish");
      }
      const dish = this.dishOptions[this.selectedDishIndex];
      return `${dish.name}${dish.flavor ? `（${dish.flavor}）` : ""}`;
    },
    visibleOrders() {
      if (this.activeTab === "pending") return this.list.filter((item) => item.status === 0);
      if (this.activeTab === "doing") return this.list.filter((item) => item.status === 1);
      if (this.activeTab === "done") return this.list.filter((item) => item.status === 2);
      return this.list.filter((item) => item.status === 2 || item.status === 3);
    }
  },
  onShow() {
    setNavigationTitle("order");
    this.load();
    this.loadDishOptions();
  },
  methods: {
    userId() {
      return getCurrentUserId();
    },
    t,
    async load() {
      const uid = this.userId();
      if (!uid) return;
      try {
        this.list = await api.myOrders(uid);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async create() {
      const uid = this.userId();
      if (!uid) return uni.showToast({ title: t("order.loginRequired"), icon: "none" });
      const dish = this.dishOptions[this.selectedDishIndex];
      if (!this.orderDate) return uni.showToast({ title: t("order.requireDate"), icon: "none" });
      if (!dish) return uni.showToast({ title: t("order.requireDish"), icon: "none" });
      if (!Number(this.quantity)) return uni.showToast({ title: t("order.requireQuantity"), icon: "none" });
      try {
        await api.createOrder({
          currentUserId: uid,
          orderDate: this.orderDate,
          remark: this.remark,
          itemList: [
            { dishId: Number(dish.id), quantity: Number(this.quantity), note: "" }
          ]
        });
        uni.showToast({ title: t("order.createSuccess") });
        this.closeCreatePopup();
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async loadDishOptions() {
      try {
        this.dishOptions = await api.dishList();
      } catch (e) {
        this.dishOptions = [];
      }
    },
    onDishChange(e) {
      this.selectedDishIndex = Number(e.detail.value);
    },
    onDateChange(e) {
      this.orderDate = e.detail.value;
    },
    openCreatePopup() {
      this.showCreatePopup = true;
    },
    closeCreatePopup() {
      this.showCreatePopup = false;
      this.orderDate = "";
      this.remark = "";
      this.quantity = "1";
      this.selectedDishIndex = -1;
    },
    detail(id) {
      uni.navigateTo({ url: `/pages/order/detail?orderId=${id}` });
    },
    statusText(status) {
      return t(`order.status.${status}`, "") || t("common.unknown");
    }
  }
};
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  padding: 24rpx;
  background: linear-gradient(180deg, #fff4fa 0%, #fffaf6 52%, #fff6fb 100%);
}
.order-hero {
  border-radius: 34rpx;
  padding: 34rpx 30rpx;
  background: linear-gradient(135deg, #fff0f7 0%, #fff6df 100%);
  box-shadow: 0 18rpx 42rpx rgba(255, 111, 169, 0.14);
}
.eyebrow {
  color: #ff7fac;
  font-size: 22rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}
.hero-title {
  margin-top: 12rpx;
  color: #4f3544;
  font-size: 42rpx;
  font-weight: 800;
}
.hero-subtitle {
  display: block;
  margin-top: 10rpx;
  color: #9a7188;
  font-size: 25rpx;
}
.hero-stats {
  display: flex;
  gap: 14rpx;
  margin-top: 22rpx;
}
.stat-pill,
.date-pill,
.status-pill {
  border-radius: 999rpx;
  padding: 8rpx 18rpx;
  font-size: 23rpx;
}
.stat-pill {
  color: #d94f8f;
  background: rgba(255, 255, 255, 0.72);
}
.status-tabs {
  margin-top: 22rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}
.status-tab {
  text-align: center;
  padding: 14rpx 0;
  border-radius: 999rpx;
  color: #b76d93;
  background: #fff;
  border: 1px solid #ffd8ea;
  font-size: 24rpx;
}
.status-tab.active {
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ff90bd);
  box-shadow: 0 10rpx 22rpx rgba(255, 111, 169, 0.22);
}
.empty-card {
  margin-top: 22rpx;
  padding: 40rpx 28rpx;
  border-radius: 30rpx;
  background: #fff;
  text-align: center;
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.08);
}
.empty-title {
  display: block;
  color: #d94f8f;
  font-size: 30rpx;
  font-weight: 700;
}
.empty-desc {
  display: block;
  margin-top: 8rpx;
  color: #9b7a8f;
  font-size: 24rpx;
}
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 12rpx;
  padding: 16rpx;
}
.order-card {
  margin: 22rpx 0 0;
  border-radius: 30rpx;
  background: linear-gradient(180deg, #fffafd 0%, #ffffff 100%);
  border: 1px solid #ffdbe9;
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.10);
}
.item-title { font-size: 32rpx; color: #ff4e90; font-weight: 800; }
.order-meta {
  display: flex;
  gap: 12rpx;
  margin-top: 14rpx;
}
.date-pill {
  color: #c48322;
  background: #fff4dc;
}
.status-pill {
  color: #c35f91;
  background: #fff0f7;
}
.row { display: grid; grid-template-columns: 1fr; gap: 10rpx; margin-top: 18rpx; }
.mini-btn {
  border-radius: 999rpx;
  font-size: 22rpx;
}
.mini-btn.primary { color: #fff; background: #ff7fac; }
.mini-btn.warm { color: #9b6719; background: #fff0c7; }
.mini-btn.ghost { color: #d94f8f; background: #fff0f7; }
.mini-btn.danger-btn { color: #c64e6a; background: #ffe6ee; }
.fab {
  position: fixed;
  right: 36rpx;
  bottom: 130rpx;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff7fac, #ff4e90);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 46rpx;
  box-shadow: 0 12rpx 28rpx rgba(255, 78, 144, 0.35);
  z-index: 20;
}
.popup-mask {
  position: fixed;
  inset: 0;
  background: rgba(35, 22, 30, 0.48);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
}
.popup-card {
  width: 88%;
  max-height: 82vh;
  overflow-y: auto;
  background: linear-gradient(180deg, #fff9fc 0%, #ffffff 100%);
  border-radius: 28rpx;
  padding: 28rpx;
  box-shadow: 0 24rpx 50rpx rgba(255, 103, 159, 0.2);
}
.popup-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12rpx;
}
.popup-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #f04287;
}
.popup-subtitle {
  margin-top: 6rpx;
  color: #9f7c90;
  font-size: 24rpx;
}
.close-btn {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  background: #ffe6f1;
  color: #cf4b82;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  line-height: 1;
}
.field-block { margin-top: 16rpx; }
.field-label {
  color: #a2798f;
  font-size: 24rpx;
}
.picker-value { color: #7f6575; }
.popup-actions {
  display: flex;
  justify-content: space-between;
  gap: 14rpx;
  margin-top: 22rpx;
}
.ghost-btn {
  border: 1px solid #ffcae0;
  color: #d2578d;
  background: #fff;
}
</style>
