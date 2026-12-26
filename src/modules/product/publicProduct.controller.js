
import { getAllPublicProductsService } from "./publicProduct.service.js";

export const getAllPublicProducts = async (req, res) => {
  try {
    const result = await getAllPublicProductsService(req.query);

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get public products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};
