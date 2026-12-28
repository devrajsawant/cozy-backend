
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const OrderItem = sequelize.define(
  "OrderItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "order_id",
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "product_id",
    },
    productVariantId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "product_variant_id",
    },
    productName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "product_name",
    },
    variantName: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "variant_name",
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    unitPrice: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "unit_price",
      validate: { min: 0 },
    },
    totalPrice: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "total_price",
      validate: { min: 0 },
    },
  },
  {
    tableName: "order_items",
    timestamps: true,
    underscored: true,
  }
);

export default OrderItem;
