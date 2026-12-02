
import api from "./api";

// Fetch conversation messages
export const getConversationMessages = async (conversationId) => {
  const response = await api.get(
    `/conversation/${conversationId}/messages`
  );

  return response.data.data.messages;
};

// Send a question to AI support
export const sendSupportMessage = async (conversationId, question) => {
  const response = await api.post("/support/chat", {
    conversationId,
    question,
  });

  return response.data.data;
};
