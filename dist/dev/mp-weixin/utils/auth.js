"use strict";
const common_vendor = require("../common/vendor.js");
const TOKEN_KEY = "ffy_token";
const USER_KEY = "ffy_user";
const USER_ID_KEY = "ffy_user_id";
function setAuth(token, user) {
  if (token) {
    common_vendor.index.setStorageSync(TOKEN_KEY, token);
  }
  if (user) {
    common_vendor.index.setStorageSync(USER_KEY, user);
    if (user.id) {
      common_vendor.index.setStorageSync(USER_ID_KEY, user.id);
    }
  }
}
function getToken() {
  return common_vendor.index.getStorageSync(TOKEN_KEY) || "";
}
function getCurrentUserId() {
  return common_vendor.index.getStorageSync(USER_ID_KEY) || null;
}
exports.getCurrentUserId = getCurrentUserId;
exports.getToken = getToken;
exports.setAuth = setAuth;
