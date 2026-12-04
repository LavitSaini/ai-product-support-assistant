import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import {
  getUserConversations,
  startConversation,
  deleteConversation,
} from "../services/conversationService";
import { getAllActiveProducts } from "../services/productService";

export default function ConversationsScreen({ navigation }) {
  const [conversations, setConversations] = useState([]);
  const [products, setProducts] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductPicker, setShowProductPicker] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const [conversationData, productData] = await Promise.all([
        getUserConversations(),
        getAllActiveProducts(),
      ]);

      setConversations(Array.isArray(conversationData) ? conversationData : []);

      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      console.error("Conversations fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load your conversations.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, []),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(false);
  };

  const openChat = (conversation) => {
    navigation.navigate("Chat", {
      conversationId: conversation._id,
      conversation,
    });
  };

  const handleStartChat = async () => {
    if (!selectedProduct) {
      setActionError("Please select a product first.");
      return;
    }

    try {
      setStartingChat(true);
      setActionError("");

      const conversation = await startConversation(selectedProduct._id);

      if (!conversation?._id) {
        throw new Error("Unable to start conversation.");
      }

      setShowProductPicker(false);
      setSelectedProduct(null);

      // Refresh the conversation list
      fetchData(false);

      // Open the existing or newly created conversation
      openChat({
        ...conversation,
        product: selectedProduct,
      });
    } catch (err) {
      console.error("Start chat error:", err);

      setActionError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start chat. Please try again.",
      );
    } finally {
      setStartingChat(false);
    }
  };

  const handleDeleteConversation = (conversation) => {
    Alert.alert(
      "Delete Conversation",
      "Are you sure you want to delete this conversation? All its messages will also be deleted.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(conversation._id);
              setActionError("");

              await deleteConversation(conversation._id);

              setConversations((previous) =>
                previous.filter((item) => item._id !== conversation._id),
              );
            } catch (error) {
              console.error("Delete conversation error:", error);

              Alert.alert(
                "Deletion Failed",
                error.response?.data?.message ||
                  "Unable to delete conversation. Please try again.",
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
    );
  };

  const getProductName = (conversation) => {
    const product = conversation.product || conversation.productId;

    if (!product) return "Product Support";

    return (
      product.name ||
      `${product.brand || ""} ${product.modelNumber || ""}`.trim() ||
      "Product Support"
    );
  };

  const getLastMessage = (conversation) => {
    const message = conversation.lastMessage;

    if (!message) return "Start asking questions about this product.";

    return (
      message.content || message.message || message.text || "Open conversation"
    );
  };

  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    const today = new Date();

    if (parsedDate.toDateString() === today.toDateString()) {
      return parsedDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return parsedDate.toLocaleDateString([], {
      day: "numeric",
      month: "short",
    });
  };

  const renderConversation = ({ item }) => (
    <View className="mb-3 flex-row items-center rounded-2xl border border-gray-100 bg-white p-4">
      {/* Conversation Details */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => openChat(item)}
        className="mr-3 h-14 w-14 items-center justify-center rounded-2xl bg-blue-50"
      >
        <Text className="text-2xl">📦</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => openChat(item)}
        className="flex-1"
      >
        <Text numberOfLines={1} className="text-base font-bold text-gray-900">
          {getProductName(item)}
        </Text>

        <Text numberOfLines={1} className="mt-1 text-sm text-gray-500">
          {getLastMessage(item)}
        </Text>

        <Text className="mt-2 text-xs text-gray-400">
          {formatDate(item.lastMessageAt || item.updatedAt)}
        </Text>
      </TouchableOpacity>

      {/* Delete Button */}
      <TouchableOpacity
        onPress={() => handleDeleteConversation(item)}
        disabled={deletingId === item._id}
        className="ml-3 h-10 w-10 items-center justify-center rounded-xl bg-red-50"
      >
        {deletingId === item._id ? (
          <ActivityIndicator size="small" color="#DC2626" />
        ) : (
          <Text className="text-lg">🗑️</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-gray-500">Loading conversations...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-5 pb-5 pt-5">
        <Text className="text-2xl font-bold text-gray-900">
          My Conversations
        </Text>

        <Text className="mt-1 text-sm text-gray-500">
          Continue your product support conversations.
        </Text>
      </View>

      {/* Start New Chat */}
      <View className="mx-5 mt-5 rounded-2xl bg-teal-700 p-5">
        <Text className="text-lg font-bold text-white">
          Need help with a product?
        </Text>

        <Text className="mt-1 text-sm leading-5 text-blue-100">
          Select any product and start a support conversation.
        </Text>

        <TouchableOpacity
          onPress={() => {
            setActionError("");
            setShowProductPicker(true);
          }}
          activeOpacity={0.8}
          className="mt-4 flex-row items-center justify-center rounded-xl bg-white py-3"
        >
          <Text className="font-bold text-teal-700">+ Start New Chat</Text>
        </TouchableOpacity>
      </View>

      {/* Conversation List Heading */}
      <View className="mx-5 mb-3 mt-6 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-gray-900">
          Recent Conversations
        </Text>

        <Text className="text-sm text-gray-500">
          {conversations.length} chats
        </Text>
      </View>

      {error ? (
        <View className="mx-5 rounded-xl bg-red-50 p-4">
          <Text className="text-center text-sm text-red-600">{error}</Text>

          <TouchableOpacity
            onPress={() => fetchData()}
            className="mt-3 items-center"
          >
            <Text className="font-semibold text-blue-600">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item._id}
          renderItem={renderConversation}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 30,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-12">
              <Text className="text-5xl">💬</Text>

              <Text className="mt-4 text-lg font-bold text-gray-800">
                No conversations yet
              </Text>

              <Text className="mt-2 px-8 text-center text-sm leading-5 text-gray-500">
                Start a conversation with any product to get support.
              </Text>
            </View>
          }
        />
      )}

      {/* Product Selection Modal */}
      <Modal
        visible={showProductPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProductPicker(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <Pressable
            className="flex-1"
            onPress={() => setShowProductPicker(false)}
          />

          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-6">
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="text-xl font-bold text-gray-900">
                Select a Product
              </Text>

              <TouchableOpacity onPress={() => setShowProductPicker(false)}>
                <Text className="text-2xl text-gray-400">×</Text>
              </TouchableOpacity>
            </View>

            {products.length === 0 ? (
              <Text className="py-6 text-center text-gray-500">
                No products are currently available.
              </Text>
            ) : (
              <FlatList
                data={products}
                keyExtractor={(item) => item._id}
                style={{ maxHeight: 300 }}
                renderItem={({ item }) => {
                  const isSelected = selectedProduct?._id === item._id;

                  return (
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedProduct(item);
                        setActionError("");
                      }}
                      className={`mb-2 flex-row items-center rounded-xl border p-4 ${
                        isSelected
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-200 bg-white"
                      }`}
                    >
                      <View className="mr-3 h-11 w-11 items-center justify-center rounded-lg bg-gray-100">
                        <Text className="text-xl">📦</Text>
                      </View>

                      <View className="flex-1">
                        <Text className="font-semibold text-gray-900">
                          {item.name || item.brand}
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                          {item.brand} • {item.modelNumber}
                        </Text>
                      </View>

                      <Text className="text-lg text-blue-600">
                        {isSelected ? "✓" : "○"}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            )}

            {actionError ? (
              <Text className="mb-3 text-center text-sm text-red-600">
                {actionError}
              </Text>
            ) : null}

            <TouchableOpacity
              onPress={handleStartChat}
              disabled={!selectedProduct || startingChat}
              activeOpacity={0.8}
              className={`mt-4 items-center rounded-xl py-4 ${
                !selectedProduct || startingChat ? "bg-blue-300" : "bg-blue-600"
              }`}
            >
              {startingChat ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="font-bold text-white">Start Chat</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
