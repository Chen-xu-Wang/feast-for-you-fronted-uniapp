<template>
  <view class="wrap">
    <view class="diary-hero">
      <text class="eyebrow">{{ t("diary.eyebrow") }}</text>
      <view class="hero-title">{{ t("diary.heroTitle") }}</view>
      <text class="hero-subtitle">{{ t("diary.heroSubtitle") }}</text>
    </view>

    <view class="calendar-card">
      <view class="title">{{ t("diary.datesTitle") }}</view>
      <view class="month-grid">
        <view v-for="d in marks" :key="d" class="mark">{{ d }}</view>
      </view>
      <text v-if="!marks.length" class="tip">{{ t("diary.noMarks") }}</text>
    </view>

    <view class="timeline-wrap">
      <view class="timeline-item" v-for="item in list" :key="item.id">
        <view class="timeline-left">
          <view class="timeline-dot">❤</view>
          <view class="timeline-line"></view>
        </view>
        <view class="card diary-card">
          <view class="diary-head">
            <view class="date-badge">{{ item.diaryDate || "-" }}</view>
          </view>
          <view class="item-title">{{ item.title || t("diary.untitled") }}</view>
          <text class="diary-content">{{ item.content || t("diary.noContent") }}</text>
          <view class="action-grid">
            <view class="action-btn edit-btn" @click="fillEdit(item)">✍️ {{ t("diary.edit") }}</view>
            <view class="action-btn save-btn" @click="update(item.id)">💾 {{ t("diary.save") }}</view>
            <view class="action-btn del-btn" @click="remove(item.id)">🗑️ {{ t("diary.remove") }}</view>
          </view>
        </view>
      </view>
      <view v-if="!list.length" class="card empty-card">{{ t("diary.empty") }}</view>
    </view>

    <view class="fab" @click="openDiaryPopup">✚</view>

    <view v-if="showDiaryPopup" class="popup-mask" @click="closeDiaryPopup">
      <view class="popup-card" @click.stop>
        <view class="popup-head">
          <view>
            <view class="popup-title">{{ editingId ? t("diary.editTitle") : t("diary.createTitle") }}</view>
            <view class="popup-subtitle">{{ t("diary.subtitle") }}</view>
          </view>
          <view class="close-btn" @click="closeDiaryPopup">×</view>
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("diary.date") }}</text>
          <picker mode="date" :value="date" @change="onDateChange">
            <view class="ipt popup-ipt picker-date">
              {{ date || t("diary.chooseDate") }}
            </view>
          </picker>
        </view>
        <view class="field-block">
          <text class="field-label">{{ t("diary.title") }}</text>
          <input v-model="title" class="ipt popup-ipt" :placeholder="t('diary.titlePlaceholder')" />
        </view>
        <view class="field-block">
          <text class="field-label">{{ t("diary.content") }}</text>
          <textarea v-model="content" class="ipt area popup-area" :placeholder="t('diary.contentPlaceholder')" />
        </view>

        <view class="popup-actions">
          <button size="mini" class="ghost-btn" @click="closeDiaryPopup">{{ t("common.cancel") }}</button>
          <button v-if="editingId" size="mini" class="btn-primary" @click="update()">{{ t("diary.saveEdit") }}</button>
          <button v-else size="mini" class="btn-primary" @click="create">{{ t("diary.publish") }}</button>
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
    setNavigationTitle("diary");
    this.load();
  },
  methods: {
    t,
    async load() {
      const uid = getCurrentUserId();
      if (!uid) return;
      this.list = await api.myDiaries(uid);
    },
    async create() {
      try {
        await api.createDiary({
          currentUserId: getCurrentUserId(),
          diaryDate: this.date,
          title: this.title,
          content: this.content,
          styleTag: "heart"
        });
        uni.showToast({ title: t("diary.publishSuccess") });
        this.closeDiaryPopup();
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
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
        await api.updateDiary({
          id: id || this.editingId,
          currentUserId: getCurrentUserId(),
          diaryDate: this.date,
          title: this.title,
          content: this.content,
          styleTag: "heart"
        });
        uni.showToast({ title: t("diary.updateSuccess") });
        this.closeDiaryPopup();
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async remove(id) {
      try {
        await api.deleteDiary(id, getCurrentUserId());
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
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
</script>

<style scoped>
.wrap {
  min-height: 100vh;
  padding: 24rpx;
  background: linear-gradient(180deg, #fff4fa 0%, #fffaf6 52%, #fff6fb 100%);
}
.diary-hero {
  border-radius: 34rpx;
  padding: 34rpx 30rpx;
  background: linear-gradient(135deg, #fff0f7 0%, #f4edff 100%);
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
.calendar-card {
  margin-top: 22rpx;
  padding: 24rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.10);
}
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 12rpx;
  padding: 16rpx;
}
.area { min-height: 180rpx; width: auto; }
.month-grid { display: flex; flex-wrap: wrap; gap: 12rpx; }
.mark {
  background: #ffe2ef;
  color: #ff4e90;
  border-radius: 999rpx;
  padding: 8rpx 20rpx;
}
.tip { color: #9a7d90; font-size: 24rpx; }
.timeline-wrap {
  position: relative;
  margin-top: 10rpx;
}
.timeline-item {
  display: flex;
  align-items: stretch;
  margin-bottom: 18rpx;
}
.timeline-left {
  width: 44rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.timeline-dot {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff8bb6, #ff4e90);
  color: #fff;
  font-size: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 26rpx;
  z-index: 2;
  animation: heartBeat 1.8s ease-in-out infinite;
}
.timeline-line {
  width: 4rpx;
  flex: 1;
  background: linear-gradient(180deg, #ffd7e8 0%, #ffeef6 100%);
  border-radius: 999rpx;
  margin-top: 8rpx;
}
.diary-card {
  flex: 1;
  margin: 0;
  background: linear-gradient(180deg, #fff9fc 0%, #ffffff 100%);
  border: 1px solid #ffd8e9;
}
.diary-head {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.date-badge {
  background: #ffe8f3;
  color: #d9558d;
  border-radius: 999rpx;
  padding: 8rpx 18rpx;
  font-size: 22rpx;
}
.heart-dot { color: #ff4e90; font-size: 28rpx; }
.item-title {
  margin-top: 10rpx;
  font-size: 32rpx;
  color: #ff4e90;
  font-weight: 700;
}
.diary-content {
  margin-top: 8rpx;
  color: #7f6575;
  line-height: 1.7;
  display: block;
}
.action-grid {
  margin-top: 16rpx;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10rpx;
}
.action-btn {
  text-align: center;
  border-radius: 14rpx;
  padding: 12rpx 6rpx;
  font-size: 24rpx;
  font-weight: 600;
}
.edit-btn { background: #fff1f7; color: #ce4f85; }
.save-btn { background: #f1efff; color: #6e59d7; }
.del-btn { background: #fff2f5; color: #d6567f; }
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
  line-height: 1;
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
.popup-ipt {
  margin-top: 8rpx;
  background: #fff;
}
.picker-date {
  color: #7f6575;
  line-height: 1.5;
}
.popup-area {
  margin-top: 8rpx;
  min-height: 180rpx;
  width: auto;
}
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
.empty-card {
  color: #a48295;
  text-align: center;
  border-radius: 28rpx;
  background: #fff;
}
@keyframes heartBeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.16); }
}
</style>
