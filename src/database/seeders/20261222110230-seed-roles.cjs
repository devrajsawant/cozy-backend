
"use strict";

const { randomUUID } = require("crypto");

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert("roles", [
      {
        id: randomUUID(),
        name: "customer",
        description: "Regular store customer",
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "admin",
        description: "Store administrator",
        created_at: now,
        updated_at: now,
      },
      {
        id: randomUUID(),
        name: "super_admin",
        description: "Platform administrator",
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("roles", {
      name: ["customer", "admin", "super_admin"],
    });
  },
};
