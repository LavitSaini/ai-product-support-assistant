import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import {
  getSingleProduct,
  getProductManuals,
} from "../services/productService";

import { startConversation } from "../services/conversationService";

export default function ProductDetailsScreen({ route, navigation }) {
  const { productId } = route.params;

  const [product, setProduct] = useState(null);
  const [manuals, setManuals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [manualsLoading, setManualsLoading] = useState(true);

  const [error, setError] = useState("");
  const [manualsError, setManualsError] = useState("");

  const [creatingConversation, setCreatingConversation] = useState(false);
  const [conversationError, setConversationError] = useState("");

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSingleProduct(productId);
      setProduct(data);
    } catch (err) {
      console.error("Product details error:", err);

      setError(
        err.response?.data?.message || "Unable to load product details.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchProductManuals = async () => {
    try {
      setManualsLoading(true);
      setManualsError("");

      const data = await getProductManuals(productId);
      setManuals(data);
    } catch (err) {
      console.error("Product manuals error:", err);

      setManualsError(
        err.response?.data?.message || "Unable to load product manuals.",
      );
    } finally {
      setManualsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    fetchProductManuals();
  }, [productId]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "processing":
        return "bg-blue-100 text-blue-700";

      case "failed":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const handleStartConversation = async () => {
    try {
      setCreatingConversation(true);
      setConversationError("");

      const conversation = await startConversation(productId);

      if (!conversation?._id) {
        throw new Error("Conversation was not started successfully.");
      }

      navigation.getParent()?.navigate("Conversations", {
        screen: "Chat",
        params: {
          conversationId: conversation._id,
          conversation,
        },
      });
    } catch (err) {
      console.error("Create conversation error:", err);

      setConversationError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start conversation. Please try again.",
      );
    } finally {
      setCreatingConversation(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-3 text-gray-600">Loading product details...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-center text-lg font-semibold text-red-600">
          {error || "Product not found."}
        </Text>

        <TouchableOpacity
          onPress={fetchProductDetails}
          className="mt-5 rounded-xl bg-blue-600 px-6 py-3"
        >
          <Text className="font-semibold text-white">Try Again</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mt-3 px-5 py-2"
        >
          <Text className="font-medium text-gray-600">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const specifications = product.specifications
    ? Object.entries(product.specifications)
    : [];

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      showsVerticalScrollIndicator={false}
    >
      {/* Back Navigation */}
      <View className="bg-white px-5 pb-3 pt-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="flex-row items-center self-start"
        >
          <Text className="mr-2 text-xl text-teal-700">←</Text>
          <Text className="text-base font-semibold text-teal-700">
            Back to Products
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Image */}
      <View className="bg-white px-5 py-6">
        {product.image?.url ? (
          <Image
            source={{ uri: product.image.url }}
            className="h-64 w-full"
            resizeMode="contain"
          />
        ) : (
          <View className="h-64 items-center justify-center rounded-2xl bg-gray-100">
            <Text className="text-6xl">📦</Text>
            <Text className="mt-3 text-gray-500">
              No product image available
            </Text>
          </View>
        )}
      </View>

      {/* Basic Information */}
      <View className="mt-3 bg-white px-5 py-6">
        <Text className="text-sm font-semibold uppercase tracking-wider text-teal-700">
          {product.brand}
        </Text>

        <Text className="mt-2 text-2xl font-bold text-gray-900">
          {product.name}
        </Text>

        <View className="mt-3 self-start rounded-lg bg-gray-100 px-3 py-2">
          <Text className="text-sm text-gray-700">
            Model: {product.modelNumber}
          </Text>
        </View>

        <Text className="mt-4 text-base leading-6 text-gray-600">
          {product.description}
        </Text>
      </View>

      {/* Start New Conversation */}
      <View className="mt-3 bg-white px-5 py-6">
        <Text className="text-lg font-bold text-gray-900">
          Need Product Support?
        </Text>

        <Text className="mt-2 text-sm leading-5 text-gray-500">
          Ask questions, troubleshoot problems, and get assistance with this
          product.
        </Text>

        <TouchableOpacity
          onPress={handleStartConversation}
          disabled={creatingConversation}
          activeOpacity={0.8}
          className={`mt-5 flex-row items-center justify-center rounded-xl py-4 ${
            creatingConversation ? "bg-teal-500" : "bg-teal-700"
          }`}
        >
          {creatingConversation ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text className="ml-2 font-semibold text-white">
                Starting Conversation...
              </Text>
            </>
          ) : (
            <Text className="text-base font-bold text-white">
              Start New Conversation
            </Text>
          )}
        </TouchableOpacity>

        {conversationError ? (
          <Text className="mt-3 text-center text-sm text-red-600">
            {conversationError}
          </Text>
        ) : null}
      </View>

      {/* Features */}
      {product.features?.length > 0 && (
        <View className="mt-3 bg-white px-5 py-6">
          <Text className="text-lg font-bold text-gray-900">Key Features</Text>

          {product.features.map((feature, index) => (
            <View key={index} className="mt-4 flex-row items-start">
              <Text className="mr-3 text-green-600">✓</Text>
              <Text className="flex-1 text-base text-gray-700">{feature}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Specifications */}
      {specifications.length > 0 && (
        <View className="mt-3 bg-white px-5 py-6">
          <Text className="mb-4 text-lg font-bold text-gray-900">
            Specifications
          </Text>

          {specifications.map(([key, value], index) => (
            <View
              key={key}
              className={`flex-row justify-between py-3 ${
                index !== specifications.length - 1
                  ? "border-b border-gray-100"
                  : ""
              }`}
            >
              <Text className="flex-1 text-sm capitalize text-gray-500">
                {key.replace(/([A-Z])/g, " $1")}
              </Text>

              <Text className="ml-4 flex-1 text-right text-sm font-medium text-gray-800">
                {String(value)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Product Manuals */}
      <View className="mb-6 mt-3 bg-white px-5 py-6">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-lg font-bold text-gray-900">
            Product Manuals
          </Text>

          {!manualsLoading && !manualsError && (
            <Text className="text-sm text-gray-500">
              {manuals.length} {manuals.length === 1 ? "Manual" : "Manuals"}
            </Text>
          )}
        </View>

        {manualsLoading ? (
          <View className="items-center py-6">
            <ActivityIndicator size="small" color="#2563EB" />
            <Text className="mt-2 text-sm text-gray-500">
              Loading manuals...
            </Text>
          </View>
        ) : manualsError ? (
          <View className="items-center py-4">
            <Text className="text-center text-sm text-red-600">
              {manualsError}
            </Text>

            <TouchableOpacity
              onPress={fetchProductManuals}
              className="mt-3 rounded-lg bg-blue-600 px-5 py-2"
            >
              <Text className="font-semibold text-white">Retry</Text>
            </TouchableOpacity>
          </View>
        ) : manuals.length === 0 ? (
          <View className="items-center rounded-xl bg-gray-50 px-4 py-8">
            <Text className="text-4xl">📄</Text>
            <Text className="mt-3 text-base font-semibold text-gray-700">
              No manuals available
            </Text>
            <Text className="mt-1 text-center text-sm text-gray-500">
              Manuals for this product will appear here when available.
            </Text>
          </View>
        ) : (
          manuals.map((manual) => (
            <TouchableOpacity
              key={manual._id}
              onPress={() =>
                navigation.navigate("ManualViewer", {
                  manualId: manual._id,
                  title: manual.title,
                })
              }
              activeOpacity={0.7}
              className="mb-3 rounded-xl border border-gray-200 p-4"
            >
              <View className="flex-row items-start">
                <View className="mr-3 h-12 w-12 items-center justify-center rounded-lg bg-red-50">
                  <Text className="text-2xl">📕</Text>
                </View>

                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900">
                    {manual.title}
                  </Text>

                  <Text className="mt-1 text-sm text-gray-500">
                    Version {manual.version || "1.0"} •{" "}
                    {(manual.language || "en").toUpperCase()}
                  </Text>

                  <View
                    className={`mt-2 self-start rounded-full px-3 py-1 ${getStatusStyle(
                      manual.status,
                    )}`}
                  >
                    <Text className="text-xs font-semibold capitalize">
                      {manual.status || "uploaded"}
                    </Text>
                  </View>

                  <Text className="mt-2 text-xs text-gray-400">
                    Added{" "}
                    {manual.createdAt
                      ? new Date(manual.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}
