/**
 * chatService.js
 */
import api from "./api";

const chatService = {
  /** GET /chat/conversations/ */
  conversations: () => api.get("/chat/conversations/").then(r => r.data),

  /** GET /chat/conversations/:id/messages/?page= */
  messages: (convId, params = {}) =>
    api.get(`/chat/conversations/${convId}/messages/`, { params }).then(r => r.data),

  /** POST /chat/conversations/:id/messages/ */
  send: (convId, text) =>
    api.post(`/chat/conversations/${convId}/messages/`, { text }).then(r => r.data),

  /** POST /chat/conversations/ — start a new conversation */
  startConversation: (payload) =>
    api.post("/chat/conversations/", payload).then(r => r.data),

  /** PATCH /chat/conversations/:id/read/ — mark all messages in convo as read */
  markRead: (convId) =>
    api.patch(`/chat/conversations/${convId}/read/`).then(r => r.data),
};

export default chatService;
