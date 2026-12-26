
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("product_variants", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      sku: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      barcode: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      attributes: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
      },

      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      compare_at_price: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      weight_grams: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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

    await queryInterface.addConstraint("product_variants", {
      fields: ["price"],
      type: "check",
      name: "product_variants_price_non_negative",
      where: {
        price: {
          [Sequelize.Op.gte]: 0,
        },
      },
    });

    await queryInterface.addConstraint("product_variants", {
      fields: ["quantity"],
      type: "check",
      name: "product_variants_quantity_non_negative",
      where: {
        quantity: {
          [Sequelize.Op.gte]: 0,
        },
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("product_variants");
  },
};
