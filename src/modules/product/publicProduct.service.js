
import { Op, fn, col, literal } from "sequelize";

import Product from "../../database/models/product.js";
import Category from "../../database/models/category.js";
import ProductVariant from "../../database/models/productVariant.js";
import ProductImage from "../../database/models/productImage.js";

export const getAllPublicProductsService = async (query) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    sort = "newest",
  } = query;

  const currentPage = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const offset = (currentPage - 1) * pageSize;

  const where = {
    status: "published",
  };

  if (search) {
    where.name = {
      [Op.iLike]: `%${search.trim()}%`,
    };
  }

  const categoryWhere = {
    isActive: true,
  };

  if (category) {
    categoryWhere.slug = category;
  }

  const orderOptions = {
    newest: [["createdAt", "DESC"]],
    price_low: [
      [{ model: ProductVariant, as: "variants" }, "price", "ASC"],
    ],
    price_high: [
      [{ model: ProductVariant, as: "variants" }, "price", "DESC"],
    ],
  };

  const order = orderOptions[sort] || orderOptions.newest;

  const { count, rows } = await Product.findAndCountAll({
    where,
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "name", "slug"],
        where: categoryWhere,
        required: true,
      },
      {
        model: ProductVariant,
        as: "variants",
        where: { isActive: true },
        required: false,
      },
      {
        model: ProductImage,
        as: "images",
        attributes: [
          "id",
          "url",
          "altText",
          "sortOrder",
          "isPrimary",
        ],
      },
    ],
    distinct: true,
    limit: pageSize,
    offset,
    order,
  });

  return {
    products: rows,
    pagination: {
      total: count,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(count / pageSize),
    },
  };
};
