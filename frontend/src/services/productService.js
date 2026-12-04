import api from "./api";

export const getAllActiveProducts = async () => {
  const response = await api.get("/products/active");

  return response.data.products;
};

export const getProductsByCategory = async (category) => {
  const response = await api.get("/products");

  return response.data.products.filter(
    (product) => product.category?.toLowerCase() === category.toLowerCase(),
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

export const getAllProducts = async () => {
  const response = await api.get("/products");

  return response.data.products;
};

// Generate Cloudinary upload signature
export const generateProductImageSignature = async () => {
  const response = await api.get("/products/upload-signature");

  return response.data.upload;
};

export const uploadProductImageToCloudinary = async (
  image,
  uploadDetails
) => {
  const {
    cloudName,
    apiKey,
    timestamp,
    folder,
    publicId,
    signature,
  } = uploadDetails;

  if (!image.base64) {
    throw new Error("Image Base64 data is missing. Please select the image again.");
  }

  const mimeType = image.mimeType || "image/jpeg";

  const formData = new FormData();

  // Send image as a Base64 data URI.
  // This avoids temporary file URI problems in Expo Go.
  formData.append(
    "file",
    `data:${mimeType};base64,${image.base64}`
  );

  formData.append("api_key", String(apiKey));
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    console.error("Cloudinary error:", result);

    throw new Error(
      result.error?.message || "Cloudinary image upload failed."
    );
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};


// Create product in backend
export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);

  return response.data;
};
