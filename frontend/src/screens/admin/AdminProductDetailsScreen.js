import { useCallback, useState, useEffect } from "react";
import { File } from "expo-file-system";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import AdminMenuLayout from "../../components/AdminMenuLayout";
import { getProductManuals } from "../../services/productService";

import { Modal, TextInput, KeyboardAvoidingView, Platform } from "react-native";

import {
  generateManualUploadSignature,
  uploadManualToCloudinary,
  saveManualMetadata,
  getManualProcessingStatus,
} from "../../services/manualService";

const statusStyles = {
  uploaded: {
    background: "bg-blue-50",
    text: "text-blue-700",
    icon: "cloud-upload-outline",
  },
  processing: {
    background: "bg-amber-50",
    text: "text-amber-700",
    icon: "sync-outline",
  },
  completed: {
    background: "bg-green-50",
    text: "text-green-700",
    icon: "checkmark-circle-outline",
  },
  failed: {
    background: "bg-red-50",
    text: "text-red-700",
    icon: "alert-circle-outline",
  },
};

function DetailRow({ label, value }) {
  return (
    <View className="border-b border-gray-100 py-3">
      <Text className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </Text>

      <Text className="mt-1 text-sm font-medium text-gray-800">
        {value || "Not provided"}
      </Text>
    </View>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <View className="mb-3">
      <Text className="text-lg font-bold text-gray-900">{title}</Text>

      {subtitle ? (
        <Text className="mt-1 text-sm text-gray-500">{subtitle}</Text>
      ) : null}
    </View>
  );
}

function ManualProgress({ progressData, manual }) {
  if (!progressData && manual.status !== "processing") {
    return null;
  }

  const progress = progressData?.progress || {};

  const percentage =
    manual.status === "completed"
      ? 100
      : Math.min(100, Math.max(0, progress.percentage || 0));

  const message =
    progress.message ||
    (manual.status === "processing" ? "Processing your manual..." : "");

  if (manual.status === "completed") {
    return (
      <View className="mt-4 rounded-xl bg-green-50 p-3">
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={19} color="#15803D" />
          <Text className="ml-2 text-sm font-semibold text-green-700">
            Manual processed successfully
          </Text>
        </View>
      </View>
    );
  }

  if (manual.status === "failed") {
    return (
      <View className="mt-4 rounded-xl bg-red-50 p-3">
        <View className="flex-row items-center">
          <Ionicons name="alert-circle" size={19} color="#B91C1C" />
          <Text className="ml-2 text-sm font-semibold text-red-700">
            Processing failed
          </Text>
        </View>

        <Text className="mt-2 text-xs leading-5 text-red-600">
          {manual.processingError ||
            progress.message ||
            "Unable to process this manual."}
        </Text>
      </View>
    );
  }

  return (
    <View className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-amber-900">
          Processing Manual
        </Text>

        <Text className="text-sm font-bold text-amber-900">{percentage}%</Text>
      </View>

      <View className="mt-3 h-2 overflow-hidden rounded-full bg-amber-200">
        <View
          className="h-full rounded-full bg-amber-600"
          style={{ width: `${percentage}%` }}
        />
      </View>

      <View className="mt-3 flex-row items-center">
        <ActivityIndicator size="small" color="#B45309" />

        <Text className="ml-2 flex-1 text-xs leading-5 text-amber-800">
          {message}
        </Text>
      </View>
    </View>
  );
}

