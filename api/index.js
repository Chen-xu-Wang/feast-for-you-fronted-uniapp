import { request, upload } from "../utils/request";

export const api = {
  register: (payload) => request({ url: "/auth/register", method: "POST", data: payload }),
  login: (payload) => request({ url: "/auth/login", method: "POST", data: payload }),
  uploadAvatar: (filePath) => upload({ url: "/auth/upload-avatar", filePath }),
  me: () => request({ url: "/auth/me" }),
  updateMe: (payload) => request({ url: "/auth/me", method: "PUT", data: payload }),
  logout: () => request({ url: "/auth/logout", method: "POST" }),

  sendMailCode: (email) => request({ url: `/mail/send?to=${encodeURIComponent(email)}`, method: "POST" }),

  sendBindRequest: ({ fromUserId, toUserId, message }) =>
    request({ url: `/bind/request/send?fromUserId=${fromUserId}&toUserId=${toUserId}&message=${encodeURIComponent(message || "")}`, method: "POST" }),
  receivedBindRequests: (userId) => request({ url: `/bind/request/received?userId=${userId}` }),
  sentBindRequests: (userId) => request({ url: `/bind/request/sent?userId=${userId}` }),
  acceptBindRequest: (requestId, currentUserId) =>
    request({ url: `/bind/request/accept/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  rejectBindRequest: (requestId, currentUserId) =>
    request({ url: `/bind/request/reject/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  cancelBindRequest: (requestId, currentUserId) =>
    request({ url: `/bind/request/cancel/${requestId}?currentUserId=${currentUserId}`, method: "POST" }),
  currentRelationship: (userId) => request({ url: `/relationship/current?userId=${userId}` }),
  unbind: (currentUserId) => request({ url: `/relationship/unbind?currentUserId=${currentUserId}`, method: "POST" }),

  dishList: () => request({ url: "/dishes" }),
  dishDetail: (id) => request({ url: `/dishes/${id}` }),
  createDish: ({ filePath, formData }) =>
    filePath
      ? upload({ url: "/dishes", filePath, formData })
      : request({
          url: "/dishes",
          method: "POST",
          data: formData,
          header: { "Content-Type": "application/x-www-form-urlencoded" }
        }),
  updateDish: ({ id, filePath, formData }) =>
    filePath
      ? upload({ url: `/dishes/${id}`, filePath, formData })
      : request({
          url: `/dishes/${id}`,
          method: "PUT",
          data: formData,
          header: { "Content-Type": "application/x-www-form-urlencoded" }
        }),
  deleteDish: (id) => request({ url: `/dishes/${id}`, method: "DELETE" }),
  likeDish: (dishId) => request({ url: `/dishes/${dishId}/likes`, method: "POST" }),
  unlikeDish: (dishId) => request({ url: `/dishes/${dishId}/likes`, method: "DELETE" }),
  favoriteDish: (dishId) => request({ url: `/dishes/${dishId}/favorites`, method: "POST" }),
  unfavoriteDish: (dishId) => request({ url: `/dishes/${dishId}/favorites`, method: "DELETE" }),

  createOrder: (payload) => request({ url: "/order/create", method: "POST", data: payload }),
  myOrders: (currentUserId) => request({ url: `/order/myList?currentUserId=${currentUserId}` }),
  orderDetail: (orderId, currentUserId) => request({ url: `/order/detail/${orderId}?currentUserId=${currentUserId}` }),
  confirmOrder: (orderId, currentUserId) =>
    request({ url: `/order/confirm/${orderId}?currentUserId=${currentUserId}`, method: "POST" }),
  completeOrder: ({ orderId, currentUserId, filePath, remark }) =>
    upload({
      url: `/order/complete/${orderId}?currentUserId=${currentUserId}`,
      filePath,
      formData: { remark: remark || "" }
    }),
  cancelOrder: (orderId, currentUserId) =>
    request({ url: `/order/cancel/${orderId}?currentUserId=${currentUserId}`, method: "POST" }),

  createDiary: (payload) => request({ url: "/diary/create", method: "POST", data: payload }),
  myDiaries: (currentUserId) => request({ url: `/diary/myList?currentUserId=${currentUserId}` }),
  diaryDetail: (diaryId, currentUserId) => request({ url: `/diary/detail/${diaryId}?currentUserId=${currentUserId}` }),
  updateDiary: (payload) => request({ url: "/diary/update", method: "PUT", data: payload }),
  deleteDiary: (diaryId, currentUserId) => request({ url: `/diary/delete/${diaryId}?currentUserId=${currentUserId}`, method: "DELETE" })
};
