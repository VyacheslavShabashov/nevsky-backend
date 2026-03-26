const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// ============ GET ALL PRODUCTS ============
router.get('/', async (req, res) => {
  try {
    const { category, sort, search } = req.query;
    let query = { inStock: true };

    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    let sortObj = {};
    if (sort === 'price') sortObj = { price: 1 };
    else if (sort === 'kcal') sortObj = { 'nutrition.kcal': 1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else sortObj = { isNew: -1, isPopular: -1 };

    const products = await Product.find(query).sort(sortObj);
    res.json({ ok: true, products, count: products.length });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка загрузки товаров' });
  }
});

// ============ GET PRODUCT BY ID ============
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.id });
    if (!product) {
      return res.status(404).json({ ok: false, error: 'Товар не найден' });
    }
    res.json({ ok: true, product });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка загрузки товара' });
  }
});

// ============ SEED PRODUCTS (one-time setup) ============
router.post('/seed', async (req, res) => {
  try {
    const existing = await Product.countDocuments();
    if (existing > 0) {
      return res.json({ ok: true, message: `Already seeded (${existing} products)` });
    }

    const names = ["Батончик Кокос-Маракуйя","Пастила Клубничная","Батончик Шоколад-Орех","Ягодный Микс Премиум","Батончик Протеин+","Пастила Яблочная","Батончик Финик-Кешью","Ягоды Годжи","Батончик Манго-Чиа","Пастила Вишнёвая","Батончик Карамель","Ягодный Смузи","Батончик Матча","Пастила Малиновая","Батончик Лимон","Ягоды Асаи","Батончик Банан","Пастила Абрикосовая","Батончик Миндаль","Ягоды Черника","Батончик Гранола","Пастила Грушевая","Батончик Кэроб","Ягоды Коктейль","Батончик Тыква","Пастила Сливовая","Батончик Арахис","Ягоды Клюква","Батончик Фисташка","Пастила Персиковая"];
    const descs = ["Кокосовая стружка с маракуйей","Натуральная клубника","Тёмный шоколад с фундуком","Смесь лесных ягод","Белок из растений 15г","Сушёное яблоко, мёд","Финик и обжаренный кешью","Суперфуд, антиоксиданты","Манго с семенами чиа","Натуральная вишня","Домашняя карамель","Смузи из 5 ягод","Японский матча латте","Натуральная малина","Цедра сицилийского лимона","Амазонские ягоды","Банан и тёмный шоколад","Спелый абрикос","Миндаль и кокос","Дикая черника","Овсянка, мёд, орехи","Сочная груша","Кэроб заменяет какао","Микс 4 ягод","Тыква и корица","Спелая слива","Арахисовая паста","Северная клюква","Фисташковый крем","Сочный персик"];
    const prices = [189,149,219,299,249,129,199,349,229,139,179,269,239,159,209,379,199,149,259,319,169,139,189,279,219,149,229,289,269,159];
    const kcals = [180,95,210,85,230,78,195,120,175,82,200,150,185,88,170,130,205,90,215,75,190,80,175,140,195,85,225,95,245,88];
    const proteins = [8,1,10,2,15,1,7,4,6,1,9,5,7,1,6,3,11,1,12,2,8,1,6,4,7,1,10,2,13,1];
    const fats = [9,0,12,1,8,0,10,2,7,0,11,6,8,0,7,5,13,0,14,1,6,0,9,3,8,0,12,1,16,0];
    const carbs = [18,22,20,18,15,19,22,25,24,20,17,22,21,21,23,28,16,22,14,16,25,19,20,30,23,21,19,20,12,21];
    const emojis = ["🥥","🍓","🍫","🫐","💪","🍏","🌴","🔴","🥭","🍒","🍬","🧃","🍵","🍇","🍋","🟣","🍌","🍑","🌰","💙","🥣","🍐","🤎","🍹","🎃","🟤","🥜","❤️","💚","🍑"];
    const cats = ["батончик","пастила","батончик","ягоды"];
    const ratings = [4.9,4.8,4.7,4.9,4.6,4.5,4.8,4.7,4.6,4.5,4.4,4.8,4.3,4.6,4.5,4.7,4.4,4.3,4.8,4.6,4.5,4.3,4.4,4.7,4.5,4.2,4.6,4.5,4.9,4.4];

    const products = names.map((name, i) => ({
      productId: `p${i + 1}`,
      name,
      description: descs[i],
      emoji: emojis[i],
      price: prices[i],
      category: cats[i % 4],
      nutrition: { kcal: kcals[i], protein: proteins[i], fat: fats[i], carbs: carbs[i] },
      rating: ratings[i],
      isNew: i < 5,
      isPopular: i >= 5 && i < 10
    }));

    await Product.insertMany(products);
    res.json({ ok: true, message: `Seeded ${products.length} products` });
  } catch (error) {
    res.status(500).json({ ok: false, error: 'Ошибка сидирования' });
  }
});

module.exports = router;
