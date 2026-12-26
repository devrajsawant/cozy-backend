
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const ProductVariant = sequelize.define(
  "ProductVariant",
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

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    barcode: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    attributes: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },

    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    compareAtPrice: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "compare_at_price",
      validate: {
        min: 0,
      },
    },

    weightGrams: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: "weight_grams",
      validate: {
        min: 0,
      },
    },

    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    tableName: "product_variants",
    timestamps: true,
    underscored: true,
  }
);

export default ProductVariant;
