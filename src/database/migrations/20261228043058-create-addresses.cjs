
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("addresses", {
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
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      full_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      phone: {
        type: Sequelize.STRING(15),
        allowNull: false,
      },

      address_line_1: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      address_line_2: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      landmark: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      city: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      state: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      pincode: {
        type: Sequelize.STRING(10),
        allowNull: false,
      },

      address_type: {
        type: Sequelize.ENUM("home", "work", "other"),
        allowNull: false,
        defaultValue: "home",
      },

      is_default: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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

    await queryInterface.addIndex("addresses", ["user_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("addresses");

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_addresses_address_type";'
    );
  },
};
