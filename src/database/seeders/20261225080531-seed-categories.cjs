"use strict";
const { randomUUID } = require("crypto");

module.exports = {
  async up(queryInterface) {
    const categories = [
      {
        name: "Perfumes",
        slug: "perfumes",
        sort_order: 1,
      },
      {
        name: "Hair Care",
        slug: "hair-care",
        sort_order: 2,
      },
      {
        name: "Skin Care",
        slug: "skin-care",
        sort_order: 3,
      },
      {
        name: "Bathing",
        slug: "bathing",
        sort_order: 4,
      },
      {
        name: "Scented Candles",
        slug: "scented-candles",
        sort_order: 5,
      },
    ];

    const now = new Date();

    await queryInterface.bulkInsert(
      "categories",
      categories.map((category) => ({
        id: randomUUID(),
        ...category,
        parent_id: null,
        description: null,
        image_url: null,
        is_active: true,
        created_at: now,
        updated_at: now,
      })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("categories", {
      slug: [
        "perfumes",
        "hair-care",
        "skin-care",
        "bathing",
        "scented-candles",
      ],
    });
  },
};