export default function AdminProductDetailsScreen({ navigation, route }) {
  const product = route.params?.product;

  const [manuals, setManuals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  const [manualTitle, setManualTitle] = useState("");
  const [manualVersion, setManualVersion] = useState("1");
  const [manualLanguage, setManualLanguage] = useState("English");

  const [selectedPdf, setSelectedPdf] = useState(null);
  const [uploadingManual, setUploadingManual] = useState(false);

  const [manualProgress, setManualProgress] = useState({});

  const fetchManuals = useCallback(async () => {
    if (!product?._id) {
      setLoading(false);
      return;
    }

    try {
      const data = await getProductManuals(product._id);
      setManuals(data || []);
    } catch (error) {
      Alert.alert(
        "Unable to load manuals",
        error.response?.data?.message || error.message || "Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [product?._id]);

  useFocusEffect(
    useCallback(() => {
      fetchManuals();
    }, [fetchManuals]),
  );
  useEffect(() => {
    let isActive = true;
    let timeoutId;

    const checkManualProgress = async () => {
      const activeManuals = manuals.filter(
        (manual) =>
          manual.status === "uploaded" || manual.status === "processing",
      );

      if (activeManuals.length === 0) return;

      const results = await Promise.allSettled(
        activeManuals.map(async (manual) => {
          const response = await getManualProcessingStatus(manual._id);

          return {
            manualId: manual._id,
            ...response,
          };
        }),
      );

      if (!isActive) return;

      const updates = {};
      const completedStatuses = {};

      results.forEach((result) => {
        if (result.status !== "fulfilled") return;

        const data = result.value;

        updates[data.manualId] = data;

        if (data.status === "completed" || data.status === "failed") {
          completedStatuses[data.manualId] = data;
        }
      });

      setManualProgress((previous) => ({
        ...previous,
        ...updates,
      }));

      if (Object.keys(completedStatuses).length > 0) {
        setManuals((previous) =>
          previous.map((manual) => {
            const result = completedStatuses[manual._id];

            return result
              ? {
                  ...manual,
                  status: result.status,
                  processingError: result.processingError,
                }
              : manual;
          }),
        );
      }

      if (isActive) {
        timeoutId = setTimeout(checkManualProgress, 2000);
      }
    };

    checkManualProgress();

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [manuals]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchManuals();
  };

  const openManual = async (manual) => {
    if (!manual.fileUrl) {
      Alert.alert("Unavailable", "The PDF URL is not available.");
      return;
    }

    try {
      await Linking.openURL(manual.fileUrl);
    } catch (error) {
      Alert.alert("Unable to open PDF", "Could not open this manual.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const choosePdf = async () => {
    try {
      const result = await File.pickFileAsync({
        mimeTypes: ["application/pdf"],
      });

      if (result.canceled || !result.result) return;

      const file = result.result;

      if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        Alert.alert("Invalid file", "Please select a PDF.");
        return;
      }

      setSelectedPdf({
        file,
        name: file.name,
        size: file.size,
        mimeType: "application/pdf",
      });

      setManualTitle(file.name.replace(/\.pdf$/i, ""));

      console.log("Selected PDF:", file.name, file.size);
    } catch (error) {
      console.error("PDF selection error:", error);
      Alert.alert("Error", error.message);
    }
  };

  const resetManualForm = () => {
    setManualTitle("");
    setManualVersion("1");
    setManualLanguage("English");
    setSelectedPdf(null);
  };

  const handleUploadManual = async () => {
    if (uploadingManual) return;

    if (!manualTitle.trim()) {
      Alert.alert("Required", "Please enter the manual title.");
      return;
    }

    if (!selectedPdf) {
      Alert.alert("Required", "Please select a PDF manual.");
      return;
    }

    try {
      setUploadingManual(true);

      // 1. Generate signed Cloudinary upload details.
      const uploadDetails = await generateManualUploadSignature(product._id);

      // 2. Upload the PDF to Cloudinary.
      const cloudinaryResult = await uploadManualToCloudinary(
        selectedPdf,
        uploadDetails,
      );

      // 3. Save manual metadata in MongoDB.
      const manualData = {
        title: manualTitle.trim(),
        public_id: cloudinaryResult.public_id,
        secure_url: cloudinaryResult.secure_url,
      };

      if (manualVersion.trim()) {
        manualData.version = manualVersion.trim();
      }

      if (manualLanguage.trim()) {
        manualData.language = manualLanguage.trim();
      }

      await saveManualMetadata(product._id, manualData);

      // 4. Close form and refresh manuals.
      setUploadModalVisible(false);
      resetManualForm();

      await fetchManuals();

      Alert.alert("Success", "Product manual uploaded and saved successfully.");
    } catch (error) {
      console.error("Manual upload error:", error);

      Alert.alert(
        "Upload failed",
        error.response?.data?.message ||
          error.message ||
          "Unable to upload manual. Please try again.",
      );
    } finally {
      setUploadingManual(false);
    }
  };

  const renderManual = (manual) => {
    const status = statusStyles[manual.status] || {
      background: "bg-gray-100",
      text: "text-gray-600",
      icon: "help-circle-outline",
    };

    return (
      <View
        key={manual._id}
        className="mb-3 rounded-2xl border border-gray-100 bg-white p-4"
      >
        <View className="flex-row items-start">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-red-50">
            <Ionicons name="document-text-outline" size={25} color="#DC2626" />
          </View>

          <View className="ml-3 flex-1">
            <Text className="text-base font-bold text-gray-900">
              {manual.title}
            </Text>

            <Text numberOfLines={2} className="mt-1 text-xs text-gray-500">
              {manual.fileName || "PDF manual"}
            </Text>
          </View>
        </View>

        <View className="mt-4 flex-row flex-wrap gap-2">
          <View
            className={`flex-row items-center rounded-full px-3 py-1.5 ${status.background}`}
          >
            <Ionicons
              name={status.icon}
              size={14}
              color={
                manual.status === "completed"
                  ? "#15803D"
                  : manual.status === "failed"
                    ? "#B91C1C"
                    : manual.status === "processing"
                      ? "#B45309"
                      : "#1D4ED8"
              }
            />

            <Text className={`ml-1 text-xs font-semibold ${status.text}`}>
              {manual.status || "Unknown"}
            </Text>
          </View>

          {manual.version ? (
            <View className="rounded-full bg-gray-100 px-3 py-1.5">
              <Text className="text-xs text-gray-600">
                Version {manual.version}
              </Text>
            </View>
          ) : null}

          {manual.language ? (
            <View className="rounded-full bg-gray-100 px-3 py-1.5">
              <Text className="text-xs text-gray-600">{manual.language}</Text>
            </View>
          ) : null}
        </View>

        <View className="mt-3 flex-row justify-between">
          <Text className="text-xs text-gray-400">
            {formatDate(manual.createdAt)}
          </Text>

          <Text className="text-xs text-gray-400">
            {formatFileSize(manual.fileSize)}
          </Text>
        </View>

        <ManualProgress
          progressData={manualProgress[manual._id]}
          manual={manual}
        />

        <TouchableOpacity
          onPress={() => openManual(manual)}
          className="mt-4 flex-row items-center justify-center rounded-xl border border-blue-100 bg-blue-50 py-3"
        >
          <Ionicons name="document-outline" size={17} color="#2563EB" />

          <Text className="ml-2 font-semibold text-blue-700">
            Open Manual PDF
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (!product) {
    return (
      <AdminMenuLayout title="Product Details" navigation={navigation}>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-base text-gray-600">
            Product information was not provided.
          </Text>
        </View>
      </AdminMenuLayout>
    );
  }

  const specifications = product.specifications
    ? Object.entries(product.specifications)
    : [];

  return (
    <AdminMenuLayout title="Product Details" navigation={navigation}>
      <ScrollView
        className="flex-1 bg-gray-50"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View className="p-4">
          {/* Product Overview */}
          <View className="mb-4 overflow-hidden rounded-2xl border border-gray-100 bg-white">
            {product.image?.url ? (
              <Image
                source={{ uri: product.image.url }}
                className="h-64 w-full bg-gray-100"
                resizeMode="contain"
              />
            ) : (
              <View className="h-48 items-center justify-center bg-gray-100">
                <Ionicons name="cube-outline" size={60} color="#9CA3AF" />
                <Text className="mt-2 text-gray-400">No product image</Text>
              </View>
            )}

            <View className="p-4">
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 text-xl font-bold text-gray-900">
                  {product.name}
                </Text>

                <View
                  className={`ml-2 rounded-full px-3 py-1 ${
                    product.isActive ? "bg-green-50" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      product.isActive ? "text-green-700" : "text-gray-600"
                    }`}
                  >
                    {product.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>

              <Text className="mt-2 text-sm text-gray-500">
                {product.brand} · {product.modelNumber}
              </Text>

              <View className="mt-3 self-start rounded-lg bg-blue-50 px-3 py-2">
                <Text className="text-xs font-semibold text-blue-700">
                  {product.category}
                </Text>
              </View>
            </View>
          </View>

          {/* Product Information */}
          <View className="mb-4 rounded-2xl border border-gray-100 bg-white p-4">
            <SectionTitle title="Product Information" />

            <DetailRow label="Product Name" value={product.name} />

            <DetailRow label="Brand" value={product.brand} />

            <DetailRow label="Model Number" value={product.modelNumber} />

            <DetailRow label="Category" value={product.category} />

            <DetailRow
              label="Created At"
              value={formatDate(product.createdAt)}
            />

            <View className="pt-3">
              <Text className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Description
              </Text>

              <Text className="mt-2 text-sm leading-6 text-gray-700">
                {product.description || "No description provided."}
              </Text>
            </View>
          </View>

          {/* Features */}
          <View className="mb-4 rounded-2xl border border-gray-100 bg-white p-4">
            <SectionTitle
              title="Features"
              subtitle={`${product.features?.length || 0} features`}
            />

            {product.features?.length ? (
              product.features.map((feature, index) => (
                <View
                  key={`${index}-${feature}`}
                  className="mb-3 flex-row items-start"
                >
                  <Ionicons name="checkmark-circle" size={18} color="#16A34A" />

                  <Text className="ml-2 flex-1 text-sm text-gray-700">
                    {feature}
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-sm text-gray-400">No features added.</Text>
            )}
          </View>

          {/* Specifications */}
          <View className="mb-4 rounded-2xl border border-gray-100 bg-white p-4">
            <SectionTitle
              title="Specifications"
              subtitle={`${specifications.length} specifications`}
            />

            {specifications.length ? (
              specifications.map(([key, value]) => (
                <DetailRow key={key} label={key} value={String(value)} />
              ))
            ) : (
              <Text className="text-sm text-gray-400">
                No specifications added.
              </Text>
            )}
          </View>

          {/* Manuals */}
          <View className="mb-6">
            <SectionTitle
              title="Product Manuals"
              subtitle="All manuals associated with this product"
            />

            <TouchableOpacity
              onPress={() => setUploadModalVisible(true)}
              className="mb-4 flex-row items-center justify-center rounded-xl bg-blue-900 py-3.5"
            >
              <Ionicons name="cloud-upload-outline" size={20} color="white" />

              <Text className="ml-2 font-bold text-white">
                Upload New Manual
              </Text>
            </TouchableOpacity>

            {loading ? (
              <View className="items-center rounded-2xl bg-white py-10">
                <ActivityIndicator size="large" color="#2563EB" />
                <Text className="mt-3 text-sm text-gray-500">
                  Loading manuals...
                </Text>
              </View>
            ) : manuals.length > 0 ? (
              manuals.map(renderManual)
            ) : (
              <View className="items-center rounded-2xl border border-gray-100 bg-white py-10">
                <Ionicons
                  name="document-text-outline"
                  size={42}
                  color="#9CA3AF"
                />

                <Text className="mt-3 font-semibold text-gray-700">
                  No manuals found
                </Text>

                <Text className="mt-1 px-5 text-center text-sm text-gray-400">
                  No manuals have been uploaded for this product yet.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      <Modal
        visible={uploadModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!uploadingManual) {
            setUploadModalVisible(false);
          }
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="flex-1 justify-end bg-black/50"
        >
          <View className="rounded-t-3xl bg-white px-5 pb-8 pt-5">
            {/* Modal Header */}
            <View className="mb-5 flex-row items-center justify-between">
              <View>
                <Text className="text-xl font-bold text-gray-900">
                  Upload Product Manual
                </Text>

                <Text className="mt-1 text-sm text-gray-500">
                  {product.name}
                </Text>
              </View>

              <TouchableOpacity
                disabled={uploadingManual}
                onPress={() => setUploadModalVisible(false)}
                className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
              >
                <Ionicons name="close" size={22} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Manual Title */}
              <Text className="mb-2 text-sm font-semibold text-gray-700">
                Manual Title *
              </Text>

              <TextInput
                value={manualTitle}
                onChangeText={setManualTitle}
                placeholder="Enter manual title"
                placeholderTextColor="#9CA3AF"
                className="mb-4 h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-800"
              />

              {/* Version */}
              <Text className="mb-2 text-sm font-semibold text-gray-700">
                Version
              </Text>

              <TextInput
                value={manualVersion}
                onChangeText={setManualVersion}
                placeholder="e.g. 1.0"
                placeholderTextColor="#9CA3AF"
                className="mb-4 h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-800"
              />

              {/* Language */}
              <Text className="mb-2 text-sm font-semibold text-gray-700">
                Language
              </Text>

              <TextInput
                value={manualLanguage}
                onChangeText={setManualLanguage}
                placeholder="e.g. English"
                placeholderTextColor="#9CA3AF"
                className="mb-4 h-12 rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-800"
              />

              {/* PDF Selection */}
              <Text className="mb-2 text-sm font-semibold text-gray-700">
                PDF Manual *
              </Text>

              <TouchableOpacity
                onPress={choosePdf}
                disabled={uploadingManual}
                className="mb-5 flex-row items-center rounded-xl border border-dashed border-blue-300 bg-blue-50 p-4"
              >
                <View className="h-12 w-12 items-center justify-center rounded-xl bg-white">
                  <Ionicons
                    name="document-text-outline"
                    size={27}
                    color="#2563EB"
                  />
                </View>

                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-gray-800">
                    {selectedPdf ? selectedPdf.name : "Choose PDF document"}
                  </Text>

                  <Text className="mt-1 text-xs text-gray-500">
                    {selectedPdf?.size
                      ? `${(selectedPdf.size / (1024 * 1024)).toFixed(2)} MB`
                      : "Select a PDF from your device"}
                  </Text>
                </View>

                <Ionicons
                  name="folder-open-outline"
                  size={22}
                  color="#2563EB"
                />
              </TouchableOpacity>

              {/* Upload Button */}
              <TouchableOpacity
                onPress={handleUploadManual}
                disabled={uploadingManual}
                className={`h-14 flex-row items-center justify-center rounded-xl ${
                  uploadingManual ? "bg-blue-400" : "bg-blue-900"
                }`}
              >
                {uploadingManual ? (
                  <>
                    <ActivityIndicator color="white" />

                    <Text className="ml-2 font-bold text-white">
                      Uploading Manual...
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={20}
                      color="white"
                    />

                    <Text className="ml-2 font-bold text-white">
                      Upload Manual
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AdminMenuLayout>
  );
}
