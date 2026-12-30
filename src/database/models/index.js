import User from "./user.js";
import Role from "./roles.js";
import Category from "./category.js";
import Product from "./product.js";
import ProductImage from "./productImage.js";
import ProductVariant from "./productVariant.js";
import Cart from "./cart.js";
import CartItem from "./cartItem.js";
import Wishlist from "./wishlist.js";
import WishlistItem from "./wishlistItem.js";
import Address from "./address.js";
import Order from "./order.js";
import OrderItem from "./orderItem.js";
import UserSession from "./userSession.js";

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

// User - Cart
User.hasOne(Cart, {
  foreignKey: "userId",
  as: "cart",
});

Cart.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Cart - CartItem
Cart.hasMany(CartItem, {
  foreignKey: "cartId",
  as: "items",
  onDelete: "CASCADE",
});

CartItem.belongsTo(Cart, {
  foreignKey: "cartId",
  as: "cart",
});

// ProductVariant - CartItem
ProductVariant.hasMany(CartItem, {
  foreignKey: "productVariantId",
  as: "cartItems",
});

CartItem.belongsTo(ProductVariant, {
  foreignKey: "productVariantId",
  as: "productVariant",
});

// User - Wishlist
User.hasOne(Wishlist, {
  foreignKey: "userId",
  as: "wishlist",
});

Wishlist.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Wishlist - WishlistItem
Wishlist.hasMany(WishlistItem, {
  foreignKey: "wishlistId",
  as: "items",
  onDelete: "CASCADE",
});

WishlistItem.belongsTo(Wishlist, {
  foreignKey: "wishlistId",
  as: "wishlist",
});

// Product - WishlistItem
Product.hasMany(WishlistItem, {
  foreignKey: "productId",
  as: "wishlistItems",
});

WishlistItem.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// User - Address
User.hasMany(Address, {
  foreignKey: "userId",
  as: "addresses",
  onDelete: "CASCADE",
});

Address.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// User - Order
User.hasMany(Order, {
  foreignKey: "userId",
  as: "orders",
});

Order.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// Address - Order
Address.hasMany(Order, {
  foreignKey: "addressId",
  as: "orders",
});

Order.belongsTo(Address, {
  foreignKey: "addressId",
  as: "address",
});

// Order - OrderItem
Order.hasMany(OrderItem, {
  foreignKey: "orderId",
  as: "items",
  onDelete: "CASCADE",
});

OrderItem.belongsTo(Order, {
  foreignKey: "orderId",
  as: "order",
});

// Product - OrderItem
Product.hasMany(OrderItem, {
  foreignKey: "productId",
  as: "orderItems",
});

OrderItem.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// ProductVariant - OrderItem
ProductVariant.hasMany(OrderItem, {
  foreignKey: "productVariantId",
  as: "orderItems",
});

OrderItem.belongsTo(ProductVariant, {
  foreignKey: "productVariantId",
  as: "productVariant",
});

// User - UserSession
User.hasMany(UserSession, {
  foreignKey: "user_id",
  as: "sessions",
  onDelete: "CASCADE",
});

UserSession.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

const models = {
  User,
  Role,
  Category,
  Cart,
  CartItem,
  Wishlist,
  WishlistItem,
  Address,
  Order,
  OrderItem,
  UserSession
};

export default models;

export { User, Role };
