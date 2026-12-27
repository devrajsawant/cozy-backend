"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("cart_items", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      cart_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "carts",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      product_variant_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "product_variants",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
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

    await queryInterface.addConstraint("cart_items", {
      fields: ["cart_id", "product_variant_id"],
      type: "unique",
      name: "unique_cart_product_variant",
    });

    await queryInterface.addConstraint("cart_items", {
      fields: ["quantity"],
      type: "check",
      where: {
        quantity: {
          [Sequelize.Op.gt]: 0,
        },
      },
      name: "cart_item_quantity_positive",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("cart_items");
  },
};