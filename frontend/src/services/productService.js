import api from "./api";

export const getAllProducts = async () => {
  const response = await api.get("/products");

  return response.data.products;
};

export const getProductsByCategory = async (category) => {
  const response = await api.get("/products");

  return response.data.products.filter(
    (product) =>
      product.category?.toLowerCase() === category.toLowerCase()
  );
};

export const getSingleProduct = async (productId) => {
  const response = await api.get(`/products/${productId}`);

  return response.data.product;
};

export const getProductManuals = async (productId) => {
  const response = await api.get(`/manuals/product/${productId}`);
  return response.data.manuals;
};

export const getSingleManual = async (manualId) => {
  const response = await api.get(`/manuals/${manualId}`);
  return response.data.manual;
};