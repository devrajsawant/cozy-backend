
"use strict";

const { randomUUID } = require("crypto");

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // Fetch existing categories
    const categories = await queryInterface.sequelize.query(
      `SELECT id, slug FROM categories WHERE slug IN (
        'perfumes',
        'hair-care',
        'skin-care',
        'bathing',
        'scented-candles'
      )`,
      { type: queryInterface.sequelize.QueryTypes.SELECT },
    );

    const categoryMap = Object.fromEntries(
      categories.map((category) => [category.slug, category.id]),
    );

    const requiredCategories = [
      "perfumes",
      "hair-care",
      "skin-care",
      "bathing",
      "scented-candles",
    ];

    for (const slug of requiredCategories) {
      if (!categoryMap[slug]) {
        throw new Error(`Category not found: ${slug}`);
      }
    }

    const productData = [
      {
        category: "perfumes",
        name: "Midnight Oud Perfume",
        slug: "midnight-oud-perfume",
        description: "A rich and captivating fragrance with warm oud, amber and woody notes.",
        ingredients: "Oud, Amber, Musk, Sandalwood, Alcohol",
        how_to_use: "Spray on pulse points such as wrists and neck.",
        is_featured: true,
        variants: [
          { title: "30ml", sku: "COZ-PER-001-30", price: 499, compare_at_price: 699, quantity: 50 },
          { title: "50ml", sku: "COZ-PER-001-50", price: 799, compare_at_price: 999, quantity: 35 },
        ],
      },
      {
        category: "perfumes",
        name: "Rose Blossom Eau De Parfum",
        slug: "rose-blossom-eau-de-parfum",
        description: "A delicate floral fragrance inspired by fresh roses and soft musk.",
        ingredients: "Rose Extract, Jasmine, Musk, Alcohol",
        how_to_use: "Apply a few sprays to pulse points.",
        is_featured: true,
        variants: [
          { title: "30ml", sku: "COZ-PER-002-30", price: 399, compare_at_price: 549, quantity: 45 },
          { title: "50ml", sku: "COZ-PER-002-50", price: 649, compare_at_price: 799, quantity: 30 },
        ],
      },
      {
        category: "hair-care",
        name: "Nourishing Argan Hair Oil",
        slug: "nourishing-argan-hair-oil",
        description: "A nourishing hair oil designed to improve softness and shine.",
        ingredients: "Argan Oil, Coconut Oil, Vitamin E",
        how_to_use: "Apply a small amount to hair and scalp. Massage gently.",
        is_featured: true,
        variants: [
          { title: "100ml", sku: "COZ-HAIR-001-100", price: 249, compare_at_price: 349, quantity: 60 },
          { title: "200ml", sku: "COZ-HAIR-001-200", price: 399, compare_at_price: 499, quantity: 40 },
        ],
      },
      {
        category: "hair-care",
        name: "Herbal Repair Shampoo",
        slug: "herbal-repair-shampoo",
        description: "A gentle cleansing shampoo formulated with herbal extracts.",
        ingredients: "Aloe Vera, Amla Extract, Hibiscus, Glycerin",
        how_to_use: "Apply to wet hair, massage into scalp and rinse thoroughly.",
        is_featured: false,
        variants: [
          { title: "200ml", sku: "COZ-HAIR-002-200", price: 199, compare_at_price: 249, quantity: 70 },
          { title: "400ml", sku: "COZ-HAIR-002-400", price: 349, compare_at_price: 449, quantity: 45 },
        ],
      },
      {
        category: "skin-care",
        name: "Hydrating Vitamin C Face Serum",
        slug: "hydrating-vitamin-c-face-serum",
        description: "A lightweight facial serum formulated to brighten and hydrate skin.",
        ingredients: "Vitamin C, Hyaluronic Acid, Aloe Vera",
        how_to_use: "Apply 2-3 drops to clean skin and gently massage.",
        is_featured: true,
        variants: [
          { title: "15ml", sku: "COZ-SKIN-001-15", price: 299, compare_at_price: 399, quantity: 55 },
          { title: "30ml", sku: "COZ-SKIN-001-30", price: 499, compare_at_price: 649, quantity: 35 },
        ],
      },
      {
        category: "skin-care",
        name: "Daily Moisturizing Face Cream",
        slug: "daily-moisturizing-face-cream",
        description: "A daily moisturizer that helps maintain skin hydration and softness.",
        ingredients: "Shea Butter, Glycerin, Aloe Vera, Vitamin E",
        how_to_use: "Apply evenly to clean face and neck.",
        is_featured: false,
        variants: [
          { title: "50g", sku: "COZ-SKIN-002-50", price: 249, compare_at_price: 329, quantity: 65 },
          { title: "100g", sku: "COZ-SKIN-002-100", price: 399, compare_at_price: 499, quantity: 40 },
        ],
      },
      {
        category: "bathing",
        name: "Lavender Luxury Body Wash",
        slug: "lavender-luxury-body-wash",
        description: "A refreshing body wash with a soothing lavender fragrance.",
        ingredients: "Lavender Extract, Glycerin, Aloe Vera",
        how_to_use: "Apply to wet skin, lather and rinse.",
        is_featured: true,
        variants: [
          { title: "250ml", sku: "COZ-BATH-001-250", price: 199, compare_at_price: 279, quantity: 60 },
          { title: "500ml", sku: "COZ-BATH-001-500", price: 349, compare_at_price: 449, quantity: 40 },
        ],
      },
      {
        category: "bathing",
        name: "Exfoliating Coffee Body Scrub",
        slug: "exfoliating-coffee-body-scrub",
        description: "A coffee-based body scrub designed to exfoliate and smooth skin.",
        ingredients: "Coffee Extract, Sugar, Coconut Oil, Shea Butter",
        how_to_use: "Massage gently onto damp skin and rinse thoroughly.",
        is_featured: false,
        variants: [
          { title: "100g", sku: "COZ-BATH-002-100", price: 249, compare_at_price: 329, quantity: 50 },
          { title: "200g", sku: "COZ-BATH-002-200", price: 399, compare_at_price: 499, quantity: 35 },
        ],
      },
      {
        category: "scented-candles",
        name: "Vanilla Dream Scented Candle",
        slug: "vanilla-dream-scented-candle",
        description: "A warm vanilla scented candle for a relaxing home atmosphere.",
        ingredients: "Soy Wax, Vanilla Fragrance Oil, Cotton Wick",
        how_to_use: "Trim wick before lighting. Never leave a burning candle unattended.",
        is_featured: true,
        variants: [
          { title: "100g", sku: "COZ-CANDLE-001-100", price: 299, compare_at_price: 399, quantity: 45 },
          { title: "200g", sku: "COZ-CANDLE-001-200", price: 499, compare_at_price: 649, quantity: 30 },
        ],
      },
      {
        category: "scented-candles",
        name: "Ocean Breeze Scented Candle",
        slug: "ocean-breeze-scented-candle",
        description: "A fresh ocean-inspired candle with clean aquatic fragrance notes.",
        ingredients: "Soy Wax, Ocean Fragrance Oil, Cotton Wick",
        how_to_use: "Trim wick before lighting. Keep away from flammable objects.",
        is_featured: false,
        variants: [
          { title: "100g", sku: "COZ-CANDLE-002-100", price: 279, compare_at_price: 379, quantity: 40 },
          { title: "200g", sku: "COZ-CANDLE-002-200", price: 479, compare_at_price: 599, quantity: 25 },
        ],
      },
    ];

    const products = [];
    const variants = [];

    for (const item of productData) {
      const productId = randomUUID();

      products.push({
        id: productId,
        category_id: categoryMap[item.category],
        name: item.name,
        slug: item.slug,
        description: item.description,
        ingredients: item.ingredients,
        how_to_use: item.how_to_use,
        status: "published",
        is_featured: item.is_featured,
        published_at: now,
        created_at: now,
        updated_at: now,
      });

      for (const variant of item.variants) {
        variants.push({
          id: randomUUID(),
          product_id: productId,
          title: variant.title,
          sku: variant.sku,
          barcode: null,
          attributes: JSON.stringify({
            size: variant.title,
          }),
          price: variant.price,
          compare_at_price: variant.compare_at_price,
          weight_grams: null,
          quantity: variant.quantity,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    }

    await queryInterface.bulkInsert("products", products);
    await queryInterface.bulkInsert("product_variants", variants);
  },

  async down(queryInterface) {
    const slugs = [
      "midnight-oud-perfume",
      "rose-blossom-eau-de-parfum",
      "nourishing-argan-hair-oil",
      "herbal-repair-shampoo",
      "hydrating-vitamin-c-face-serum",
      "daily-moisturizing-face-cream",
      "lavender-luxury-body-wash",
      "exfoliating-coffee-body-scrub",
      "vanilla-dream-scented-candle",
      "ocean-breeze-scented-candle",
    ];

    const products = await queryInterface.sequelize.query(
      `SELECT id FROM products WHERE slug IN (${slugs.map(() => "?").join(",")})`,
      {
        replacements: slugs,
        type: queryInterface.sequelize.QueryTypes.SELECT,
      },
    );

    const productIds = products.map((product) => product.id);

    if (productIds.length) {
      await queryInterface.bulkDelete("product_variants", {
        product_id: productIds,
      });

      await queryInterface.bulkDelete("products", {
        id: productIds,
      });
    }
  },
};
