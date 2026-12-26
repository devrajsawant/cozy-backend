import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const ProductImage = sequelize.define(
  "ProductImage",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "product_id",
    },

    variantId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "variant_id",
    },

    storageKey: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "storage_key",
    },

    url: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    altText: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "alt_text",
    },

    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: "sort_order",
    },

    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: "is_primary",
    },
  },
  {
    tableName: "product_images",
    timestamps: true,
    underscored: true,
  }
);

export default ProductImage;