
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const Order = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "user_id",
    },
    addressId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "address_id",
    },
    orderNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      field: "order_number",
    },
    subtotal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0 },
    },
    shippingFee: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: "shipping_fee",
      validate: { min: 0 },
    },
    discount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    total: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0 },
    },
    orderStatus: {
      type: DataTypes.ENUM(
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned"
      ),
      allowNull: false,
      defaultValue: "pending",
      field: "order_status",
    },
    paymentStatus: {
      type: DataTypes.ENUM(
        "pending",
        "paid",
        "failed",
        "refunded"
      ),
      allowNull: false,
      defaultValue: "pending",
      field: "payment_status",
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "payment_method",
    },
    shippingAddress: {
      type: DataTypes.JSONB,
      allowNull: false,
      field: "shipping_address",
    },
  },
  {
    tableName: "orders",
    timestamps: true,
    underscored: true,
  }
);

export default Order;
