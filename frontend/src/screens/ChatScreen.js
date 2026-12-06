import { useCallback, useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import {
  getConversationMessages,
  sendSupportMessage,
} from "../services/supportService";

export default function ChatScreen({ route, navigation }) {
  const { conversationId, conversation } = route.params || {};

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [sendError, setSendError] = useState("");

  const flatListRef = useRef(null);

  // Get product information
  const product = conversation?.product || conversation?.productId;

  const productName =
    product?.name ||
    `${product?.brand || ""} ${product?.modelNumber || ""}`.trim() ||
    conversation?.title ||
    "Product Support";

  // Fetch stored conversation messages
  const fetchMessages = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const fetchedMessages = await getConversationMessages(conversationId);

      setMessages(fetchedMessages);
    } catch (err) {
      console.error("Fetch messages error:", err);

      setError(
        err.response?.data?.message || "Unable to load conversation messages.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (conversationId) {
        fetchMessages();
      }

      return undefined;
    }, [conversationId]),
  );

  // Scroll to the latest message
  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({
          animated: true,
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [messages]);

  // Refresh messages
  const handleRefresh = () => {
    setRefreshing(true);
    fetchMessages(false);
  };

  // Send question to backend
  const handleSendMessage = async () => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || sending || !conversationId) {
      return;
    }

    try {
      setSending(true);
      setSendError("");
      setQuestion("");

      const response = await sendSupportMessage(
        conversationId,
        trimmedQuestion,
      );

      const userMessage = response?.userMessage;
      const assistantMessage = response?.assistantMessage;

      if (!userMessage || !assistantMessage) {
        throw new Error("Invalid response received from support server.");
      }

      // Add both saved messages to the conversation
      setMessages((previousMessages) => [
        ...previousMessages,
        userMessage,
        assistantMessage,
      ]);
    } catch (err) {
      console.error("Send message error:", err);

      // Restore the question so the user can retry
      setQuestion(trimmedQuestion);

      setSendError(
        err.response?.data?.message ||
          err.message ||
          "Unable to send your question. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  // Render source references provided by AI

  const renderSources = (sources) => {
    if (!Array.isArray(sources) || sources.length === 0) {
      return null;
    }

    return (
      <View className="mt-3 border-t border-gray-200 pt-3">
        <View className="mb-2 flex-row items-center">
          <Ionicons name="document-text-outline" size={15} color="#64748B" />

          <Text className="ml-2 text-xs font-bold text-gray-600">
            Sources from product manuals
          </Text>
        </View>

        {sources.map((source, index) => (
          <View key={`${source.chunkId || index}-${index}`} className="mb-2">
            <Text className="text-xs font-semibold text-gray-700">
              {source.manualTitle || "Product Manual"}
            </Text>

            {source.pageNumbers?.length > 0 && (
              <Text className="mt-1 text-xs text-gray-500">
                Pages: {source.pageNumbers.join(", ")}
              </Text>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderStructuredAnswer = (response, fallbackContent) => {
    if (!response) {
      // Backward compatibility for old messages.
      return (
        <Text className="text-[15px] leading-6 text-gray-800">
          {fallbackContent}
        </Text>
      );
    }

    return (
      <View>
        {/* Answer title */}
        <Text className="text-base font-bold text-gray-900">
          {response.title || "Product Support"}
        </Text>

        {/* Summary */}
        {response.summary ? (
          <Text className="mt-2 text-[14px] leading-6 text-gray-700">
            {response.summary}
          </Text>
        ) : null}

        {/* Procedure steps */}
        {response.steps?.length > 0 && (
          <View className="mt-4">
            <Text className="mb-3 text-sm font-bold text-gray-900">
              Follow these steps
            </Text>

            {response.steps.map((step, index) => (
              <View key={index} className="mb-3 flex-row items-start">
                <View className="mr-3 h-7 w-7 items-center justify-center rounded-full bg-teal-100">
                  <Text className="text-xs font-bold text-teal-800">
                    {step.step || index + 1}
                  </Text>
                </View>

                <Text className="flex-1 pt-1 text-[14px] leading-6 text-gray-700">
                  {step.instruction}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Safety warnings */}
        {response.warnings?.length > 0 && (
          <View className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <View className="mb-2 flex-row items-center">
              <Ionicons name="warning-outline" size={17} color="#B45309" />

              <Text className="ml-2 text-sm font-bold text-amber-800">
                Safety precautions
              </Text>
            </View>

            {response.warnings.map((warning, index) => (
              <Text
                key={index}
                className="mb-1 text-[13px] leading-5 text-amber-900"
              >
                {"• "}
                {warning}
              </Text>
            ))}
          </View>
        )}

        {/* Additional notes */}
        {response.additionalNotes?.length > 0 && (
          <View className="mt-3 rounded-xl bg-blue-50 p-3">
            <View className="mb-2 flex-row items-center">
              <Ionicons
                name="information-circle-outline"
                size={17}
                color="#1D4ED8"
              />

              <Text className="ml-2 text-sm font-bold text-blue-800">
                Additional information
              </Text>
            </View>

            {response.additionalNotes.map((note, index) => (
              <Text
                key={index}
                className="mb-1 text-[13px] leading-5 text-blue-900"
              >
                {"• "}
                {note}
              </Text>
            ))}
          </View>
        )}
      </View>
    );
  };

  // Render individual message
  const renderMessage = ({ item }) => {
    const isUser = item.role === "user";

    return (
      <View
        className={`mb-4 flex-row ${isUser ? "justify-end" : "justify-start"}`}
      >
        {!isUser && (
          <View className="mr-2 mt-1 h-8 w-8 items-center justify-center rounded-full bg-teal-100">
            <Ionicons name="sparkles" size={17} color="#0F766E" />
          </View>
        )}

        <View
          className={`max-w-[82%] rounded-2xl px-4 py-3 ${
            isUser
              ? "rounded-br-sm bg-teal-700"
              : "rounded-bl-sm border border-gray-100 bg-white"
          }`}
        >
          {isUser ? (
            <Text className="text-[15px] leading-6 text-white">
              {item.content}
            </Text>
          ) : (
            renderStructuredAnswer(item.structuredResponse, item.content)
          )}

          {!isUser && renderSources(item.sources)}

          <Text
            className={`mt-2 text-right text-[10px] ${
              isUser ? "text-teal-100" : "text-gray-400"
            }`}
          >
            {item.createdAt
              ? new Date(item.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : ""}
          </Text>
        </View>
      </View>
    );
  };

  if (!conversationId) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Ionicons name="alert-circle-outline" size={45} color="#DC2626" />

        <Text className="mt-3 text-center text-base font-semibold text-gray-800">
          Conversation not found.
        </Text>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mt-4 rounded-xl bg-teal-700 px-6 py-3"
        >
          <Text className="font-semibold text-white">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#0F766E" />

        <Text className="mt-3 text-sm text-gray-500">
          Loading conversation...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-gray-50"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Product Information */}
      <View className="border-b border-gray-200 bg-white px-4 py-3">
        <View className="flex-row items-center">
          <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-teal-50">
            <Ionicons name="cube-outline" size={22} color="#0F766E" />
          </View>

          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-base font-bold text-gray-900"
            >
              {productName}
            </Text>

            <View className="mt-1 flex-row items-center">
              <View className="mr-1.5 h-2 w-2 rounded-full bg-green-500" />

              <Text className="text-xs text-gray-500">AI Product Support</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Messages */}
      {error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="cloud-offline-outline" size={45} color="#DC2626" />

          <Text className="mt-3 text-center text-base font-semibold text-gray-800">
            {error}
          </Text>

          <TouchableOpacity
            onPress={() => fetchMessages()}
            className="mt-4 rounded-xl bg-teal-700 px-6 py-3"
          >
            <Text className="font-semibold text-white">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => item._id || `${item.role}-${index}`}
          renderItem={renderMessage}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 20,
            paddingBottom: 20,
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-6">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-teal-50">
                <Ionicons
                  name="chatbubbles-outline"
                  size={38}
                  color="#0F766E"
                />
              </View>

              <Text className="mt-5 text-lg font-bold text-gray-800">
                Start a Conversation
              </Text>

              <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                Ask anything about {productName}. I can help you understand
                features, troubleshoot problems, and find answers from the
                product manual.
              </Text>
            </View>
          }
          ListFooterComponent={
            sending ? (
              <View className="mb-4 flex-row items-center">
                <View className="mr-2 h-8 w-8 items-center justify-center rounded-full bg-teal-100">
                  <Ionicons name="sparkles" size={17} color="#0F766E" />
                </View>

                <View className="rounded-2xl bg-white px-4 py-3">
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="#0F766E" />

                    <Text className="ml-2 text-sm text-gray-500">
                      Generating answer...
                    </Text>
                  </View>
                </View>
              </View>
            ) : null
          }
        />
      )}

      {/* Input Area */}
      {!error && (
        <View className="border-t border-gray-200 bg-white px-3 pb-3 pt-3">
          {sendError ? (
            <Text className="mb-2 px-2 text-xs text-red-600">{sendError}</Text>
          ) : null}

          <View className="flex-row items-end rounded-2xl border border-gray-200 bg-gray-50 px-3 py-2">
            <TextInput
              value={question}
              onChangeText={(value) => {
                setQuestion(value);
                setSendError("");
              }}
              placeholder="Ask a question about this product..."
              placeholderTextColor="#9CA3AF"
              multiline
              maxLength={2000}
              editable={!sending}
              returnKeyType="default"
              className="max-h-28 min-h-10 flex-1 py-2 text-[15px] text-gray-800"
              onSubmitEditing={handleSendMessage}
            />

            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!question.trim() || sending}
              activeOpacity={0.8}
              className={`ml-2 h-10 w-10 items-center justify-center rounded-xl ${
                question.trim() && !sending ? "bg-teal-700" : "bg-gray-300"
              }`}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="send" size={18} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>

          <Text className="mt-2 text-center text-[10px] text-gray-400">
            AI-generated answers may not always be accurate.
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
