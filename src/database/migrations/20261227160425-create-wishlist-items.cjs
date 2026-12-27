
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("wishlist_items", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      wishlist_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "wishlists",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "products",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addConstraint("wishlist_items", {
      fields: ["wishlist_id", "product_id"],
      type: "unique",
      name: "unique_wishlist_product",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("wishlist_items");
  },
};
