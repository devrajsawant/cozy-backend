import Cart from "../../database/models/cart.js";
import CartItem from "../../database/models/cartItem.js";
import Product from "../../database/models/product.js";
import ProductVariant from "../../database/models/productVariant.js";

const getOrCreateCart = async (userId) => {
  const [cart] = await Cart.findOrCreate({
    where: { userId },
  });

  return cart;
};

// Get user's cart
export const getCartService = async (userId) => {
  const cart = await getOrCreateCart(userId);

  const items = await CartItem.findAll({
    where: { cartId: cart.id },
    include: [
      {
        model: ProductVariant,
        as: "productVariant",
        include: [
          {
            model: Product,
            as: "product",
          },
        ],
      },
    ],
  });

  let subtotal = 0;

  const cartItems = items.map((item) => {
    const variant = item.productVariant;

    let availability = "available";
    let message = null;

    if (!variant || !variant.isActive) {
      availability = "unavailable";
      message = "This product is no longer available.";
    } else if (variant.quantity === 0) {
      availability = "out_of_stock";
      message = "This product is currently out of stock.";
    } else if (item.quantity > variant.quantity) {
      availability = "limited_stock";
      message = `Only ${variant.quantity} items available.`;
    }

    const price = variant?.price ?? 0;

    if (availability === "available") {
      subtotal += price * item.quantity;
    }

    return {
      id: item.id,
      quantity: item.quantity,
      price,
      total: price * item.quantity,
      availability,
      message,
      productVariant: variant,
    };
  });

  return {
    cartId: cart.id,
    items: cartItems,
    subtotal,
    totalItems: cartItems.reduce((total, item) => total + item.quantity, 0),
  };
};

// Add item to cart
export const addToCartService = async (
  userId,
  productVariantId,
  quantity = 1,
) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer.");
  }

  const variant = await ProductVariant.findByPk(productVariantId);

  if (!variant || !variant.isActive) {
    throw new Error("Product variant is unavailable.");
  }

  if (variant.quantity === 0) {
    throw new Error("Product is out of stock.");
  }

  const cart = await getOrCreateCart(userId);

  const existingItem = await CartItem.findOne({
    where: {
      cartId: cart.id,
      productVariantId,
    },
  });

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > variant.quantity) {
    throw new Error(`Only ${variant.quantity} items available in stock.`);
  }

  if (existingItem) {
    await existingItem.update({ quantity: newQuantity });
  } else {
    await CartItem.create({
      cartId: cart.id,
      productVariantId,
      quantity,
    });
  }

  return getCartService(userId);
};

// Update cart item quantity
export const updateCartItemService = async (userId, itemId, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer.");
  }

  const cart = await getOrCreateCart(userId);

  const item = await CartItem.findOne({
    where: {
      id: itemId,
      cartId: cart.id,
    },
  });

  if (!item) {
    throw new Error("Cart item not found.");
  }

  const variant = await ProductVariant.findByPk(item.productVariantId);

  if (!variant || !variant.isActive) {
    throw new Error("Product variant is unavailable.");
  }

  if (quantity > variant.quantity) {
    throw new Error(`Only ${variant.quantity} items available in stock.`);
  }

  await item.update({ quantity });

  return getCartService(userId);
};

// Remove cart item
export const removeCartItemService = async (userId, itemId) => {
  const cart = await getOrCreateCart(userId);

  const item = await CartItem.findOne({
    where: {
      id: itemId,
      cartId: cart.id,
    },
  });

  if (!item) {
    throw new Error("Cart item not found.");
  }

  await item.destroy();

  return getCartService(userId);
};

// Clear cart
export const clearCartService = async (userId) => {
  const cart = await getOrCreateCart(userId);

  await CartItem.destroy({
    where: { cartId: cart.id },
  });

  return {
    message: "Cart cleared successfully.",
  };
};
