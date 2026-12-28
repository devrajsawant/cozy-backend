
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const Address = sequelize.define(
  "Address",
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

    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "full_name",
    },

    phone: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },

    addressLine1: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "address_line_1",
    },

    addressLine2: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "address_line_2",
    },

    landmark: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    pincode: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: {
        is: /^[0-9]{6}$/,
      },
    },

    addressType: {
      type: DataTypes.ENUM("home", "work", "other"),
      allowNull: false,
      defaultValue: "home",
      field: "address_type",
    },

    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_default",
    },
  },
  {
    tableName: "addresses",
    timestamps: true,
    underscored: true,
  }
);

export default Address;
