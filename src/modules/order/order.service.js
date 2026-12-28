
import { randomBytes } from "crypto";

import sequelize from "../../config/db.js";
import { Op } from "sequelize";

import Cart from "../../database/models/cart.js"
import CartItem from "../../database/models/cartItem.js"
import ProductVariant from "../../database/models/productVariant.js"
import Address from "../../database/models/address.js"
import Order from "../../database/models/order.js"
import OrderItem from "../../database/models/orderItem.js"
import User from "../../database/models/user.js";


export const createOrderService = async (userId, addressId) => {
  if (!addressId) {
    const error = new Error("Delivery address is required");
    error.statusCode = 400;
    throw error;
  }

  const transaction = await sequelize.transaction();

  try {
    const address = await Address.findOne({
      where: { id: addressId, userId },
      transaction,
    });

    if (!address) {
      const error = new Error("Invalid delivery address");
      error.statusCode = 404;
      throw error;
    }

    const cart = await Cart.findOne({
      where: { userId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!cart) {
      const error = new Error("Cart is empty");
      error.statusCode = 400;
      throw error;
    }

    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      transaction,
    });

    if (!cartItems.length) {
      const error = new Error("Cart is empty");
      error.statusCode = 400;
      throw error;
    }

    let subtotal = 0;
    const orderItems = [];

    // Sort IDs to reduce deadlock risk when locking multiple variants.
    const sortedItems = [...cartItems].sort((a, b) =>
      a.productVariantId.localeCompare(b.productVariantId)
    );

    for (const item of sortedItems) {
      const variant = await ProductVariant.findByPk(
        item.productVariantId,
        {
          transaction,
          lock: transaction.LOCK.UPDATE,
        }
      );

      if (!variant || !variant.isActive) {
        const error = new Error(
          "One or more products are unavailable"
        );
        error.statusCode = 400;
        throw error;
      }

      if (variant.quantity < item.quantity) {
        const error = new Error(
          `Insufficient stock for ${variant.title}`
        );
        error.statusCode = 400;
        throw error;
      }

      const product = await variant.getProduct({ transaction });

      if (!product || product.status !== "published") {
        const error = new Error(
          `Product ${variant.title} is unavailable`
        );
        error.statusCode = 400;
        throw error;
      }

      const totalPrice = variant.price * item.quantity;

      subtotal += totalPrice;

      orderItems.push({
        productId: product.id,
        productVariantId: variant.id,
        productName: product.name,
        variantName: variant.title,
        sku: variant.sku,
        quantity: item.quantity,
        unitPrice: variant.price,
        totalPrice,
      });

      await variant.decrement("quantity", {
        by: item.quantity,
        transaction,
      });
    }

    const shippingFee = 0;
    const discount = 0;
    const total = subtotal + shippingFee - discount;

    const orderNumber = `COZY-${Date.now()}-${randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const order = await Order.create(
      {
        userId,
        addressId,
        orderNumber,
        subtotal,
        shippingFee,
        discount,
        total,
        orderStatus: "pending",
        paymentStatus: "pending",
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          landmark: address.landmark,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          addressType: address.addressType,
        },
      },
      { transaction }
    );

    await OrderItem.bulkCreate(
      orderItems.map((item) => ({
        ...item,
        orderId: order.id,
      })),
      { transaction }
    );

    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction,
    });

    await transaction.commit();

    return getOrderByIdService(userId, order.id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getOrdersService = async (userId) => {
  return Order.findAll({
    where: { userId },
    include: [
      {
        model: OrderItem,
        as: "items",
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

export const getOrderByIdService = async (userId, orderId) => {
  const order = await Order.findOne({
    where: {
      id: orderId,
      userId,
    },
    include: [
      {
        model: OrderItem,
        as: "items",
      },
    ],
  });

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  return order;
};

export const buyNowService = async (
  userId,
  productVariantId,
  quantity,
  addressId
) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    const error = new Error("Quantity must be a positive integer");
    error.statusCode = 400;
    throw error;
  }

  if (!addressId || !productVariantId) {
    const error = new Error("Product variant and address are required");
    error.statusCode = 400;
    throw error;
  }

  const transaction = await sequelize.transaction();

  try {
    // Validate address
    const address = await Address.findOne({
      where: { id: addressId, userId },
      transaction,
    });

    if (!address) {
      const error = new Error("Invalid delivery address");
      error.statusCode = 404;
      throw error;
    }

    // Lock variant to prevent concurrent overselling
    const variant = await ProductVariant.findByPk(productVariantId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!variant || !variant.isActive) {
      const error = new Error("Product variant is unavailable");
      error.statusCode = 404;
      throw error;
    }

    if (variant.quantity < quantity) {
      const error = new Error("Insufficient stock");
      error.statusCode = 400;
      throw error;
    }

    const product = await variant.getProduct({ transaction });

    if (!product ||  product.status !== "published") {
      const error = new Error("Product is unavailable");
      error.statusCode = 400;
      throw error;
    }

    const subtotal = variant.price * quantity;
    const shippingFee = 0;
    const discount = 0;
    const total = subtotal + shippingFee - discount;

    const orderNumber = `COZY-${Date.now()}-${randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    // Create order
    const order = await Order.create(
      {
        userId,
        addressId,
        orderNumber,
        subtotal,
        shippingFee,
        discount,
        total,
        orderStatus: "pending",
        paymentStatus: "pending",
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          landmark: address.landmark,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          addressType: address.addressType,
        },
      },
      { transaction }
    );

    // Create order item
    await OrderItem.create(
      {
        orderId: order.id,
        productId: product.id,
        productVariantId: variant.id,
        productName: product.name,
        variantName: variant.title,
        sku: variant.sku,
        quantity,
        unitPrice: variant.price,
        totalPrice: subtotal,
      },
      { transaction }
    );

    // Deduct inventory
    await variant.decrement("quantity", {
      by: quantity,
      transaction,
    });

    await transaction.commit();

    return getOrderByIdService(userId, order.id);
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    throw error;
  }
};


