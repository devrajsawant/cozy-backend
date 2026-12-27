
import {
  getCartService,
  addToCartService,
  updateCartItemService,
  removeCartItemService,
  clearCartService,
} from "./cart.service.js";

export const getCart = async (req, res) => {
  try {
    const cart = await getCartService(req.user.id);

    return res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productVariantId, quantity } = req.body;

    const cart = await addToCartService(
      req.user.id,
      productVariantId,
      quantity ?? 1
    );

    return res.status(200).json({
      success: true,
      message: "Product added to cart.",
      data: cart,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    const cart = await updateCartItemService(
      req.user.id,
      req.params.itemId,
      quantity
    );

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated.",
      data: cart,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const cart = await removeCartItemService(
      req.user.id,
      req.params.itemId
    );

    return res.status(200).json({
      success: true,
      message: "Product removed from cart.",
      data: cart,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    const result = await clearCartService(req.user.id);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
