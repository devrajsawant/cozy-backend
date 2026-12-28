
import {
  createOrderService,
  getOrdersService,
  getOrderByIdService,
  buyNowService,
  cancelOrderService,
  getAdminOrderByIdService,
  getAllOrdersService
} from "./order.service.js";

export const createOrder = async (req, res) => {
  try {
    const order = await createOrderService(
      req.user.id,
      req.body.addressId
    );

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await getOrdersService(req.user.id);

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch orders",
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await getOrderByIdService(
      req.user.id,
      req.params.orderId
    );

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch order",
    });
  }
};

export const buyNow = async (req, res) => {
  try {
    const { productVariantId, quantity, addressId } = req.body;

    const order = await buyNowService(
      req.user.id,
      productVariantId,
      quantity,
      addressId
    );

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Purchase failed",
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const order = await cancelOrderService(
      req.user.id,
      req.params.orderId
    );

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

//Admin order management
export const getAllOrders = async (req, res) => {
  try {
    const result = await getAllOrdersService(req.query);

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: result.orders,
      pagination: result.pagination,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch orders",
    });
  }
};

export const getAdminOrderById = async (req, res) => {
  try {
    const order = await getAdminOrderByIdService(req.params.orderId);

    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch order",
    });
  }
};
