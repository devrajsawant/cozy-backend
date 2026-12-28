"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("orders", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      address_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "addresses",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      order_number: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      subtotal: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      shipping_fee: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      discount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      total: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      order_status: {
        type: Sequelize.ENUM(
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
      },

      payment_status: {
        type: Sequelize.ENUM(
          "pending",
          "paid",
          "failed",
          "refunded"
        ),
        allowNull: false,
        defaultValue: "pending",
      },

      payment_method: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      shipping_address: {
        type: Sequelize.JSONB,
        allowNull: false,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex("orders", ["user_id"]);
    await queryInterface.addIndex("orders", ["order_status"]);
    await queryInterface.addIndex("orders", ["payment_status"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("orders");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_orders_order_status";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_orders_payment_status";'
    );
  },
};