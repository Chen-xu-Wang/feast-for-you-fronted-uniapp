const TOKEN_KEY = "ffy_token";
const USER_KEY = "ffy_user";
const USER_ID_KEY = "ffy_user_id";

export function setAuth(token, user) {
  if (token) {
    uni.setStorageSync(TOKEN_KEY, token);
  }
  if (user) {
    uni.setStorageSync(USER_KEY, user);
    if (user.id) {
      uni.setStorageSync(USER_ID_KEY, user.id);
    }
  }
}

export function clearAuth() {
  uni.removeStorageSync(TOKEN_KEY);
  uni.removeStorageSync(USER_KEY);
  uni.removeStorageSync(USER_ID_KEY);
}

export function getToken() {
  return uni.getStorageSync(TOKEN_KEY) || "";
}

export function getUser() {
  return uni.getStorageSync(USER_KEY) || null;
}

export function getCurrentUserId() {
  return uni.getStorageSync(USER_ID_KEY) || null;
}
