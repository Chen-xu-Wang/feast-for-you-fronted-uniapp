<template>
  <view class="wrap">
    <view class="bg-orb orb-1" />
    <view class="bg-orb orb-2" />

    <view class="card language-card">
      <view>
        <view class="language-title">{{ t("profile.languageTitle") }}</view>
        <text class="language-desc">{{ t("profile.currentLang") }}</text>
      </view>
      <button class="language-btn" @click="toggleLanguage">{{ lang === "zh" ? t("profile.switchToEn") : t("profile.switchToZh") }}</button>
    </view>

    <view v-if="!isLoggedIn" class="card auth-card">
      <view class="auth-title">{{ t("profile.authTitle") }}</view>
      <text class="auth-subtitle">{{ t("profile.authSubtitle") }}</text>
      <view class="tab-row">
        <view class="tab" :class="{ active: authMode === 'login' }" @click="authMode = 'login'">{{ t("profile.loginTab") }}</view>
        <view class="tab" :class="{ active: authMode === 'register' }" @click="authMode = 'register'">{{ t("profile.registerTab") }}</view>
      </view>
      <view v-if="authMode === 'login'">
        <input v-model="loginForm.account" class="ipt" :placeholder="t('profile.accountPlaceholder')" />
        <input v-model="loginForm.password" class="ipt" password :placeholder="t('profile.passwordPlaceholder')" />
        <button class="auth-btn" @click="login">{{ t("profile.loginBtn") }}</button>
      </view>
      <view v-else>
        <input v-model="registerForm.username" class="ipt" :placeholder="t('profile.usernamePlaceholder')" />
        <input v-model="registerForm.email" class="ipt" :placeholder="t('profile.emailPlaceholder')" />
        <input v-model="registerForm.password" class="ipt" password :placeholder="t('profile.passwordPlaceholder')" />
        <input v-model="registerForm.nickname" class="ipt" :placeholder="t('profile.nicknamePlaceholder')" />
        <textarea v-model="registerForm.bio" class="ipt textarea" :placeholder="t('profile.bioPlaceholder')" />
        <button class="auth-btn" @click="register">{{ t("profile.registerBtn") }}</button>
      </view>
    </view>

    <view v-else class="card profile-card">
      <view class="title">{{ t("profile.profileTitle") }}</view>
      <view class="profile-top" @click="openAvatarPreview">
        <image v-if="form.avatar || me.avatar" :src="form.avatar || me.avatar" class="avatar" mode="aspectFill" />
        <view v-else class="avatar placeholder">{{ t("profile.avatar") }}</view>
        <text class="avatar-tip">{{ t("profile.avatarTip") }}</text>
      </view>

      <view class="profile-list">
        <view class="profile-row">
          <text class="label">{{ t("profile.userId") }}</text>
          <text class="value">#{{ me.id || "-" }}</text>
        </view>
        <view class="profile-row">
          <text class="label">{{ t("profile.nickname") }}</text>
          <input v-if="isEditing" v-model="form.nickname" class="mini-ipt" :placeholder="t('profile.nicknamePlaceholder')" />
          <text v-else class="value">{{ me.nickname || me.username || t("common.notSet") }}</text>
        </view>
        <view class="profile-row">
          <text class="label">{{ t("profile.email") }}</text>
          <input v-if="isEditing" v-model="form.email" class="mini-ipt" :placeholder="t('profile.emailPlaceholder')" />
          <text v-else class="value">{{ me.email || "-" }}</text>
        </view>
        <view class="profile-row">
          <text class="label">{{ t("profile.status") }}</text>
          <text class="value">{{ me.status === 1 ? t("profile.normal") : t("profile.abnormal") }}</text>
        </view>
      </view>
      <view class="action-row">
        <button v-if="!isEditing" class="action-btn primary" @click="startEdit">{{ t("profile.editProfile") }}</button>
        <button v-else class="action-btn ghost" @click="cancelEdit">{{ t("common.cancel") }}</button>
        <button v-if="isEditing" class="action-btn primary" @click="saveProfile">{{ t("profile.saveProfile") }}</button>
        <button class="action-btn danger-action" @click="logout">{{ t("profile.logout") }}</button>
      </view>
    </view>

    <view v-if="isLoggedIn" class="card relation-card" :class="isBound ? 'bound' : 'unbound'">
      <view class="title">{{ t("profile.relationTitle") }}</view>
      <view class="love-stage">
        <template v-if="isBound">
          <image v-if="leftAvatar" :src="leftAvatar" class="pair-avatar left" mode="aspectFill" />
          <view v-else class="pair-avatar left placeholder">{{ t("profile.ta") }}</view>
          <view class="heart-wrap">
            <text class="heart heart-1">❤</text>
            <text class="heart heart-2">❤</text>
            <text class="heart-main">💖</text>
          </view>
          <image v-if="rightAvatar" :src="rightAvatar" class="pair-avatar right" mode="aspectFill" />
          <view v-else class="pair-avatar right placeholder">{{ t("profile.ta") }}</view>
        </template>
        <template v-else>
          <image v-if="me.avatar" :src="me.avatar" class="solo-avatar" mode="aspectFill" />
          <view v-else class="solo-avatar placeholder">{{ t("profile.you") }}</view>
        </template>
      </view>
      <view class="relation-main" v-if="isBound">
        <text class="headline">{{ t("profile.boundTitle") }}</text>
        <text class="desc">{{ t("profile.boundDesc") }}</text>
        <text class="meta">{{ t("profile.relationId") }}{{ relation.id || "-" }}</text>
        <text class="meta">{{ t("profile.createdTime") }}{{ relation.createdTime || relation.createTime || "-" }}</text>
      </view>
      <view class="relation-main" v-else>
        <text class="headline">{{ t("profile.unboundTitle") }}</text>
        <text class="desc">{{ t("profile.unboundDesc") }}</text>
      </view>
      <button v-if="isBound" class="danger" @click="unbind">{{ t("profile.unbind") }}</button>
    </view>

    <view v-if="isLoggedIn" class="card entry-card" :class="{ disabled: isBound }" @click="openSendPanel">
      <view class="entry-title">{{ t("profile.sendBindTitle") }}</view>
      <text class="entry-desc">{{ t("profile.sendBindDesc") }}</text>
      <button class="entry-btn" @click.stop="openSendPanel">{{ t("profile.startNow") }}</button>
    </view>

    <view v-if="isLoggedIn" class="card entry-card" :class="{ disabled: isBound }" @click="openReceivedPanel">
      <view class="entry-title">{{ t("profile.receivedTitle") }}</view>
      <text class="entry-desc">{{ t("profile.receivedDescPrefix") }}{{ received.length }}{{ t("profile.receivedDescSuffix") }}</text>
      <button class="entry-btn" @click.stop="openReceivedPanel">{{ t("profile.handleRequests") }}</button>
    </view>

    <view v-if="avatarPreviewVisible" class="avatar-mask" @click="closeAvatarPreview">
      <view class="avatar-modal" @click.stop>
        <image v-if="form.avatar || me.avatar" :src="form.avatar || me.avatar" class="avatar-large" mode="aspectFit" />
        <view v-else class="avatar-empty">{{ t("profile.noAvatar") }}</view>
        <view class="avatar-modal-actions">
          <button class="action-btn ghost" @click="closeAvatarPreview">{{ t("common.close") }}</button>
          <button class="action-btn primary" :disabled="!isEditing || avatarUploading" @click="chooseAndUploadAvatar">
            {{ avatarUploading ? t("profile.uploading") : t("profile.changeAvatar") }}
          </button>
        </view>
      </view>
    </view>

    <view v-if="sendPanelVisible" class="panel-mask" @click="sendPanelVisible = false">
      <view class="panel" @click.stop>
        <view class="panel-title">{{ t("profile.sendBindTitle") }}</view>
        <input v-model="toUserId" class="ipt" :placeholder="t('profile.targetUserId')" />
        <input v-model="message" class="ipt" :placeholder="t('profile.bindMessage')" />
        <button class="send-main-btn" @click.stop="sendBind">{{ t("profile.sendBind") }}</button>
        <view class="panel-actions">
          <button class="action-btn ghost" @click.stop="sendPanelVisible = false">{{ t("common.cancel") }}</button>
          <button class="action-btn primary" @click.stop="sendBind">{{ t("profile.sendAgain") }}</button>
        </view>
      </view>
    </view>

    <view v-if="receivedPanelVisible" class="panel-mask" @click="receivedPanelVisible = false">
      <view class="panel" @click.stop>
        <view class="panel-title">{{ t("profile.receivedTitle") }}</view>
        <view v-if="!received.length" class="empty">{{ t("profile.noRequests") }}</view>
        <view v-for="item in received" :key="item.id" class="list-item">
          <text class="req-title">{{ t("profile.requestNo") }}{{ item.id }}</text>
          <text class="req-desc">{{ t("profile.fromUser") }}{{ item.fromUserId }}</text>
          <text class="req-desc">{{ t("profile.message") }}{{ item.message || t("profile.defaultMessage") }}</text>
          <view class="decision-row">
            <button class="action-btn primary" @click.stop="accept(item.id)">{{ t("profile.accept") }}</button>
            <button class="action-btn ghost" @click.stop="reject(item.id)">{{ t("profile.reject") }}</button>
          </view>
        </view>
        <view class="panel-actions">
          <button class="action-btn ghost" @click="receivedPanelVisible = false">{{ t("common.close") }}</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { api } from "../../api";
