
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const CartItem = sequelize.define(
  "CartItem",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    cartId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "cart_id",
    },
    productVariantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "product_variant_id",
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
        isInt: true,
      },
    },
  },
  {
    tableName: "cart_items",
    timestamps: true,
    underscored: true,
  }
);

export default CartItem;
