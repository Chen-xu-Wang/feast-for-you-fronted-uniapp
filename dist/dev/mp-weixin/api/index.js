"use strict";
const utils_request = require("../utils/request.js");
const api = {
  register: (payload) => utils_request.request({ url: "/auth/register", method: "POST", data: payload }),
  login: (payload) => utils_request.request({ url: "/auth/login", method: "POST", data: payload }),
  me: () => utils_request.request({ url: "/auth/me" }),
  logout: () => utils_request.request({ url: "/auth/logout", method: "POST" }),
  sendMailCode: (email) => utils_request.request({ url: `/mail/send?to=${encodeURIComponent(email)}`, method: "POST" }),
  sendBindRequest: ({ fromUserId, toUserId, message }) => utils_request.request({ url: `/bind/request/send?fromUserId=${fromUserId}&toUserId=${toUserId}&message=${encodeURIComponent(message || "")}`, method: "POST" }),
  receivedBindRequests: (userId) => utils_request.request({ url: `/bind/request/received?userId=${userId}` }),
  sentBindRequests: (userId) => utils_request.request({ url: `/bind/request/sent?userId=${userId}` }),
  acceptBindRequest: (requestId, currentUserId) => utils_request.request({ url: `/bind/request/accept/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  rejectBindRequest: (requestId, currentUserId) => utils_request.request({ url: `/bind/request/reject/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  cancelBindRequest: (requestId, currentUserId) => utils_request.request({ url: `/bind/request/cancel/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  currentRelationship: (userId) => utils_request.request({ url: `/relationship/current?userId=${userId}` }),
  unbind: (currentUserId) => utils_request.request({ url: `/relationship/unbind?currentUserId=${currentUserId}`, method: "POST" }),
  dishList: () => utils_request.request({ url: "/dishes" }),
  dishDetail: (id) => utils_request.request({ url: `/dishes/${id}` }),
  createDish: ({ filePath, formData }) => filePath ? utils_request.upload({ url: "/dishes", filePath, formData }) : utils_request.request({
    url: "/dishes",
    method: "POST",
    data: formData,
    header: { "Content-Type": "application/x-www-form-urlencoded" }
  }),
  updateDish: ({ id, filePath, formData }) => filePath ? utils_request.upload({ url: `/dishes/${id}`, filePath, formData }) : utils_request.request({
    url: `/dishes/${id}`,
    method: "PUT",
    data: formData,
    header: { "Content-Type": "application/x-www-form-urlencoded" }
  }),
  deleteDish: (id) => utils_request.request({ url: `/dishes/${id}`, method: "DELETE" }),
  likeDish: (dishId) => utils_request.request({ url: `/dishes/${dishId}/likes`, method: "POST" }),
  unlikeDish: (dishId) => utils_request.request({ url: `/dishes/${dishId}/likes`, method: "DELETE" }),
  favoriteDish: (dishId) => utils_request.request({ url: `/dishes/${dishId}/favorites`, method: "POST" }),
  unfavoriteDish: (dishId) => utils_request.request({ url: `/dishes/${dishId}/favorites`, method: "DELETE" }),
  createOrder: (payload) => utils_request.request({ url: "/order/create", method: "POST", data: payload }),
  myOrders: (currentUserId) => utils_request.request({ url: `/order/myList?currentUserId=${currentUserId}` }),
  orderDetail: (orderId, currentUserId) => utils_request.request({ url: `/order/detail/${orderId}?currentUserId=${currentUserId}` }),
  confirmOrder: (orderId, currentUserId) => utils_request.request({ url: `/order/confirm/${orderId}?currentUserId=${currentUserId}`, method: "POST" }),
  completeOrder: (orderId, currentUserId) => utils_request.request({ url: `/order/complete/${orderId}?currentUserId=${currentUserId}`, method: "POST" }),
  cancelOrder: (orderId, currentUserId) => utils_request.request({ url: `/order/cancel/${orderId}?currentUserId=${currentUserId}`, method: "POST" }),
  createDiary: (payload) => utils_request.request({ url: "/diary/create", method: "POST", data: payload }),
  myDiaries: (currentUserId) => utils_request.request({ url: `/diary/myList?currentUserId=${currentUserId}` }),
  diaryDetail: (diaryId, currentUserId) => utils_request.request({ url: `/diary/detail/${diaryId}?currentUserId=${currentUserId}` }),
  updateDiary: (payload) => utils_request.request({ url: "/diary/update", method: "PUT", data: payload }),
  deleteDiary: (diaryId, currentUserId) => utils_request.request({ url: `/diary/delete/${diaryId}?currentUserId=${currentUserId}`, method: "DELETE" })
};
exports.api = api;
