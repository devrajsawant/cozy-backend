import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/users.route.js";
import adminRoutes from "./modules/admin/admin.route.js";
import categoryRoutes from "./modules/categories/categories.route.js"
import productRoutes from "./modules/product/product.route.js"
import productVariantRoutes from "./modules/productVariant/productVariant.route.js"
import productImageRoutes from "./modules/productImage/productImage.route.js"
import publicProductRoutes from "./modules/product/publicProduct.route.js"
import publicCategoriesRoutes from "./modules/categories/publicCategories.route.js"
import cartRoutes from "./modules/cart/cart.route.js"
import wishlistRoutes from "./modules/wishlist/wishlist.route.js"
import addressRoutes from "./modules/address/address.route.js"
import orderRoutes from "./modules/order/order.route.js"
import adminOrderRoutes from "./modules/order/adminOrder.route.js"
import cookieParser from "cookie-parser";



const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/auth/v1", authRoutes);

//admin routes
app.use("/users/v1", userRoutes);
app.use("/admin/v1", adminRoutes);
app.use("/categories/v1", categoryRoutes);
app.use("/products/v1", productRoutes);
app.use("/products/v1", productVariantRoutes);
app.use("/products/v1", productImageRoutes);
app.use("/orders/v1", adminOrderRoutes);

// public routes
app.use("/public/products/v1", publicProductRoutes);
app.use("/public/categories/v1", publicCategoriesRoutes);
app.use("/public/cart", cartRoutes);
app.use("/public/wishlist", wishlistRoutes);
app.use("/public/address", addressRoutes);
app.use("/public/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send("Cozy API is running!");
});

export default app;
