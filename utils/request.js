import { getToken } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9999";

function isOkCode(code) {
  return code === 200 || code === 20000 || code === 0;
}

export function request({ url, method = "GET", data = null, header = {} }) {
  const token = getToken();
  const mergedHeader = {
    "Content-Type": "application/json",
    ...header
  };
  if (token) {
    mergedHeader.Authorization = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    uni.request({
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

export function upload({ url, filePath, name = "file", formData = {} }) {
  const token = getToken();
  const header = {};
  if (token) {
    header.Authorization = `Bearer ${token}`;
  }
  return new Promise((resolve, reject) => {
    uni.uploadFile({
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
