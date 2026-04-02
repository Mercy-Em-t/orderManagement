const express = require('express');
const router = express.Router();
const { shops } = require('../db/store');

// GET /shops  — List all shops
router.get('/', (req, res) => {
  const { category } = req.query;
  let result = shops.map(({ id, name, contact, category }) => ({ id, name, contact, category }));
  if (category) result = result.filter((s) => s.category.toLowerCase() === category.toLowerCase());
  return res.json({ total: result.length, shops: result });
});

// GET /shops/:id  — Get single shop details
router.get('/:id', (req, res) => {
  const shop = shops.find((s) => s.id === req.params.id);
  if (!shop) return res.status(404).json({ error: `Shop ${req.params.id} not found` });
  return res.json(shop);
});

// GET /shops/:id/catalogue  — Get a shop's product catalogue
router.get('/:id/catalogue', (req, res) => {
  const shop = shops.find((s) => s.id === req.params.id);
  if (!shop) return res.status(404).json({ error: `Shop ${req.params.id} not found` });

  let catalogue = shop.catalogue;
  const { available } = req.query;
  if (available !== undefined) {
    const flag = available === 'true';
    catalogue = catalogue.filter((p) => p.available === flag);
  }

  return res.json({ shopId: shop.id, shopName: shop.name, catalogue });
});

module.exports = router;
