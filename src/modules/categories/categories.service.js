
import Category from "../../database/models/category.js";

export const createCategoryService = async (data) => {
  const {
    name,
    description,
    parentId,
    imageUrl,
    sortOrder,
  } = data;

  // Generate slug from category name
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Check duplicate slug
  const existingCategory = await Category.findOne({
    where: { slug },
  });

  if (existingCategory) {
    throw new Error("Category already exists");
  }

  // Validate parent category if provided
  if (parentId) {
    const parentCategory = await Category.findByPk(parentId);

    if (!parentCategory) {
      throw new Error("Parent category not found");
    }

    if (!parentCategory.isActive) {
      throw new Error("Parent category is inactive");
    }
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description,
    parentId: parentId || null,
    imageUrl,
    sortOrder: sortOrder ?? 0,
  });

  return category;
};

export const getCategoriesService = async () => {
  const categories = await Category.findAll({
    order: [
      ["sortOrder", "ASC"],
      ["name", "ASC"],
    ],
  });

  return categories;
};

export const updateCategoryService = async (categoryId, data) => {
  const category = await Category.findByPk(categoryId);

  if (!category) {
    throw new Error("Category not found");
  }

  const {
    name,
    description,
    parentId,
    imageUrl,
    sortOrder,
    isActive,
  } = data;

  const updates = {};

  // Update name and slug
  if (name !== undefined) {
    const trimmedName = name.trim();

    if (!trimmedName) {
      throw new Error("Category name cannot be empty");
    }

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const existingCategory = await Category.findOne({
      where: { slug },
    });

    if (existingCategory && existingCategory.id !== categoryId) {
      throw new Error("Category with this name already exists");
    }

    updates.name = trimmedName;
    updates.slug = slug;
  }

  // Update other fields
  if (description !== undefined) updates.description = description;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl;
  if (sortOrder !== undefined) updates.sortOrder = sortOrder;
  if (isActive !== undefined) updates.isActive = isActive;

  // Validate parent category
  if (parentId !== undefined) {
    if (parentId === categoryId) {
      throw new Error("Category cannot be its own parent");
    }

    if (parentId) {
      let currentParent = await Category.findByPk(parentId);

      if (!currentParent) {
        throw new Error("Parent category not found");
      }

      if (!currentParent.isActive) {
        throw new Error("Parent category is inactive");
      }

      // Prevent circular hierarchy
      while (currentParent) {
        if (currentParent.id === categoryId) {
          throw new Error(
            "Circular category hierarchy is not allowed"
          );
        }

        if (!currentParent.parentId) {
          break;
        }

        currentParent = await Category.findByPk(
          currentParent.parentId
        );
      }
    }

    updates.parentId = parentId || null;
  }

  await category.update(updates);

  return category;
};

export const getCategoryByIdService = async (categoryId) => {
  const category = await Category.findByPk(categoryId, {
    include: [
      {
        model: Category,
        as: "children",
      },
    ],
    order: [[{ model: Category, as: "children" }, "sortOrder", "ASC"]],
  });

  if (!category) {
    throw new Error("Category not found");
  }

  return category;
};

export const getPublicCategoriesService = async () => {
  return await Category.findAll({
    where: {
      isActive: true,
      parentId: null,
    },
    attributes: [
      "id",
      "name",
      "slug",
      "description",
      "imageUrl",
      "sortOrder",
    ],
    include: [
      {
        model: Category,
        as: "children",
        attributes: [
          "id",
          "name",
          "slug",
          "description",
          "imageUrl",
          "sortOrder",
        ],
        where: {
          isActive: true,
        },
        required: false,
        separate: true,
        order: [
          ["sortOrder", "ASC"],
          ["name", "ASC"],
        ],
      },
    ],
    order: [
      ["sortOrder", "ASC"],
      ["name", "ASC"],
    ],
  });
};
