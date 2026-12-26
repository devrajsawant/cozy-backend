
import Product from "../../database/models/product.js";
import ProductVariant from "../../database/models/productVariant.js";

// Shared validation
const validateVariantData = (data, isUpdate = false) => {
  const {
    title,
    sku,
    attributes,
    price,
    compareAtPrice,
    weightGrams,
    quantity,
    isActive,
  } = data;

  if (!isUpdate || title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      throw new Error("Variant title is required");
    }
  }

  if (!isUpdate || sku !== undefined) {
    if (typeof sku !== "string" || !sku.trim()) {
      throw new Error("Variant SKU is required");
    }
  }

  if (!isUpdate || price !== undefined) {
    if (!Number.isInteger(price) || price < 0) {
      throw new Error("Price must be a non-negative integer");
    }
  }

  if (compareAtPrice !== undefined && compareAtPrice !== null) {
    if (!Number.isInteger(compareAtPrice) || compareAtPrice < 0) {
      throw new Error("Compare-at price must be a non-negative integer");
    }
  }

  if (weightGrams !== undefined && weightGrams !== null) {
    if (!Number.isInteger(weightGrams) || weightGrams < 0) {
      throw new Error("Weight must be a non-negative integer");
    }
  }

  if (quantity !== undefined) {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error("Quantity must be a non-negative integer");
    }
  }

  if (attributes !== undefined) {
    if (
      typeof attributes !== "object" ||
      attributes === null ||
      Array.isArray(attributes)
    ) {
      throw new Error("Attributes must be a valid object");
    }
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    throw new Error("isActive must be a boolean");
  }
};

// Create variant
export const createVariantService = async (productId, data) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  validateVariantData(data);

  const existingVariant = await ProductVariant.findOne({
    where: { sku: data.sku.trim() },
  });

  if (existingVariant) {
    throw new Error("Variant with this SKU already exists");
  }

  const variant = await ProductVariant.create({
    productId,
    title: data.title.trim(),
    sku: data.sku.trim(),
    barcode: data.barcode,
    attributes: data.attributes ?? {},
    price: data.price,
    compareAtPrice: data.compareAtPrice,
    weightGrams: data.weightGrams,
    quantity: data.quantity ?? 0,
    isActive: data.isActive ?? true,
  });

  return variant;
};

// Get all variants for a product
export const getAllVariantsService = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return await ProductVariant.findAll({
    where: { productId },
    order: [["createdAt", "DESC"]],
  });
};

// Get variant by ID
export const getVariantByIdService = async (productId, variantId) => {
  const variant = await ProductVariant.findOne({
    where: {
      id: variantId,
      productId,
    },
  });

  if (!variant) {
    throw new Error("Variant not found");
  }

  return variant;
};

// Update variant
export const updateVariantService = async (
  productId,
  variantId,
  data
) => {
  const variant = await getVariantByIdService(productId, variantId);

  validateVariantData(data, true);

  if (data.sku !== undefined) {
    const existingVariant = await ProductVariant.findOne({
      where: { sku: data.sku.trim() },
    });

    if (existingVariant && existingVariant.id !== variantId) {
      throw new Error("Variant with this SKU already exists");
    }
  }

  const updates = {};

  const allowedFields = [
    "title",
    "sku",
    "barcode",
    "attributes",
    "price",
    "compareAtPrice",
    "weightGrams",
    "quantity",
    "isActive",
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] =
        typeof data[field] === "string"
          ? data[field].trim()
          : data[field];
    }
  }

  await variant.update(updates);

  return variant;
};
