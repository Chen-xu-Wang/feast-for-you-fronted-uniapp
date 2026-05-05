<template>
  <view class="wrap">
    <view class="dish-hero">
      <view>
        <text class="eyebrow">{{ t("dish.eyebrow") }}</text>
        <view class="hero-title">{{ t("dish.heroTitle") }}</view>
        <text class="hero-subtitle">{{ t("dish.heroSubtitle") }}</text>
      </view>
      <view class="plate">
        <view class="plate-inner" />
        <view class="food-dot dot-a" />
        <view class="food-dot dot-b" />
        <view class="food-dot dot-c" />
      </view>
    </view>

    <view class="search-card">
      <view class="search-head">
        <text class="title">{{ t("dish.searchTitle") }}</text>
        <text class="count-tip">{{ filteredList.length }}{{ t("dish.countSuffix") }}</text>
      </view>
      <input v-model="keyword" class="ipt search-ipt" :placeholder="t('dish.searchPlaceholder')" />
    </view>

    <view v-if="!filteredList.length" class="empty-card">
      <view class="empty-bowl" />
      <text class="empty-title">{{ t("dish.emptyTitle") }}</text>
      <text class="empty-desc">{{ t("dish.emptyDesc") }}</text>
    </view>

    <view class="swipe-row" v-for="item in filteredList" :key="item.id">
      <view class="swipe-actions">
        <view class="swipe-action edit-action" @click.stop="openEditPopup(item)">{{ t("dish.update") }}</view>
        <view class="swipe-action delete-action" @click.stop="remove(item.id)">{{ t("dish.remove") }}</view>
      </view>
      <view
        class="card dish-card"
        :style="{ transform: `translateX(${item.swipeX || 0}px)` }"
        @touchstart="onCardTouchStart($event, item)"
        @touchmove="onCardTouchMove($event, item)"
        @touchend="onCardTouchEnd(item)"
        @touchcancel="onCardTouchEnd(item)"
      >
        <view class="dish-image-wrap">
          <image v-if="item.image" class="dish-image" :src="item.image" mode="aspectFill" />
          <view v-else class="dish-image empty-image">{{ t("common.noImage") }}</view>
          <view class="social-actions">
            <view class="social-icon" :class="{ active: item.liked }" @click.stop="like(item)">
              <text>{{ item.liked ? "♥" : "♡" }}</text>
            </view>
            <view class="social-icon favorite-icon" :class="{ active: item.favorited }" @click.stop="favorite(item)">
              <text>{{ item.favorited ? "★" : "☆" }}</text>
            </view>
          </view>
        </view>
        <view class="dish-name">{{ item.name }}</view>
        <view class="dish-meta">
          <text class="meta-tag">#{{ item.flavor || t("dish.defaultFlavor") }}</text>
          <text class="meta-tag soft-tag">{{ t("dish.recommended") }}</text>
        </view>
        <text class="dish-desc">{{ item.description || t("dish.noDesc") }}</text>
      </view>
    </view>

    <view class="fab" @click="openCreatePopup">+</view>

    <view v-if="showCreatePopup" class="popup-mask" @click="closeCreatePopup">
      <view class="popup-card" @click.stop>
        <view class="popup-head">
          <view>
            <view class="popup-title">{{ isEditing ? t("dish.update") : t("dish.createTitle") }}</view>
            <view class="popup-subtitle">{{ isEditing ? t("dish.createSubtitle") : t("dish.createSubtitle") }}</view>
          </view>
          <view class="close-btn" @click="closeCreatePopup">×</view>
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("dish.dishName") }}</text>
          <input v-model="form.name" class="ipt popup-ipt" :placeholder="t('dish.dishNamePlaceholder')" />
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("dish.flavor") }}</text>
          <input v-model="form.flavor" class="ipt popup-ipt" :placeholder="t('dish.flavorPlaceholder')" />
        </view>

        <view class="field-block">
          <text class="field-label">{{ t("dish.desc") }}</text>
          <textarea v-model="form.description" class="ipt popup-area" :placeholder="t('dish.descPlaceholder')" />
        </view>

        <view class="upload-box">
          <view class="upload-preview" v-if="imgPath">
            <image :src="imgPath" mode="aspectFill" class="preview-image" />
          </view>
          <view class="upload-preview" v-else-if="editImage">
            <image :src="editImage" mode="aspectFill" class="preview-image" />
          </view>
          <view class="upload-preview empty-preview" v-else>
            <text class="empty-icon">📷</text>
            <text class="empty-tip">{{ t("dish.noSelectedImage") }}</text>
          </view>
          <button size="mini" class="upload-btn" @click="chooseImage">{{ t("dish.chooseImage") }}</button>
        </view>

        <view class="popup-actions">
          <button size="mini" class="ghost-btn" @click="closeCreatePopup">{{ t("common.cancel") }}</button>
          <button size="mini" class="btn-primary" @click="submitDish">
            {{ isEditing ? t("dish.update") : t("dish.createConfirm") }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { api } from "../../api";
import { setNavigationTitle } from "../../utils/i18n";
import { t } from "../../utils/i18n";

export default {
  data() {
    return {
      list: [],
      keyword: "",
      imgPath: "",
      showCreatePopup: false,
      isEditing: false,
      editingDishId: null,
      editImage: "",
      touchStartX: 0,
      touchStartY: 0,
      touchStartSwipeX: 0,
      form: { name: "", flavor: "", description: "" }
    };
  },
  computed: {
    filteredList() {
      const key = this.keyword.trim();
      if (!key) return this.list;
      return this.list.filter((d) => (d.name || "").includes(key));
    }
  },
  onShow() {
    setNavigationTitle("dish");
    this.load();
  },
  methods: {
    t,
    async load() {
      try {
        const dishes = await api.dishList();
        this.list = (dishes || []).map((dish) => ({
          ...dish,
          liked: Boolean(dish.liked || dish.isLiked),
          favorited: Boolean(dish.favorited || dish.isFavorited),
          likePending: false,
          favoritePending: false,
          swipeX: 0
        }));
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    chooseImage() {
      uni.chooseImage({
        count: 1,
        success: (res) => {
          this.imgPath = res.tempFilePaths[0];
        }
      });
    },
    async submitDish() {
      if (this.isEditing) {
        await this.updateDish();
        return;
      }
      await this.createDish();
    },
    async createDish() {
      try {
        await api.createDish({ filePath: this.imgPath, formData: this.form });
        uni.showToast({ title: t("dish.createSuccess") });
        this.closeCreatePopup();
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    openCreatePopup() {
      this.closeAllSwipes();
      this.isEditing = false;
      this.editingDishId = null;
      this.editImage = "";
      this.form = { name: "", flavor: "", description: "" };
      this.imgPath = "";
      this.showCreatePopup = true;
    },
    openEditPopup(item) {
      this.closeAllSwipes();
      this.isEditing = true;
      this.editingDishId = item.id;
      this.editImage = item.image || "";
      this.imgPath = "";
      this.form = {
        name: item.name,
        flavor: item.flavor || "",
        description: item.description || "",
        image: item.image || ""
      };
      this.showCreatePopup = true;
    },
    closeCreatePopup() {
      this.showCreatePopup = false;
      this.isEditing = false;
      this.editingDishId = null;
      this.editImage = "";
      this.form = { name: "", flavor: "", description: "" };
      this.imgPath = "";
    },
    async updateDish() {
      try {
        const formData = {
          name: this.form.name,
          flavor: this.form.flavor || "",
          description: this.form.description || ""
        };
        const image = this.form.image || this.editImage;
        if (image) {
          formData.image = image;
        }
        await api.updateDish({
          id: this.editingDishId,
          filePath: this.imgPath || "",
          formData
        });
        uni.showToast({ title: t("dish.updateSuccess") });
        this.closeCreatePopup();
        this.load();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async remove(id) {
      uni.showModal({
        title: t("dish.remove"),
        content: "确定删除这道菜吗？",
        success: async (res) => {
          if (!res.confirm) return;
          try {
            await api.deleteDish(id);
            this.load();
          } catch (e) {
            uni.showToast({ title: e.message, icon: "none" });
          }
        }
      });
    },
    swipeWidth() {
      const info = uni.getSystemInfoSync();
      return (220 / 750) * info.windowWidth;
    },
    closeAllSwipes(exceptId) {
      this.list.forEach((dish) => {
        if (dish.id !== exceptId) {
          dish.swipeX = 0;
        }
      });
    },
    onCardTouchStart(event, item) {
      const touch = event.touches && event.touches[0];
      if (!touch) return;
      this.closeAllSwipes(item.id);
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
      this.touchStartSwipeX = item.swipeX || 0;
    },
    onCardTouchMove(event, item) {
      const touch = event.touches && event.touches[0];
      if (!touch) return;
      const deltaX = touch.clientX - this.touchStartX;
      const deltaY = touch.clientY - this.touchStartY;
      if (Math.abs(deltaY) > Math.abs(deltaX)) return;

      const width = this.swipeWidth();
      const nextX = Math.min(0, Math.max(-width, this.touchStartSwipeX + deltaX));
      item.swipeX = nextX;
    },
    onCardTouchEnd(item) {
      const width = this.swipeWidth();
      item.swipeX = Math.abs(item.swipeX || 0) > width * 0.38 ? -width : 0;
    },
    async like(item) {
      if (item.likePending) return;
      const nextLiked = !item.liked;
      item.likePending = true;
      item.liked = nextLiked;
      try {
        if (nextLiked) {
          await api.likeDish(item.id);
          uni.showToast({ title: t("dish.liked") });
        } else {
          await api.unlikeDish(item.id);
        }
      } catch (e) {
        item.liked = !nextLiked;
        uni.showToast({ title: e.message, icon: "none" });
      } finally {
        item.likePending = false;
      }
    },
    async favorite(item) {
      if (item.favoritePending) return;
      const nextFavorited = !item.favorited;
      item.favoritePending = true;
      item.favorited = nextFavorited;
      try {
        if (nextFavorited) {
          await api.favoriteDish(item.id);
          uni.showToast({ title: t("dish.favorited") });
        } else {
          await api.unfavoriteDish(item.id);
        }
      } catch (e) {
        item.favorited = !nextFavorited;
        uni.showToast({ title: e.message, icon: "none" });
      } finally {
        item.favoritePending = false;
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
.dish-hero {
  position: relative;
  overflow: hidden;
  min-height: 250rpx;
  border-radius: 34rpx;
  padding: 32rpx;
  background: linear-gradient(135deg, #ffeff7 0%, #fff9f1 100%);
  box-shadow: 0 18rpx 42rpx rgba(255, 111, 169, 0.14);
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  line-height: 1.5;
  max-width: 420rpx;
}
.plate {
  position: relative;
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  background: #fff;
  box-shadow: inset 0 0 0 18rpx #ffe0ec, 0 14rpx 28rpx rgba(255, 111, 169, 0.18);
  animation: plateFloat 3s ease-in-out infinite;
}
.plate-inner {
  position: absolute;
  left: 42rpx;
  top: 42rpx;
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  background: #fff8fb;
}
.food-dot {
  position: absolute;
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
}
.dot-a { left: 56rpx; top: 48rpx; background: #ff8fb8; }
.dot-b { right: 48rpx; top: 76rpx; background: #ffc36f; }
.dot-c { left: 70rpx; bottom: 42rpx; background: #9fd9a8; }
.search-card {
  margin-top: 22rpx;
  padding: 24rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.10);
}
.search-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.count-tip {
  color: #c35f91;
  background: #fff0f7;
  border-radius: 999rpx;
  padding: 6rpx 16rpx;
  font-size: 22rpx;
}
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 12rpx;
  padding: 16rpx;
}
.search-ipt {
  border-radius: 999rpx;
}
.empty-card {
  margin-top: 22rpx;
  padding: 40rpx 28rpx;
  border-radius: 30rpx;
  background: #fff;
  text-align: center;
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.08);
}
.empty-bowl {
  width: 120rpx;
  height: 64rpx;
  margin: 0 auto 18rpx;
  border-radius: 0 0 70rpx 70rpx;
  background: linear-gradient(180deg, #ffd4e7, #ff8fb8);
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
.swipe-row {
  position: relative;
  overflow: hidden;
  margin: 22rpx 0 0;
  border-radius: 30rpx;
}
.swipe-actions {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 220rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border-radius: 0 30rpx 30rpx 0;
}
.swipe-action {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 26rpx;
  font-weight: 800;
}
.edit-action {
  background: linear-gradient(180deg, #b79aff, #8f6cff);
}
.delete-action {
  background: linear-gradient(180deg, #ff8fb8, #ff5e94);
}
.dish-card {
  position: relative;
  z-index: 1;
  margin: 0;
  background: linear-gradient(180deg, #fffafd 0%, #ffffff 100%);
  border: 1px solid #ffdbe9;
  border-radius: 30rpx;
  box-shadow: 0 12rpx 30rpx rgba(255, 111, 169, 0.10);
  transition: transform 0.2s ease;
}
.dish-image-wrap {
  position: relative;
  margin: 0 0 18rpx;
}
.dish-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #ff4e90;
  margin-bottom: 10rpx;
}
.dish-image {
  width: 100%;
  height: 320rpx;
  border-radius: 24rpx;
  background: #ffeef5;
}
.social-actions {
  position: absolute;
  right: 18rpx;
  top: 18rpx;
  display: flex;
  gap: 14rpx;
}
.social-icon {
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #d85a91;
  font-size: 38rpx;
  font-weight: 900;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 215, 232, 0.9);
  box-shadow: 0 10rpx 22rpx rgba(121, 64, 93, 0.16);
  backdrop-filter: blur(10rpx);
  transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease;
}
.social-icon:active {
  transform: scale(0.9);
}
.social-icon.active {
  color: #fff;
  background: linear-gradient(135deg, #ff5e94, #ff95bd);
  border-color: rgba(255, 255, 255, 0.7);
  animation: popLike 0.34s ease;
}
.favorite-icon {
  color: #c48322;
}
.favorite-icon.active {
  background: linear-gradient(135deg, #ffc36f, #ff9f6e);
}
.empty-image {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b3869d;
}
.dish-meta { margin-bottom: 8rpx; }
.meta-tag {
  display: inline-block;
  background: #ffe7f2;
  color: #d94f8b;
  border-radius: 999rpx;
  padding: 6rpx 18rpx;
  font-size: 22rpx;
}
.soft-tag {
  margin-left: 10rpx;
  background: #fff4dc;
  color: #c48322;
}
.dish-desc {
  display: block;
  color: #86697a;
  line-height: 1.6;
  margin-bottom: 12rpx;
}
.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
  margin-top: 18rpx;
}
.action-btn {
  min-height: 76rpx;
  border-radius: 999rpx;
  padding: 0 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 24rpx;
  font-weight: 700;
  border: 1px solid rgba(255, 255, 255, 0.74);
  box-shadow: 0 10rpx 22rpx rgba(121, 64, 93, 0.08);
  backdrop-filter: blur(8rpx);
  transition: transform 0.16s ease, opacity 0.16s ease;
}
.action-btn:active {
  opacity: 0.78;
  transform: scale(0.97);
}
.action-icon {
  width: 38rpx;
  height: 38rpx;
  line-height: 38rpx;
  border-radius: 50%;
  text-align: center;
  font-size: 20rpx;
  font-weight: 900;
  background: rgba(255, 255, 255, 0.72);
}
.like-btn {
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9, #ff94bf);
}
.fav-btn {
  color: #fff;
  background: linear-gradient(135deg, #bb8cff, #e2a7ff);
}
.edit-btn {
  color: #7d5bd8;
  background: linear-gradient(135deg, #f7f3ff, #eee8ff);
  border-color: #e5dcff;
}
.del-btn {
  color: #d5537f;
  background: linear-gradient(135deg, #fff3f7, #ffe7ee);
  border-color: #ffd9e4;
}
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
  font-size: 56rpx;
  line-height: 1;
  box-shadow: 0 12rpx 28rpx rgba(255, 78, 144, 0.35);
  z-index: 20;
  animation: pulseFab 2.4s ease-in-out infinite;
}
@keyframes plateFloat {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10rpx) rotate(4deg); }
}
@keyframes pulseFab {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}
@keyframes popLike {
  0% { transform: scale(0.86); }
  58% { transform: scale(1.14); }
  100% { transform: scale(1); }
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
.field-block {
  margin-top: 16rpx;
}
.field-label {
  color: #a2798f;
  font-size: 24rpx;
}
.popup-ipt {
  margin-top: 8rpx;
  background: #fff;
}
.popup-area {
  margin-top: 8rpx;
  min-height: 140rpx;
  width: auto;
}
.upload-box {
  margin-top: 18rpx;
  padding: 16rpx;
  border: 1px dashed #ffc0dc;
  border-radius: 18rpx;
  background: #fff;
}
.upload-preview {
  width: 100%;
  height: 220rpx;
  border-radius: 14rpx;
  overflow: hidden;
  background: #fff3f8;
}
.preview-image {
  width: 100%;
  height: 100%;
}
.empty-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.empty-icon {
  font-size: 52rpx;
}
.empty-tip {
  margin-top: 10rpx;
  color: #b18ca0;
  font-size: 24rpx;
}
.upload-btn {
  margin-top: 14rpx;
  border-radius: 999rpx;
  color: #e64586;
  border: 1px solid #ffc1db;
  background: #fff;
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
</style>
