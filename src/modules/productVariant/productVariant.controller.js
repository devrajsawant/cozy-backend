
import {
  createVariantService,
  getAllVariantsService,
  getVariantByIdService,
  updateVariantService,
} from "./productVariant.service.js";

// Create variant
export const createVariant = async (req, res) => {
  try {
    const variant = await createVariantService(
      req.params.productId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Product variant created successfully",
      data: variant,
    });
  } catch (error) {
    console.error("Create variant error:", error);

    const statusCode =
      error.message === "Product not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create product variant",
    });
  }
};

// Get all variants
export const getAllVariants = async (req, res) => {
  try {
    const variants = await getAllVariantsService(req.params.productId);

    return res.status(200).json({
      success: true,
      message: "Product variants fetched successfully",
      data: variants,
    });
  } catch (error) {
    console.error("Get variants error:", error);

    const statusCode =
      error.message === "Product not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to fetch product variants",
    });
  }
};

// Get variant by ID
export const getVariantById = async (req, res) => {
  try {
    const variant = await getVariantByIdService(
      req.params.productId,
      req.params.variantId
    );

    return res.status(200).json({
      success: true,
      message: "Product variant fetched successfully",
      data: variant,
    });
  } catch (error) {
    console.error("Get variant error:", error);

    const statusCode =
      error.message === "Variant not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to fetch product variant",
    });
  }
};

// Update variant
export const updateVariant = async (req, res) => {
  try {
    const variant = await updateVariantService(
      req.params.productId,
      req.params.variantId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Product variant updated successfully",
      data: variant,
    });
  } catch (error) {
    console.error("Update variant error:", error);

    const statusCode =
      error.message === "Variant not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update product variant",
    });
  }
};
