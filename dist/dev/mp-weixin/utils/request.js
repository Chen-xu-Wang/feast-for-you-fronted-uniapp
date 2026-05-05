"use strict";
const common_vendor = require("../common/vendor.js");
const utils_auth = require("./auth.js");
const BASE_URL = "http://127.0.0.1:9999";
function isOkCode(code) {
  return code === 200 || code === 2e4 || code === 0;
}
function request({ url, method = "GET", data = null, header = {} }) {
  const token = utils_auth.getToken();
  const mergedHeader = {
    "Content-Type": "application/json",
    ...header
  };
  if (token) {
    mergedHeader.Authorization = `Bearer ${token}`;
  }
  return new Promise((resolve, reject) => {
    common_vendor.index.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: mergedHeader,
      success: (res) => {
        const body = res.data || {};
        if (isOkCode(body.code)) {
          resolve(body.data);
          return;
        }
        reject(new Error(body.message || "请求失败"));
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "网络异常"));
      }
    });
  });
}
function upload({ url, filePath, name = "file", formData = {} }) {
  const token = utils_auth.getToken();
  const header = {};
  if (token) {
    header.Authorization = `Bearer ${token}`;
  }
  return new Promise((resolve, reject) => {
    common_vendor.index.uploadFile({
      url: `${BASE_URL}${url}`,
      filePath,
      name,
      formData,
      header,
      success: (res) => {
        let body = {};
        try {
          body = JSON.parse(res.data || "{}");
        } catch (e) {
          reject(new Error("响应解析失败"));
          return;
        }
        if (isOkCode(body.code)) {
          resolve(body.data);
          return;
        }
        reject(new Error(body.message || "上传失败"));
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "上传失败"));
      }
    });
  });
}
exports.request = request;
exports.upload = upload;
