<template>
  <view class="wrap">
    <view class="card">
      <view class="title">{{ t("auth.title") }}</view>
      <view class="tab-row">
        <view class="tab" :class="{ active: mode === 'login' }" @click="mode = 'login'">{{ t("auth.login") }}</view>
        <view class="tab" :class="{ active: mode === 'register' }" @click="mode = 'register'">{{ t("auth.register") }}</view>
      </view>

      <view v-if="mode === 'login'">
        <input v-model="account" class="ipt" :placeholder="t('auth.account')" />
        <input v-model="password" class="ipt" password :placeholder="t('auth.password')" />
        <button class="btn-primary submit-btn" @click="login">{{ t("auth.login") }}</button>
      </view>

      <view v-else>
        <input v-model="username" class="ipt" :placeholder="t('auth.username')" />
        <input v-model="email" class="ipt" :placeholder="t('auth.email')" />
        <input v-model="password" class="ipt" password :placeholder="t('auth.password')" />
        <input v-model="nickname" class="ipt" :placeholder="t('auth.nickname')" />
        <input v-model="gender" class="ipt" :placeholder="t('auth.gender')" />
        <input v-model="phone" class="ipt" :placeholder="t('auth.phone')" />
        <input v-model="birthday" class="ipt" :placeholder="t('auth.birthday')" />
        <input v-model="city" class="ipt" :placeholder="t('auth.city')" />
        <input v-model="address" class="ipt" :placeholder="t('auth.address')" />
        <input v-model="occupation" class="ipt" :placeholder="t('auth.occupation')" />

        <view class="avatar-row">
          <button size="mini" @click="chooseAndUploadAvatar">
            {{ avatarUploading ? t("auth.uploading") : t("auth.uploadAvatar") }}
          </button>
          <text class="avatar-tip">{{ avatar ? t("auth.uploaded") : t("auth.notUploaded") }}</text>
        </view>
        <image v-if="avatar" :src="avatar" class="avatar-preview" mode="aspectFill" />

        <textarea v-model="bio" class="ipt textarea" :placeholder="t('auth.bio')" />
        <button class="btn-primary submit-btn" @click="register">{{ t("auth.register") }}</button>
        <button class="mail-btn" @click="sendCode">{{ t("auth.sendCode") }}</button>
      </view>
    </view>

    <view class="card">
      <view class="title">{{ t("auth.securityTitle") }}</view>
      <text class="tip">{{ t("auth.securityTip") }}</text>
      <button disabled>{{ t("auth.forgotPassword") }}</button>
      <button disabled>{{ t("auth.changePassword") }}</button>
    </view>
  </view>
</template>

<script>
import { api } from "../../api";
import { setAuth } from "../../utils/auth";
import { setNavigationTitle, t } from "../../utils/i18n";

export default {
  data() {
    return {
      mode: "login",
      account: "",
      username: "",
      email: "",
      password: "",
      nickname: "",
      gender: "",
      phone: "",
      birthday: "",
      city: "",
      address: "",
      occupation: "",
      avatar: "",
      bio: "",
      avatarUploading: false
    };
  },
  onShow() {
    setNavigationTitle("auth");
  },
  methods: {
    t,
    async login() {
      try {
        const data = await api.login({ account: this.account, password: this.password });
        setAuth(data.token, data.user);
        uni.showToast({ title: t("auth.loginSuccess") });
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async register() {
      try {
        if (!this.username || !this.email || !this.password) {
          uni.showToast({ title: t("auth.requireRegister"), icon: "none" });
          return;
        }
        const data = await api.register({
          username: this.username,
          email: this.email,
          password: this.password,
          nickname: this.nickname,
          gender: this.gender,
          phone: this.phone,
          birthday: this.birthday,
          city: this.city,
          address: this.address,
          occupation: this.occupation,
          avatar: this.avatar,
          bio: this.bio
        });
        setAuth(data.token, data.user);
        uni.showToast({ title: t("auth.registerSuccess") });
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    },
    async chooseAndUploadAvatar() {
      if (this.avatarUploading) return;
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
        this.avatar = avatarUrl;
        uni.showToast({ title: t("auth.avatarSuccess") });
      } catch (e) {
        uni.showToast({ title: e.message || t("common.uploadFailed"), icon: "none" });
      } finally {
        this.avatarUploading = false;
      }
    },
    async sendCode() {
      if (!this.email) return uni.showToast({ title: t("auth.requireEmail"), icon: "none" });
      try {
        await api.sendMailCode(this.email);
        uni.showToast({ title: t("auth.sendSuccess") });
      } catch (e) {
        uni.showToast({ title: e.message, icon: "none" });
      }
    }
  }
};
</script>

<style scoped>
.wrap { padding: 20rpx; }
.tab-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin: 14rpx 0 8rpx;
}
.tab {
  text-align: center;
  padding: 16rpx 0;
  border-radius: 14rpx;
  background: #ffe9f4;
  color: #a05b7d;
}
.tab.active {
  background: #ff6fa9;
  color: #fff;
  font-weight: 600;
}
.ipt {
  background: #fff6fb;
  border: 1px solid #ffd4e6;
  border-radius: 14rpx;
  margin-top: 18rpx;
  padding: 18rpx;
}
.textarea {
  min-height: 120rpx;
}
.submit-btn {
  margin-top: 20rpx;
}
.mail-btn {
  margin-top: 16rpx;
}
.avatar-row {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.avatar-tip {
  color: #9a7d90;
  font-size: 24rpx;
}
.avatar-preview {
  margin-top: 12rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 1px solid #ffd4e6;
}
.tip { color: #9a7d90; font-size: 24rpx; }
</style>
