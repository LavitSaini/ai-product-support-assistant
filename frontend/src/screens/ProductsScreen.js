import { useEffect, useState } from "react";

import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import { getProductsByCategory } from "../services/productService";

export default function ProductsScreen({ navigation, route }) {
  const { category } = route.params;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProductsByCategory(category);

      setProducts(data);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#0D9488" />

        <Text className="text-slate-500 mt-3">Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 px-6">
        <Text className="text-red-600 text-center mb-4">{error}</Text>

        <TouchableOpacity
          onPress={fetchProducts}
          className="bg-teal-600 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <View className="px-6 pt-14 pb-5">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text className="text-teal-700 font-semibold">← Back</Text>
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-slate-900 mt-5 capitalize">
          {category.split("_").join(" ")}
        </Text>

        <Text className="text-slate-500 mt-2">
          {products.length} products available
        </Text>
      </View>

      {/* Products */}
      {products.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-5xl mb-4">📦</Text>

          <Text className="text-lg font-bold text-slate-900">
            No Products Found
          </Text>

          <Text className="text-slate-500 text-center mt-2">
            There are currently no products available in this category.
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingBottom: 30,
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("ProductDetails", {
                  productId: item._id,
                })
              }
              className="bg-white border border-slate-200 rounded-2xl mb-5 overflow-hidden"
            >
              {/* Product Image */}
              {item.image?.url ? (
                <Image
                  source={{ uri: item.image.url }}
                  className="w-full h-48"
                  resizeMode="contain"
                />
              ) : (
                <View className="h-48 bg-slate-100 items-center justify-center">
                  <Text className="text-5xl">📦</Text>

                  <Text className="text-slate-400 mt-2">
                    No Image Available
                  </Text>
                </View>
              )}

              {/* Product Information */}
              <View className="p-5">
                <Text className="text-xs font-semibold text-teal-700 uppercase">
                  {item.brand}
                </Text>

                <Text className="text-lg font-bold text-slate-900 mt-1">
                  {item.name}
                </Text>

                <Text className="text-sm text-slate-500 mt-2">
                  Model: {item.modelNumber}
                </Text>

                <Text className="text-sm text-slate-600 mt-3" numberOfLines={2}>
                  {item.description}
                </Text>

                <View className="bg-teal-600 rounded-xl py-3 mt-5">
                  <Text className="text-white text-center font-semibold">
                    View Details →
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
