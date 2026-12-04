import api from "./api";
import { UploadType } from "expo-file-system";

// Generate a signed Cloudinary upload signature
export const generateManualUploadSignature = async (productId) => {
  const response = await api.get(`/manuals/${productId}/upload-signature`);

  return response.data.upload;
};

// Save uploaded manual metadata in MongoDB
export const saveManualMetadata = async (productId, manualData) => {
  const response = await api.post(`/manuals/${productId}`, manualData);

  return response.data;
};

// Upload the PDF directly to Cloudinary
export const uploadManualToCloudinary = async (
  selectedFile,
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

  if (!selectedFile?.file) {
    throw new Error("Please select a PDF.");
  }

  const uploadUrl =
    `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`;

  const parameters = {
    api_key: String(apiKey),
    timestamp: String(timestamp),
    folder,
    public_id: publicId,
    signature,
  };

  const response = await selectedFile.file.upload(uploadUrl, {
    httpMethod: "POST",
    uploadType: UploadType.MULTIPART,
    fieldName: "file",
    mimeType: "application/pdf",
    parameters,

    onProgress: ({ bytesSent, totalBytes }) => {
      if (totalBytes) {
        console.log(
          `PDF upload: ${Math.round(
            (bytesSent / totalBytes) * 100
          )}%`
        );
      }
    },
  });

  const result = JSON.parse(response.body);

  if (response.status < 200 || response.status >= 300) {
    console.error("Cloudinary error:", result);

    throw new Error(
      result.error?.message || "PDF upload failed."
    );
  }

  return {
    public_id: result.public_id,
    secure_url: result.secure_url,
    bytes: result.bytes,
    format: result.format,
    original_filename: result.original_filename,
  };
};

export const getManualProcessingStatus = async (manualId) => {
  const response = await api.get(
    `/manuals/${manualId}/status`
  );

  return response.data;
};