export const cancelOrderService = async (userId, orderId) => {
  const transaction = await sequelize.transaction();

  try {
    // 1. Find and lock the order
    const order = await Order.findOne({
      where: {
        id: orderId,
        userId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    // 2. Validate order status
    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      const error = new Error("This order cannot be cancelled");
      error.statusCode = 400;
      throw error;
    }

    // 3. Fetch order items separately
    const items = await OrderItem.findAll({
      where: {
        orderId: order.id,
      },
      transaction,
    });

    // 4. Sort items to reduce deadlock risk
    const sortedItems = [...items].sort((a, b) =>
      (a.productVariantId || "").localeCompare(
        b.productVariantId || ""
      )
    );

    // 5. Restore stock
    for (const item of sortedItems) {
      if (!item.productVariantId) continue;

      const variant = await ProductVariant.findByPk(
        item.productVariantId,
        {
          transaction,
          lock: transaction.LOCK.UPDATE,
        }
      );

      if (variant) {
        await variant.increment("quantity", {
          by: item.quantity,
          transaction,
        });
      }
    }

    // 6. Update order status
    await order.update(
      {
        orderStatus: "cancelled",
      },
      { transaction }
    );

    // 7. Commit transaction
    await transaction.commit();

    return await getOrderByIdService(userId, orderId);
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    throw error;
  }
};

//admin order management
export const getAllOrdersService = async ({
  page = 1,
  limit = 10,
  orderStatus,
  paymentStatus,
  search,
  sort = "newest",
}) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));
  const offset = (currentPage - 1) * pageSize;

  const where = {};

  if (orderStatus) {
    where.orderStatus = orderStatus;
  }

  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
  }

  if (search?.trim()) {
    where.orderNumber = {
      [Op.iLike]: `%${search.trim()}%`,
    };
  }

  const sortOrder = sort === "oldest" ? "ASC" : "DESC";

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: [
      {
        model: OrderItem,
        as: "items",
      },
    ],
    limit: pageSize,
    offset,
    order: [
      ["createdAt", sortOrder],
      ["id", "ASC"],
    ],
    distinct: true,
  });

  return {
    orders: rows,
    pagination: {
      totalOrders: count,
      currentPage,
      totalPages: Math.ceil(count / pageSize),
      pageSize,
    },
  };
};

export const getAdminOrderByIdService = async (orderId) => {
  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: "items",
      },
      {
        model: User,
        as: "user",
        attributes: ["id", "first_name", "last_name", "email", "phone"],
      },
    ],
  });

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  return order;
};
