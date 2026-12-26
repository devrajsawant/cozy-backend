"use strict";

const bcrypt = require("bcrypt");
const { randomUUID } = require("crypto");

module.exports = {
  async up(queryInterface) {
    const [roles] = await queryInterface.sequelize.query(
      "SELECT id FROM roles WHERE name = 'super_admin' LIMIT 1"
    );

    if (!roles.length) {
      throw new Error("Superadmin role not found");
    }

    const now = new Date();
    const passwordHash = await bcrypt.hash(
      process.env.SUPERADMIN_PASSWORD,
      12
    );

    await queryInterface.bulkInsert("users", [
      {
        id: randomUUID(),
        first_name: "Super",
        last_name: "Admin",
        email: process.env.SUPERADMIN_EMAIL,
        password_hash: passwordHash,
        role_id: roles[0].id,
        status: "active",
        email_verified_at: null,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("users", {
      email: process.env.SUPERADMIN_EMAIL,
    });
  },
};