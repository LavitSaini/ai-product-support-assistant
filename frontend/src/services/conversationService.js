
import api from "./api";

export const startConversation = async (productId) => {
  const response = await api.post("/conversation", {
    productId,
  });

  return response.data.data;
};

export const getUserConversations = async () => {
  const response = await api.get("/conversation");
  return response.data.data;
};

export const deleteConversation = async (conversationId) => {
  const response = await api.delete(`/conversation/${conversationId}`);
  return response.data;
};
