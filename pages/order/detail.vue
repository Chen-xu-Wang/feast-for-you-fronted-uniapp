<template>
  <view class="wrap">
    <view class="card order-head" v-if="orderRecord">
      <view class="title">{{ t("orderDetail.title") }}</view>
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.date") }}</text>
        <text class="value">{{ orderRecord.orderDate || "-" }}</text>
      </view>
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.status") }}</text>
        <text class="value status-value">{{ statusText(orderRecord.status) }}</text>
      </view>
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.remark") }}</text>
        <text class="value">{{ orderRecord.remark || t("orderDetail.noRemark") }}</text>
      </view>
      <image v-if="orderRecord.image" class="order-image" :src="orderRecord.image" mode="aspectFill" />
      <view class="detail-actions" v-if="orderRecord.status === 0">
        <button class="detail-btn primary" @click="confirm">{{ t("orderDetail.confirmCook") }}</button>
        <button class="detail-btn danger-btn" @click="cancel">{{ t("orderDetail.cancelOrder") }}</button>
      </view>
      <view class="detail-actions" v-if="orderRecord.status === 1">
        <button class="detail-btn primary" @click="openCompletePopup">{{ t("orderDetail.completeUpload") }}</button>
        <button class="detail-btn danger-btn" @click="cancel">{{ t("orderDetail.cancelOrder") }}</button>
      </view>
    </view>

    <view class="card" v-for="item in orderItems" :key="item.id">
      <view class="dish-name">{{ item.dishName || `${t("orderDetail.deletedDish")}#${item.dishId}` }}</view>
      <image v-if="item.dishImage" class="dish-image" :src="item.dishImage" mode="aspectFill" />
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.flavor") }}</text>
        <text class="value">{{ item.dishFlavor || "-" }}</text>
      </view>
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.quantity") }}</text>
        <text class="value">x {{ item.quantity }}</text>
      </view>
      <view class="meta-row">
        <text class="label">{{ t("orderDetail.note") }}</text>
        <text class="value">{{ item.note || t("common.none") }}</text>
      </view>
    </view>

    <view class="card" v-if="!orderItems.length && loaded">
      <text>{{ t("orderDetail.noItems") }}</text>
    </view>

    <view v-if="showCompletePopup" class="popup-mask" @click="closeCompletePopup">
      <view class="popup-card" @click.stop>
        <view class="popup-title">{{ t("orderDetail.completeTitle") }}</view>
        <text class="popup-subtitle">{{ t("orderDetail.completeSubtitle") }}</text>
        <view class="upload-preview" @click="chooseImage">
          <image v-if="completeFilePath" :src="completeFilePath" class="preview-image" mode="aspectFill" />
          <text v-else class="upload-tip">{{ t("orderDetail.chooseDoneImage") }}</text>
        </view>
        <textarea v-model="completeRemark" class="ipt area" :placeholder="t('orderDetail.completePlaceholder')" />
        <view class="popup-actions">
          <button class="detail-btn ghost" @click="closeCompletePopup">{{ t("common.cancel") }}</button>
          <button class="detail-btn primary" @click="complete">{{ t("orderDetail.confirmComplete") }}</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { api } from "../../api";
import { getCurrentUserId } from "../../utils/auth";
import { setNavigationTitle, t } from "../../utils/i18n";

export default {
  data() {
    return {
      loaded: false,
      orderId: null,
      orderRecord: null,
      orderItems: [],
      showCompletePopup: false,
      completeFilePath: "",
      completeRemark: ""
    };
  },
  onLoad(query) {
    setNavigationTitle("orderDetail");
    this.orderId = query.orderId;
    this.load(query.orderId);
  },
  methods: {
    t,
    async load(orderId) {
      try {
        const data = await api.orderDetail(orderId, getCurrentUserId());
        this.orderRecord = data.orderRecord || null;
        this.orderItems = data.orderItemDetailList || data.orderItemList || [];
        this.loaded = true;
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    statusText(status) {
      return t(`order.status.${status}`, "") || t("common.unknown");
    },
    async confirm() {
      try {
        await api.confirmOrder(this.orderId, getCurrentUserId());
        uni.showToast({ title: t("orderDetail.confirmSuccess") });
        this.load(this.orderId);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async cancel() {
      try {
        await api.cancelOrder(this.orderId, getCurrentUserId());
        uni.showToast({ title: t("orderDetail.cancelSuccess") });
        this.load(this.orderId);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    openCompletePopup() {
      this.completeRemark = this.orderRecord?.remark || "";
      this.showCompletePopup = true;
    },
    closeCompletePopup() {
      this.showCompletePopup = false;
      this.completeFilePath = "";
      this.completeRemark = "";
    },
    chooseImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.completeFilePath = res.tempFilePaths[0];
        }
      });
    },
    async complete() {
      if (!this.completeFilePath) {
        uni.showToast({ title: t("orderDetail.requireImage"), icon: "none" });
        return;
      }
      try {
        await api.completeOrder({
          orderId: this.orderId,
          currentUserId: getCurrentUserId(),
          filePath: this.completeFilePath,
          remark: this.completeRemark
        });
        uni.showToast({ title: t("orderDetail.completeSuccess") });
        this.closeCompletePopup();
        this.load(this.orderId);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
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
.order-head {
  background: linear-gradient(180deg, #fff8fc 0%, #ffffff 100%);
  border-radius: 30rpx;
  border: 1px solid #ffdbe9;
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.10);
}
.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 12rpx;
  gap: 18rpx;
}
.label { color: #987e8f; }
.value { color: #5f4958; text-align: right; }
.status-value {
  color: #d94f8f;
  font-weight: 700;
}
.order-image, .dish-image {
  margin-top: 14rpx;
  width: 100%;
  height: 260rpx;
  border-radius: 16rpx;
  background: #ffeef5;
}
.dish-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #ff4e90;
}
.detail-actions,
.popup-actions {
  margin-top: 20rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
}
.detail-btn {
  border-radius: 999rpx;
  font-size: 26rpx;
}
.detail-btn.primary {
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ff90bd);
}
.detail-btn.danger-btn {
  color: #c64e6a;
  background: #ffe6ee;
}
.detail-btn.ghost {
  color: #d94f8f;
  background: #fff0f7;
}
.popup-mask {
  position: fixed;
  inset: 0;
  z-index: 30;
  background: rgba(35, 22, 30, 0.48);
  display: flex;
  align-items: center;
  justify-content: center;
}
.popup-card {
  width: 88%;
  border-radius: 30rpx;
  padding: 28rpx;
  background: #fff;
  box-shadow: 0 24rpx 50rpx rgba(255, 103, 159, 0.2);
}
.popup-title {
  color: #f04287;
  font-size: 34rpx;
  font-weight: 800;
}
.popup-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #9f7c90;
  font-size: 24rpx;
}
.upload-preview {
  margin-top: 18rpx;
  height: 280rpx;
  border-radius: 24rpx;
  background: #fff6fb;
  border: 1px dashed #ffbfd8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 24rpx;
}
.upload-tip {
  color: #b3869d;
}
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 16rpx;
  padding: 16rpx;
}
.area {
  min-height: 140rpx;
}
</style>
