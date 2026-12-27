import Wishlist from "../../database/models/wishlist.js"
import WishlistItem from "../../database/models/wishlistItem.js"
import Product from "../../database/models/product.js"

const getOrCreateWishlist = async (userId) => {
  const [wishlist] = await Wishlist.findOrCreate({
    where: { userId },
  });

  return wishlist;
};

// Get wishlist
export const getWishlistService = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);

  const items = await WishlistItem.findAll({
    where: { wishlistId: wishlist.id },
    include: [
      {
        model: Product,
        as: "product",
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  const wishlistItems = items.map((item) => {
    const product = item.product;

    let availability = "available";
    let message = null;

    if (!product) {
      availability = "unavailable";
      message = "This product is no longer available.";
    } else if (!product.isActive) {
      availability = "unavailable";
      message = "This product is currently unavailable.";
    }

    return {
      id: item.id,
      productId: item.productId,
      availability,
      message,
      product,
    };
  });

  return {
    wishlistId: wishlist.id,
    items: wishlistItems,
    totalItems: wishlistItems.length,
  };
};

// Add product to wishlist
export const addToWishlistService = async (
  userId,
  productId
) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new Error("Product not found.");
  }

  const wishlist = await getOrCreateWishlist(userId);

  const existingItem = await WishlistItem.findOne({
    where: {
      wishlistId: wishlist.id,
      productId,
    },
  });

  if (existingItem) {
    throw new Error("Product already exists in wishlist.");
  }

  await WishlistItem.create({
    wishlistId: wishlist.id,
    productId,
  });

  return getWishlistService(userId);
};

// Remove product from wishlist
export const removeFromWishlistService = async (
  userId,
  itemId
) => {
  const wishlist = await getOrCreateWishlist(userId);

  const item = await WishlistItem.findOne({
    where: {
      id: itemId,
      wishlistId: wishlist.id,
    },
  });

  if (!item) {
    throw new Error("Wishlist item not found.");
  }

  await item.destroy();

  return getWishlistService(userId);
};

// Clear wishlist
export const clearWishlistService = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);

  await WishlistItem.destroy({
    where: {
      wishlistId: wishlist.id,
    },
  });

  return {
    message: "Wishlist cleared successfully.",
  };
};
