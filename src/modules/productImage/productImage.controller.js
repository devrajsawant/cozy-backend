
import {
  uploadProductImageService,
  getProductImagesService,
  updateProductImageService,
  deleteProductImageService,
} from "./productImage.service.js";

// Upload product image
export const uploadProductImage = async (req, res) => {
  try {
    const image = await uploadProductImageService(
      req.params.productId,
      req.file,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Product image uploaded successfully",
      data: image,
    });
  } catch (error) {
    console.error("Upload product image error:", error);

    const statusCode = error.message.includes("not found") ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to upload product image",
    });
  }
};

// Get all product images
export const getProductImages = async (req, res) => {
  try {
    const images = await getProductImagesService(req.params.productId);

    return res.status(200).json({
      success: true,
      message: "Product images fetched successfully",
      data: images,
    });
  } catch (error) {
    console.error("Get product images error:", error);

    const statusCode =
      error.message === "Product not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to fetch product images",
    });
  }
};

// Update product image
export const updateProductImage = async (req, res) => {
  try {
    const image = await updateProductImageService(
      req.params.productId,
      req.params.imageId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Product image updated successfully",
      data: image,
    });
  } catch (error) {
    console.error("Update product image error:", error);

    const statusCode =
      error.message === "Image not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update product image",
    });
  }
};

// Delete product image
export const deleteProductImage = async (req, res) => {
  try {
    await deleteProductImageService(
      req.params.productId,
      req.params.imageId
    );

    return res.status(200).json({
      success: true,
      message: "Product image deleted successfully",
    });
  } catch (error) {
    console.error("Delete product image error:", error);

    const statusCode =
      error.message === "Image not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to delete product image",
    });
  }
};