import { clearAuth, getCurrentUserId, setAuth } from "../../utils/auth";
import { getLang, setLang, setNavigationTitle, t } from "../../utils/i18n";

export default {
  data() {
    return {
      me: {},
      isLoggedIn: false,
      lang: "zh",
      form: {
        nickname: "",
        email: "",
        avatar: ""
      },
      isEditing: false,
      avatarUploading: false,
      avatarPreviewVisible: false,
      authMode: "login",
      loginForm: {
        account: "",
        password: ""
      },
      registerForm: {
        username: "",
        email: "",
        password: "",
        nickname: "",
        bio: ""
      },
      sendPanelVisible: false,
      receivedPanelVisible: false,
      toUserId: "",
      message: "",
      received: [],
      relation: null
    };
  },
  computed: {
    isBound() {
      return !!this.relation;
    },
    partnerId() {
      if (!this.relation) return null;
      const uid = this.uid();
      return this.relation.user1Id === uid ? this.relation.user2Id : this.relation.user1Id;
    },
    leftAvatar() {
      if (!this.relation) return "";
      const uid = this.uid();
      return this.relation.user1Id === uid ? this.me.avatar : this.relation.user1Avatar;
    },
    rightAvatar() {
      if (!this.relation) return "";
      const uid = this.uid();
      return this.relation.user1Id === uid ? this.relation.user2Avatar : this.me.avatar;
    }
  },
  onShow() {
    this.lang = getLang();
    setNavigationTitle("profile");
    this.syncAuthState();
    this.init();
  },
  methods: {
    t,
    toggleLanguage() {
      this.lang = setLang(this.lang === "zh" ? "en" : "zh");
      setNavigationTitle("profile");
      uni.showToast({ title: this.lang === "zh" ? t("profile.switchedZh") : t("profile.switchedEn"), icon: "none" });
    },
    syncAuthState() {
      this.isLoggedIn = !!getCurrentUserId();
    },
    uid() {
      return getCurrentUserId();
    },
    currentUid() {
      return this.uid() || (this.isLoggedIn ? this.me.id : null) || null;
    },
    async init() {
      if (!this.currentUid()) return;
      await this.fetchMe();
      await this.fetchBindRequests();
      await this.fetchRelationship();
    },
    async login() {
      try {
        const data = await api.login({
          account: this.loginForm.account,
          password: this.loginForm.password
        });
        setAuth(data.token, data.user);
        this.syncAuthState();
        uni.showToast({ title: t("profile.loginSuccess") });
        this.init();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async register() {
      try {
        if (!this.registerForm.username || !this.registerForm.email || !this.registerForm.password) {
          uni.showToast({ title: t("profile.requireRegister"), icon: "none" });
          return;
        }
        const data = await api.register(this.registerForm);
        setAuth(data.token, data.user);
        this.syncAuthState();
        uni.showToast({ title: t("profile.registerSuccess") });
        this.init();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async fetchMe() {
      try {
        const data = await api.me();
        this.me = data || {};
        this.form.nickname = this.me.nickname || this.me.username || "";
        this.form.email = this.me.email || "";
        this.form.avatar = this.me.avatar || "";
        setAuth("", data);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    startEdit() {
      this.isEditing = true;
      this.form.nickname = this.me.nickname || this.me.username || "";
      this.form.email = this.me.email || "";
      this.form.avatar = this.me.avatar || "";
    },
    cancelEdit() {
      this.isEditing = false;
      this.form.nickname = this.me.nickname || this.me.username || "";
      this.form.email = this.me.email || "";
      this.form.avatar = this.me.avatar || "";
    },
    async saveProfile() {
      try {
        if (!this.form.email) {
          uni.showToast({ title: t("profile.emailRequired"), icon: "none" });
          return;
        }
        const data = await api.updateMe({
          nickname: this.form.nickname,
          email: this.form.email,
          avatar: this.form.avatar
        });
        this.me = data || {};
        setAuth("", data);
        this.isEditing = false;
        uni.showToast({ title: t("profile.saveSuccess") });
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async logout() {
      try {
        await api.logout();
      } catch (e) {
        // Always clear local auth so the user is not stuck in a logged-in state.
      }
      clearAuth();
      this.isLoggedIn = false;
      this.me = {};
      this.relation = null;
      this.received = [];
      this.isEditing = false;
      this.avatarPreviewVisible = false;
      this.sendPanelVisible = false;
      this.receivedPanelVisible = false;
      uni.showToast({ title: t("profile.logoutSuccess") });
    },
    async chooseAndUploadAvatar() {
      if (!this.isEditing || this.avatarUploading) return;
      try {
        const chooseRes = await new Promise((resolve, reject) => {
          uni.chooseImage({
            count: 1,
            sizeType: ["compressed"],
            sourceType: ["album", "camera"],
            success: resolve,
            fail: reject
          });
        });
        const filePath = chooseRes?.tempFilePaths?.[0];
        if (!filePath) return;
        this.avatarUploading = true;
        const avatarUrl = await api.uploadAvatar(filePath);
        this.form.avatar = avatarUrl;
        uni.showToast({ title: t("profile.avatarUpdated") });
      } catch (e) {
        uni.showToast({ title: e.message || t("common.uploadFailed"), icon: "none" });
      } finally {
        this.avatarUploading = false;
      }
    },
    openAvatarPreview() {
      this.avatarPreviewVisible = true;
    },
    closeAvatarPreview() {
      this.avatarPreviewVisible = false;
    },
    showBoundTip() {
      uni.showModal({
        title: t("profile.boundTitle"),
        content: t("profile.rebindAfterUnbind"),
        showCancel: false,
        confirmText: t("common.confirm")
      });
    },
    openSendPanel() {
      if (this.isBound) {
        this.showBoundTip();
        return;
      }
      this.sendPanelVisible = true;
    },
    async openReceivedPanel() {
      if (this.isBound) {
        this.showBoundTip();
        return;
      }
      await this.fetchBindRequests();
      this.receivedPanelVisible = true;
    },
    async sendBind() {
      try {
        if (this.isBound) {
          this.showBoundTip();
          return;
        }
        const currentUserId = this.currentUid();
        const targetUserId = Number(this.toUserId);
        if (!currentUserId) {
          uni.showToast({ title: t("profile.currentUserMissing"), icon: "none" });
          return;
        }
        if (!this.toUserId || Number.isNaN(targetUserId)) {
          uni.showToast({ title: t("profile.invalidTargetUser"), icon: "none" });
          return;
        }
        uni.showLoading({ title: t("profile.sending"), mask: true });
        await api.sendBindRequest({
          fromUserId: currentUserId,
          toUserId: targetUserId,
          message: this.message
        });
        uni.hideLoading();
        uni.showToast({ title: t("profile.sent") });
        this.sendPanelVisible = false;
      } catch (e) {
        uni.hideLoading();
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async fetchBindRequests() {
      try {
        const currentUserId = this.currentUid();
        if (!currentUserId) return;
        this.received = await api.receivedBindRequests(currentUserId);
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async accept(id) {
      if (this.isBound) {
        this.showBoundTip();
        return;
      }
      const currentUserId = this.currentUid();
      if (!currentUserId) return;
      await api.acceptBindRequest(id, currentUserId);
      this.receivedPanelVisible = false;
      this.init();
    },
    async reject(id) {
      const currentUserId = this.currentUid();
      if (!currentUserId) return;
      await api.rejectBindRequest(id, currentUserId);
      this.receivedPanelVisible = false;
      this.init();
    },
    async fetchRelationship() {
      try {
        const currentUserId = this.currentUid();
        if (!currentUserId) {
          this.relation = null;
          return;
        }
        const data = await api.currentRelationship(currentUserId);
        this.relation = data || null;
      } catch (e) {
        this.relation = null;
      }
    },
    async unbind() {
      try {
        const currentUserId = this.currentUid();
        if (!currentUserId) return;
        await api.unbind(currentUserId);
        uni.showToast({ title: t("profile.unbound") });
        this.fetchRelationship();
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
</script>

<style scoped>
.wrap {
  position: relative;
  overflow: hidden;
  padding: 20rpx;
}
.bg-orb {
  position: absolute;
  z-index: 0;
  border-radius: 999rpx;
  filter: blur(10rpx);
  opacity: 0.5;
  animation: float 5s ease-in-out infinite;
}
.orb-1 {
  width: 220rpx;
  height: 220rpx;
  background: #ffd7eb;
  top: 30rpx;
  right: -50rpx;
}
.orb-2 {
  width: 180rpx;
  height: 180rpx;
  background: #ffe9f5;
  top: 380rpx;
  left: -40rpx;
  animation-delay: 1.2s;
}
.profile-card {
  position: relative;
  z-index: 1;
  background: linear-gradient(180deg, #fff7fb 0%, #ffffff 100%);
  box-shadow: 0 14rpx 34rpx rgba(232, 67, 134, 0.08);
}
.language-card {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #fff4fa 0%, #ffffff 100%);
  border: 1px solid #ffd8ea;
}
.language-title {
  color: #d94f8f;
  font-size: 30rpx;
  font-weight: 800;
}
.language-desc {
  display: block;
  margin-top: 6rpx;
  color: #9b7a8f;
  font-size: 23rpx;
}
.language-btn {
  min-width: 150rpx;
  border-radius: 999rpx;
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  border: none;
  font-size: 24rpx;
}
.auth-card {
  position: relative;
  z-index: 1;
  background: linear-gradient(145deg, #fff7fb 0%, #ffffff 100%);
  border: 1px solid #ffd8ea;
  box-shadow: 0 14rpx 34rpx rgba(232, 67, 134, 0.08);
}
.auth-title {
  color: #d94f8f;
  font-size: 36rpx;
  font-weight: 800;
}
.auth-subtitle {
  display: block;
  margin-top: 8rpx;
  color: #9b7a8f;
  font-size: 24rpx;
}
.tab-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 20rpx;
}
.tab {
  text-align: center;
  padding: 16rpx 0;
  border-radius: 999rpx;
  background: #fff0f7;
  color: #bd6f96;
}
.tab.active {
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  color: #fff;
  font-weight: 700;
}
.auth-btn {
  margin-top: 20rpx;
  border-radius: 999rpx;
  color: #fff;
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  border: none;
  box-shadow: 0 10rpx 20rpx rgba(255, 111, 169, 0.24);
}
.textarea {
  min-height: 120rpx;
}
.profile-top {
  margin-top: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}
.avatar {
  width: 142rpx;
  height: 142rpx;
  border-radius: 50%;
  border: 4rpx solid #ffd4e6;
  background: #fff0f7;
  box-shadow: 0 10rpx 24rpx rgba(232, 67, 134, 0.15);
}
.avatar.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a18295;
  font-size: 24rpx;
}
.avatar-tip {
  color: #af8a9f;
  font-size: 22rpx;
}
.profile-list {
  margin-top: 10rpx;
  border-radius: 16rpx;
  background: #fff0f7;
  padding: 8rpx 20rpx;
}
.profile-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1px solid #ffdceb;
}
.profile-row:last-child { border-bottom: none; }
.label { color: #9a7d90; }
.value { color: #5e4555; font-weight: 600; max-width: 65%; text-align: right; }
.mini-ipt {
  flex: 1;
  max-width: 70%;
  text-align: right;
  background: #fff;
  border: 1px solid #ffd4e6;
  border-radius: 10rpx;
  padding: 8rpx 12rpx;
  color: #5e4555;
}
.action-row {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}
.action-row .action-btn {
  flex: 1;
  min-width: 180rpx;
}
.action-row { margin-top: 20rpx; }
.action-btn {
  border: none;
  border-radius: 999rpx;
  padding: 0 10rpx;
  font-size: 26rpx;
}
.action-btn.primary {
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  color: #fff;
  box-shadow: 0 10rpx 20rpx rgba(255, 111, 169, 0.28);
}
.action-btn.ghost {
  background: #fff2f8;
  color: #d95a93;
  border: 1px solid #ffd3e6;
}
.action-btn.danger-action {
  background: #fff0f0;
  color: #d75b68;
  border: 1px solid #ffd0d6;
}
.relation-card {
  position: relative;
  z-index: 1;
  border-radius: 24rpx;
  border: 2rpx solid transparent;
}
.relation-card.bound {
  background: linear-gradient(135deg, #ffe4f0 0%, #fff8fc 100%);
  border-color: #ffc8df;
}
.relation-card.unbound {
  background: linear-gradient(135deg, #fff1f7 0%, #fff 100%);
  border-color: #ffe1ee;
}
.relation-main { display: flex; flex-direction: column; gap: 8rpx; margin-top: 8rpx; }
.love-stage {
  margin-top: 8rpx;
  min-height: 180rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.solo-avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  border: 4rpx solid #ffd4e6;
  box-shadow: 0 8rpx 20rpx rgba(255, 111, 169, 0.2);
  background: #fff0f7;
}
.pair-avatar {
  width: 118rpx;
  height: 118rpx;
  border-radius: 50%;
  border: 4rpx solid #ffd4e6;
  box-shadow: 0 8rpx 20rpx rgba(255, 111, 169, 0.2);
  background: #fff0f7;
}
.pair-avatar.left {
  transform: translateX(10rpx);
}
.pair-avatar.right {
  transform: translateX(-10rpx);
}
.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a18295;
  font-size: 24rpx;
}
.heart-wrap {
  width: 92rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.heart-main {
  font-size: 44rpx;
  animation: beat 1s ease-in-out infinite;
}
.heart {
  position: absolute;
  color: #ff6fa9;
  font-size: 24rpx;
  opacity: 0;
}
.heart-1 {
  animation: fly 1.8s ease-out infinite;
}
.heart-2 {
  animation: fly 1.8s ease-out 0.9s infinite;
}
.headline { font-size: 34rpx; color: #e84386; font-weight: 700; }
.desc { color: #8f7083; }
.meta { color: #a18295; font-size: 24rpx; }
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 12rpx;
  padding: 16rpx;
}
.list-item {
  margin-top: 14rpx;
  padding: 16rpx;
  background: #fff7fb;
  border-radius: 16rpx;
  border: 1px solid #ffd9e9;
}
.req-title { color: #e84386; font-weight: 700; margin-bottom: 8rpx; }
.req-desc { display: block; color: #876d7e; margin-top: 4rpx; }
.row { display: flex; gap: 12rpx; margin-top: 8rpx; }
.mini-love { color: #e84386; border-color: #ffb8d5; }
.danger { background: #ffdae8; color: #d9367e; }
.empty {
  margin-top: 12rpx;
  background: #fff6fb;
  color: #aa8a9d;
  border-radius: 12rpx;
  padding: 18rpx;
  text-align: center;
}
.entry-card {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #fff4fa 0%, #ffffff 100%);
  border: 1px solid #ffd8ea;
}
.entry-card.disabled {
  opacity: 0.72;
  background: linear-gradient(135deg, #fff7fb 0%, #fff2f7 100%);
}
.entry-card.disabled .entry-btn {
  background: #ffdce9;
  color: #b77996;
  box-shadow: none;
}
.entry-title {
  color: #d94f8f;
  font-weight: 700;
  font-size: 30rpx;
}
.entry-desc {
  display: block;
  margin-top: 8rpx;
  color: #9b7a8f;
  font-size: 24rpx;
}
.entry-btn {
  margin-top: 14rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  color: #fff;
  border: none;
}
.avatar-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 99;
  background: rgba(44, 17, 31, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
}
.panel-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  background: rgba(44, 17, 31, 0.58);
  display: flex;
  align-items: flex-end;
}
.panel {
  width: 100%;
  max-height: 76vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 28rpx 28rpx 0 0;
  padding: 24rpx;
  animation: rise 180ms ease-out;
}
.panel-title {
  color: #d94f8f;
  font-size: 32rpx;
  font-weight: 700;
}
.panel-actions {
  margin-top: 16rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
.send-main-btn {
  margin-top: 16rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #ff6fa9 0%, #ff90bd 100%);
  color: #fff;
  border: none;
  font-weight: 700;
}
.decision-row {
  margin-top: 14rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12rpx;
}
.avatar-modal {
  width: 86%;
  background: #fff;
  border-radius: 28rpx;
  padding: 24rpx;
  animation: pop 180ms ease-out;
}
.avatar-large {
  width: 100%;
  height: 480rpx;
  border-radius: 20rpx;
  background: #fff6fb;
}
.avatar-empty {
  width: 100%;
  height: 240rpx;
  border-radius: 20rpx;
  background: #fff6fb;
  color: #a58699;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-modal-actions {
  margin-top: 20rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-14rpx); }
}
@keyframes pop {
  from { transform: scale(0.94); opacity: 0.8; }
  to { transform: scale(1); opacity: 1; }
}
@keyframes rise {
  from { transform: translateY(40rpx); opacity: 0.85; }
  to { transform: translateY(0); opacity: 1; }
}
@keyframes beat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}
@keyframes fly {
  0% { opacity: 0; transform: translateY(10rpx) scale(0.8); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-48rpx) scale(1.2); }
}
</style>
