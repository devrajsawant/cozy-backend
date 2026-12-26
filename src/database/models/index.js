import User from "./user.js";
import Role from "./roles.js";
import Category from "./category.js"
import Product from "./product.js";
import ProductImage from "./productImage.js";
import ProductVariant from "./productVariant.js";

User.belongsTo(Role, {
  foreignKey: "role_id",
  as: "role",
});

Role.hasMany(User, {
  foreignKey: "role_id",
  as: "users",
});

Category.belongsTo(Category, {
  foreignKey: "parentId",
  as: "parent",
});

Category.hasMany(Category, {
  foreignKey: "parentId",
  as: "children",
});

Category.hasMany(Product, {
  foreignKey: "categoryId",
  as: "products",
});

Product.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

Product.hasMany(ProductVariant, {
  foreignKey: "productId",
  as: "variants",
});

ProductVariant.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// Product - ProductImage
Product.hasMany(ProductImage, {
  foreignKey: "productId",
  as: "images",
  onDelete: "CASCADE",
});

ProductImage.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// ProductVariant - ProductImage
ProductVariant.hasMany(ProductImage, {
  foreignKey: "variantId",
  as: "images",
  onDelete: "CASCADE",
});

ProductImage.belongsTo(ProductVariant, {
  foreignKey: "variantId",
  as: "variant",
});

const models = {
  User,
  Role,
  Category
};

export default models;

export { User, Role };
