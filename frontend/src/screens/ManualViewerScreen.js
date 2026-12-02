import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";
import { getSingleManual } from "../services/productService";

export default function ManualViewerScreen({ route, navigation }) {
  const { manualId, title } = route.params;

  const [manual, setManual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchManual = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSingleManual(manualId);

      if (!data?.fileUrl) {
        throw new Error("PDF file URL is not available.");
      }

      setManual(data);
    } catch (err) {
      console.error("Manual viewer error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load this manual.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManual();
  }, [manualId]);

  const pdfViewerUrl = manual?.fileUrl
    ? `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(
        manual.fileUrl,
      )}`
    : "";

  return (
    <View className="flex-1 bg-gray-100">
      {/* Header */}
      <View className="flex-row items-center bg-white px-4 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
          <Text className="text-2xl font-semibold text-blue-600">←</Text>
        </TouchableOpacity>

        <View className="flex-1">
          <Text numberOfLines={1} className="text-base font-bold text-gray-900">
            {title || manual?.title || "Product Manual"}
          </Text>

          <Text className="text-xs text-gray-500">PDF Document</Text>
        </View>
      </View>

      {/* Initial Loading */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
          <Text className="mt-3 text-gray-600">Loading manual...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-base font-semibold text-red-600">
            {error}
          </Text>

          <TouchableOpacity
            onPress={fetchManual}
            className="mt-5 rounded-xl bg-blue-600 px-6 py-3"
          >
            <Text className="font-semibold text-white">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1">
          {/* PDF Loading Indicator */}
          {pdfLoading && (
            <View className="absolute inset-0 z-10 items-center justify-center bg-gray-100">
              <ActivityIndicator size="large" color="#2563EB" />
              <Text className="mt-3 text-gray-600">Opening PDF...</Text>
            </View>
          )}

          <WebView
            key={manual._id}
            source={{ uri: pdfViewerUrl }}
            style={{ flex: 1 }}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            cacheEnabled
            onLoadStart={() => {
              setPdfLoading(true);
            }}
            onLoadEnd={() => {
              setPdfLoading(false);
            }}
            onHttpError={(event) => {
              console.log("PDF viewer HTTP error:", event.nativeEvent);
              setPdfLoading(false);
            }}
            onError={(event) => {
              console.log("PDF viewer error:", event.nativeEvent);
              setPdfLoading(false);
              setError("Unable to load the PDF viewer. Please try again.");
            }}
          />
        </View>
      )}
    </View>
  );
}
