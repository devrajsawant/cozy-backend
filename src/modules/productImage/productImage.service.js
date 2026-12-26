
import Product from "../../database/models/product.js";
import ProductVariant from "../../database/models/productVariant.js";
import ProductImage from "../../database/models/productImage.js";
import uploadToCloudinary from "../../utils/cloudinaryUpload.js";
import cloudinary from "../../config/cloudinary.js";
import { Op } from "sequelize";

// Upload product image
export const uploadProductImageService = async (
  productId,
  file,
  data = {}
) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const { variantId, altText, sortOrder, isPrimary } = data;

  if (variantId) {
    const variant = await ProductVariant.findOne({
      where: { id: variantId, productId },
    });

    if (!variant) {
      throw new Error("Variant not found for this product");
    }
  }

  if (!file) {
    throw new Error("Image file is required");
  }

  const uploadedImage = await uploadToCloudinary(file.buffer);

  try {
    if (isPrimary === true || isPrimary === "true") {
      await ProductImage.update(
        { isPrimary: false },
        {
          where: {
            productId,
            ...(variantId ? { variantId } : { variantId: null }),
          },
        }
      );
    }

    const image = await ProductImage.create({
      productId,
      variantId: variantId || null,
      storageKey: uploadedImage.publicId,
      url: uploadedImage.url,
      altText,
      sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
      isPrimary: isPrimary === true || isPrimary === "true",
    });

    return image;
  } catch (error) {
    // Remove uploaded file if database operation fails
    await cloudinary.uploader.destroy(uploadedImage.publicId);
    throw error;
  }
};

// Get all images for a product
export const getProductImagesService = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return await ProductImage.findAll({
    where: { productId },
    order: [
      ["sortOrder", "ASC"],
      ["createdAt", "ASC"],
    ],
  });
};

// Update image details
export const updateProductImageService = async (
  productId,
  imageId,
  data
) => {
  const image = await ProductImage.findOne({
    where: { id: imageId, productId },
  });

  if (!image) {
    throw new Error("Image not found");
  }

  const { altText, sortOrder, isPrimary } = data;

  const updates = {};

  if (altText !== undefined) updates.altText = altText;

  if (sortOrder !== undefined) {
    const parsedSortOrder = Number(sortOrder);

    if (!Number.isInteger(parsedSortOrder) || parsedSortOrder < 0) {
      throw new Error("Sort order must be a non-negative integer");
    }

    updates.sortOrder = parsedSortOrder;
  }

  if (isPrimary !== undefined) {
    if (typeof isPrimary !== "boolean") {
      throw new Error("isPrimary must be a boolean");
    }

    if (isPrimary) {
      await ProductImage.update(
        { isPrimary: false },
        {
          where: {
            productId,
            variantId: image.variantId,
            id: { [Op.ne]: imageId },
          },
        }
      );
    }

    updates.isPrimary = isPrimary;
  }

  await image.update(updates);

  return image;
};

// Delete image
export const deleteProductImageService = async (productId, imageId) => {
  const image = await ProductImage.findOne({
    where: { id: imageId, productId },
  });

  if (!image) {
    throw new Error("Image not found");
  }

  if (image.storageKey) {
    await cloudinary.uploader.destroy(image.storageKey);
  }

  await image.destroy();

  return image;
};
