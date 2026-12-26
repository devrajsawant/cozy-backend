
import Product from "../../database/models/product.js";
import Category from "../../database/models/category.js";
import ProductVariant from "../../database/models/productVariant.js";
import ProductImage from "../../database/models/productImage.js";

export const createProductService = async (data) => {
  const {
    name,
    description,
    categoryId,
    ingredients,
    howToUse,
    status = "draft",
    isFeatured = false,
  } = data;

  // Validate required fields
  if (!name || !name.trim()) {
    throw new Error("Product name is required");
  }

  if (!categoryId) {
    throw new Error("Category is required");
  }

  // Validate category
  const category = await Category.findByPk(categoryId);

  if (!category) {
    throw new Error("Category not found");
  }

  if (!category.isActive) {
    throw new Error("Cannot create product under an inactive category");
  }

  // Generate slug
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!slug) {
    throw new Error("Invalid product name");
  }

  // Check duplicate slug
  const existingProduct = await Product.findOne({
    where: { slug },
  });

  if (existingProduct) {
    throw new Error("Product with this name already exists");
  }

  // Validate status
  const allowedStatuses = ["draft", "published", "archived"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid product status");
  }

  const product = await Product.create({
    name: name.trim(),
    slug,
    description,
    categoryId,
    ingredients,
    howToUse,
    status,
    isFeatured,
    publishedAt: status === "published" ? new Date() : null,
  });

  return product;
};

export const getProductsService = async () => {
  const products = await Product.findAll({
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "name", "slug"],
      },
      {
        model: ProductVariant,
        as: "variants",
      },
      {
        model: ProductImage,
        as: "images",
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return products;
};

export const getProductByIdService = async (productId) => {
  const product = await Product.findByPk(productId, {
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "name", "slug"],
      },
      {
        model: ProductVariant,
        as: "variants",
      },
      {
        model: ProductImage,
        as: "images",
      },
    ],
  });

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

export const updateProductService = async (productId, data) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  const {
    name,
    description,
    categoryId,
    ingredients,
    howToUse,
    status,
    isFeatured,
  } = data;

  const updates = {};

  // Validate and update name + slug
  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      throw new Error("Product name cannot be empty");
    }

    const trimmedName = name.trim();

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      throw new Error("Invalid product name");
    }

    const existingProduct = await Product.findOne({
      where: { slug },
    });

    if (existingProduct && existingProduct.id !== productId) {
      throw new Error("Product with this name already exists");
    }

    updates.name = trimmedName;
    updates.slug = slug;
  }

  // Validate category
  if (categoryId !== undefined) {
    const category = await Category.findByPk(categoryId);

    if (!category) {
      throw new Error("Category not found");
    }

    if (!category.isActive) {
      throw new Error("Cannot assign product to an inactive category");
    }

    updates.categoryId = categoryId;
  }

  if (description !== undefined) updates.description = description;
  if (ingredients !== undefined) updates.ingredients = ingredients;
  if (howToUse !== undefined) updates.howToUse = howToUse;

  // Validate status
  if (status !== undefined) {
    const allowedStatuses = ["draft", "published", "archived"];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid product status");
    }

    updates.status = status;

    if (status === "published" && !product.publishedAt) {
      updates.publishedAt = new Date();
    }
  }

  if (isFeatured !== undefined) {
    if (typeof isFeatured !== "boolean") {
      throw new Error("isFeatured must be a boolean");
    }

    updates.isFeatured = isFeatured;
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No valid fields provided for update");
  }

  await product.update(updates);

  return product;
};

// Archive product
export const archiveProductService = async (productId) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  if (product.status === "archived") {
    throw new Error("Product is already archived");
  }

  await product.update({
    status: "archived",
  });

  return product;
};
