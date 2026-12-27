
import {
  getWishlistService,
  addToWishlistService,
  removeFromWishlistService,
  clearWishlistService,
} from "./wishlist.service.js";

export const getWishlist = async (req, res) => {
  try {
    const wishlist = await getWishlistService(req.user.id);

    return res.status(200).json({
      success: true,
      data: wishlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const wishlist = await addToWishlistService(
      req.user.id,
      productId
    );

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist.",
      data: wishlist,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const wishlist = await removeFromWishlistService(
      req.user.id,
      req.params.itemId
    );

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist.",
      data: wishlist,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const clearWishlist = async (req, res) => {
  try {
    const result = await clearWishlistService(req.user.id);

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
