import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import { getAllActiveProducts } from "../services/productService";

const getCategoryIcon = (category) => {
  const value = category.toLowerCase();

  if (value.includes("washing")) return "🧺";
  if (value.includes("refrigerator") || value.includes("fridge")) return "🧊";
  if (value.includes("air conditioner") || value.includes("ac")) return "❄️";
  if (value.includes("television") || value.includes("tv")) return "📺";

  return "📦";
};

export default function CategoriesScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const products = await getAllActiveProducts();

      // Extract unique category names
      const uniqueCategories = [
        ...new Set(
          products
            .map((product) => product.category?.trim())
            .filter(Boolean)
        ),
      ];

      setCategories(uniqueCategories);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load product categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="text-slate-500 mt-3">
          Loading categories...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 px-6">
        <Text className="text-red-600 text-center mb-4">
          {error}
        </Text>

        <TouchableOpacity
          onPress={fetchCategories}
          className="bg-teal-600 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">
            Try Again
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <View className="px-6 pt-14 pb-5">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text className="text-teal-700 font-semibold">
            ← Back
          </Text>
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-slate-900 mt-5">
          Product Categories
        </Text>

        <Text className="text-slate-500 mt-2">
          Select a category to explore available products.
        </Text>
      </View>

      {/* Category List */}
      {categories.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-slate-500 text-center">
            No product categories available yet.
          </Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 30 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("Products", {
                  category: item,
                })
              }
              className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 flex-row items-center"
            >
              <View className="bg-teal-50 rounded-2xl w-16 h-16 items-center justify-center">
                <Text className="text-3xl">
                  {getCategoryIcon(item)}
                </Text>
              </View>

              <View className="flex-1 ml-4">
                <Text className="text-lg font-bold text-slate-900 capitalize">
                  {item.split("_").join(" ")}
                </Text>

                <Text className="text-slate-500 text-sm mt-1">
                  Explore products
                </Text>
              </View>

              <Text className="text-teal-700 text-xl">›</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}