import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";

import AdminMenuLayout from "../../components/AdminMenuLayout";

import {
  getAllProducts,
  generateProductImageSignature,
  uploadProductImageToCloudinary,
  createProduct,
} from "../../services/productService";

const initialForm = {
  name: "",
  brand: "",
  modelNumber: "",
  category: "",
  description: "",
  features: "",
  specifications: "",
};

export default function ManageProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedImage, setSelectedImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const data = await getAllProducts();
      setProducts(data || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Unable to load products.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [fetchProducts]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddProductModal = () => {
    setForm(initialForm);
    setSelectedImage(null);
    setModalVisible(true);
  };

  const closeAddProductModal = () => {
    if (submitting) return;
    setModalVisible(false);
  };

  const chooseProductImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow gallery access to select a product image.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setSelectedImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to open the image gallery.");
    }
  };

  const parseFeatures = (value) => {
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const parseSpecifications = (value) => {
    const specifications = {};

    const lines = value.split("\n");

    for (const line of lines) {
      const separatorIndex = line.indexOf(":");

      if (separatorIndex === -1) continue;

      const key = line.slice(0, separatorIndex).trim();
      const specificationValue = line.slice(separatorIndex + 1).trim();

      if (key && specificationValue) {
        specifications[key] = specificationValue;
      }
    }

    return specifications;
  };

  const validateForm = () => {
    const requiredFields = [
      ["name", "Product name"],
      ["brand", "Brand"],
      ["modelNumber", "Model number"],
      ["category", "Category"],
      ["description", "Description"],
    ];

    for (const [field, label] of requiredFields) {
      if (!form[field].trim()) {
        Alert.alert("Required field", `Please enter ${label}.`);
        return false;
      }
    }

    return true;
  };

  const handleCreateProduct = async () => {
    if (submitting) return;
    if (!validateForm()) return;

    try {
      setSubmitting(true);

      let image = undefined;

      // Upload the image first, if one was selected.
      if (selectedImage) {
        const uploadDetails = await generateProductImageSignature();

        image = await uploadProductImageToCloudinary(
          selectedImage,
          uploadDetails,
        );
      }

      const productData = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        modelNumber: form.modelNumber.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        features: parseFeatures(form.features),
        specifications: parseSpecifications(form.specifications),
      };

      if (image) {
        productData.image = image;
      }

      await createProduct(productData);

      Alert.alert("Success", "Product created successfully.");

      setModalVisible(false);
      setForm(initialForm);
      setSelectedImage(null);

      await fetchProducts();
    } catch (error) {
      Alert.alert(
        "Unable to create product",
        error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderInput = (label, field, placeholder, multiline = false) => (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-semibold text-gray-700">{label}</Text>

      <TextInput
        value={form[field]}
        onChangeText={(value) => updateField(field, value)}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        className={`rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-800 ${
          multiline ? "min-h-24 py-3" : "h-12"
        }`}
      />
    </View>
  );

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate("AdminProductDetails", {
          product: item,
        })
      }
      className="mb-3 flex-row rounded-2xl border border-gray-100 bg-white p-3"
    >
      <View className="h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
        {item.image?.url ? (
          <Image
            source={{ uri: item.image.url }}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <Ionicons name="cube-outline" size={32} color="#9CA3AF" />
        )}
      </View>

      <View className="ml-3 flex-1 justify-center">
        <Text className="text-base font-bold text-gray-900">{item.name}</Text>

        <Text className="mt-1 text-sm text-gray-500">
          {item.brand} · {item.modelNumber}
        </Text>

        <View className="mt-2 flex-row items-center">
          <View
            className={`rounded-full px-2.5 py-1 ${
              item.isActive ? "bg-green-50" : "bg-gray-100"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                item.isActive ? "text-green-700" : "text-gray-600"
              }`}
            >
              {item.isActive ? "Active" : "Inactive"}
            </Text>
          </View>

          <Text className="ml-2 text-xs text-gray-400">{item.category}</Text>
        </View>
      </View>

      <View className="justify-center">
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );

  return (
    <AdminMenuLayout title="Manage Products" navigation={navigation}>
      <View className="flex-1 bg-gray-50 px-4 pt-4">
        <View className="mb-5 flex-row items-center justify-between">
          <View>
            <Text className="text-xl font-bold text-gray-900">Products</Text>
            <Text className="mt-1 text-sm text-gray-500">
              {products.length} registered products
            </Text>
          </View>

          <TouchableOpacity
            onPress={openAddProductModal}
            className="flex-row items-center rounded-xl bg-blue-600 px-4 py-3"
          >
            <Ionicons name="add" size={20} color="white" />
            <Text className="ml-1 font-semibold text-white">Add Product</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#2563EB" />
            <Text className="mt-3 text-gray-500">Loading products...</Text>
          </View>
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item._id}
            renderItem={renderProduct}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
              />
            }
            ListEmptyComponent={
              <View className="items-center justify-center py-16">
                <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
                <Text className="mt-3 text-base font-semibold text-gray-700">
                  No products found
                </Text>
                <Text className="mt-1 text-sm text-gray-500">
                  Add your first product to get started.
                </Text>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>

      {/* Add Product Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={closeAddProductModal}
      >
        <KeyboardAvoidingView
          className="flex-1 bg-white"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View className="flex-row items-center justify-between border-b border-gray-100 px-5 py-4">
            <Text className="text-xl font-bold text-gray-900">
              Add New Product
            </Text>

            <TouchableOpacity
              onPress={closeAddProductModal}
              disabled={submitting}
              className="h-10 w-10 items-center justify-center rounded-full bg-gray-100"
            >
              <Ionicons name="close" size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 px-5 pt-5"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Product Image */}
            <Text className="mb-2 text-sm font-semibold text-gray-700">
              Product Image
            </Text>

            <TouchableOpacity
              onPress={chooseProductImage}
              className="mb-5 h-44 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gray-300 bg-gray-50"
            >
              {selectedImage ? (
                <Image
                  source={{ uri: selectedImage.uri }}
                  className="h-full w-full"
                  resizeMode="contain"
                />
              ) : (
                <>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={38}
                    color="#6B7280"
                  />
                  <Text className="mt-2 font-semibold text-gray-700">
                    Select Product Image
                  </Text>
                  <Text className="mt-1 text-xs text-gray-400">
                    Choose an image from your gallery
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {renderInput("Product Name *", "name", "Enter product name")}
            {renderInput("Brand *", "brand", "Enter brand name")}
            {renderInput("Model Number *", "modelNumber", "Enter model number")}
            {renderInput("Category *", "category", "e.g. washing_machine")}
            {renderInput(
              "Description *",
              "description",
              "Enter product description",
              true,
            )}

            {renderInput(
              "Features",
              "features",
              "Enter each feature on a new line",
              true,
            )}

            <Text className="mb-2 text-xs text-gray-400">
              Example:{"\n"}Inverter motor{"\n"}Energy efficient{"\n"}Smart
              connectivity
            </Text>

            {renderInput(
              "Specifications",
              "specifications",
              "Enter one specification per line: Key: Value",
              true,
            )}

            <Text className="mb-5 text-xs text-gray-400">
              Example:{"\n"}Capacity: 7 Kg{"\n"}Type: Front Load{"\n"}Energy
              Rating: 5 Star
            </Text>

            <TouchableOpacity
              onPress={handleCreateProduct}
              disabled={submitting}
              className={`mb-10 h-14 flex-row items-center justify-center rounded-xl ${
                submitting ? "bg-blue-400" : "bg-blue-600"
              }`}
            >
              {submitting ? (
                <>
                  <ActivityIndicator color="white" />
                  <Text className="ml-2 font-bold text-white">
                    Creating Product...
                  </Text>
                </>
              ) : (
                <Text className="font-bold text-white">Create Product</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </AdminMenuLayout>
  );
}
