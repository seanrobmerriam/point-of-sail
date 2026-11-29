BEGIN;

INSERT INTO locations (id, name, is_demo) VALUES ('demo', 'Demo register', 1)
ON CONFLICT DO NOTHING;

-- Every insert is guarded by the existing location's demo flag.
WITH seed (id, name, display_order) AS (VALUES
  ('coffee', 'Coffee', 1), ('tea', 'Tea & Refreshers', 2), ('bakery', 'Bakery', 3), ('food', 'Food', 4)
)
INSERT INTO categories (location_id, id, name, display_order)
SELECT locations.id, seed.* FROM locations CROSS JOIN seed
WHERE locations.id = 'demo' AND locations.is_demo
ON CONFLICT DO NOTHING;

WITH seed (id, category_id, name, price_cents, display_order) AS (VALUES
  ('drip-coffee', 'coffee', 'Drip Coffee', 350, 1),
  ('iced-latte', 'coffee', 'Iced Latte', 525, 2),
  ('butter-croissant', 'bakery', 'Butter Croissant', 425, 3),
  ('breakfast-sandwich', 'food', 'Breakfast Sandwich', 850, 4),
  ('cold-brew', 'coffee', 'Cold Brew', 475, 5),
  ('iced-matcha', 'tea', 'Iced Matcha', 575, 6),
  ('blueberry-muffin', 'bakery', 'Blueberry Muffin', 400, 7),
  ('turkey-panini', 'food', 'Turkey Panini', 1095, 8),
  ('cappuccino', 'coffee', 'Cappuccino', 475, 9),
  ('flat-white', 'coffee', 'Flat White', 500, 10),
  ('mocha', 'coffee', 'Mocha', 550, 11),
  ('chai-latte', 'tea', 'Chai Latte', 525, 12),
  ('earl-grey', 'tea', 'Earl Grey', 325, 13),
  ('hibiscus-iced-tea', 'tea', 'Hibiscus Iced Tea', 425, 14),
  ('lemonade', 'tea', 'Lemonade', 450, 15),
  ('sparkling-water', 'tea', 'Sparkling Water', 275, 16),
  ('cinnamon-roll', 'bakery', 'Cinnamon Roll', 495, 17),
  ('almond-croissant', 'bakery', 'Almond Croissant', 550, 18),
  ('chocolate-chip-cookie', 'bakery', 'Chocolate Chip Cookie', 325, 19),
  ('banana-bread', 'bakery', 'Banana Bread', 425, 20),
  ('avocado-toast', 'food', 'Avocado Toast', 925, 21),
  ('ham-and-cheese-toastie', 'food', 'Ham & Cheese Toastie', 975, 22),
  ('greek-yogurt-parfait', 'food', 'Greek Yogurt Parfait', 675, 23),
  ('garden-salad', 'food', 'Garden Salad', 895, 24)
)
INSERT INTO products (location_id, id, category_id, name, price_cents, display_order)
SELECT locations.id, seed.* FROM locations CROSS JOIN seed
WHERE locations.id = 'demo' AND locations.is_demo
ON CONFLICT DO NOTHING;

INSERT INTO operators (id, email)
SELECT '25a0207c-cbd7-4157-bbd2-fff8772c8a10', 'operator@example.invalid'
FROM locations WHERE id = 'demo' AND is_demo
ON CONFLICT DO NOTHING;

INSERT INTO location_operators (location_id, operator_id, role)
SELECT locations.id, operators.id, 'cashier'
FROM locations CROSS JOIN operators
WHERE locations.id = 'demo' AND locations.is_demo AND operators.id = '25a0207c-cbd7-4157-bbd2-fff8772c8a10'
  AND operators.email = 'operator@example.invalid'
ON CONFLICT DO NOTHING;

INSERT INTO orders (location_id, id, operator_id, status, completed_at)
SELECT location_id, 'de04a7ab-d26f-43da-8874-476b9aca3dd8', operator_id, 'completed', unixepoch()
FROM location_operators JOIN locations ON locations.id = location_operators.location_id
WHERE location_id = 'demo' AND locations.is_demo AND operator_id = '25a0207c-cbd7-4157-bbd2-fff8772c8a10'
ON CONFLICT DO NOTHING;

WITH seed (product_id, quantity) AS (VALUES
  ('drip-coffee', 82), ('iced-latte', 67), ('butter-croissant', 54), ('breakfast-sandwich', 39),
  ('cold-brew', 32), ('iced-matcha', 24), ('blueberry-muffin', 18), ('turkey-panini', 13),
  ('cappuccino', 75), ('flat-white', 35), ('mocha', 28), ('chai-latte', 62),
  ('earl-grey', 11), ('hibiscus-iced-tea', 22), ('lemonade', 26), ('sparkling-water', 9),
  ('cinnamon-roll', 48), ('almond-croissant', 34), ('chocolate-chip-cookie', 29), ('banana-bread', 16),
  ('avocado-toast', 44), ('ham-and-cheese-toastie', 31), ('greek-yogurt-parfait', 20), ('garden-salad', 12)
)
INSERT INTO order_lines (location_id, order_id, product_id, quantity, unit_price_cents)
SELECT orders.location_id, orders.id, products.id, seed.quantity, products.price_cents
FROM orders
JOIN locations ON locations.id = orders.location_id
JOIN products ON products.location_id = orders.location_id
JOIN seed ON seed.product_id = products.id
WHERE orders.location_id = 'demo' AND locations.is_demo AND orders.id = 'de04a7ab-d26f-43da-8874-476b9aca3dd8'
ON CONFLICT DO NOTHING;

COMMIT;
