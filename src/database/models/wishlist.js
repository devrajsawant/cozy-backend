
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const Wishlist = sequelize.define(
  "Wishlist",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: "user_id",
    },
  },
  {
    tableName: "wishlists",
    timestamps: true,
    underscored: true,
  }
);

export default Wishlist;
