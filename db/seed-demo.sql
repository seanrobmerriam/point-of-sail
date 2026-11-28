BEGIN;

INSERT INTO locations (id, name, is_demo) VALUES ('demo', 'Demo register', true)
ON CONFLICT DO NOTHING;

-- Every insert is guarded by the existing location's demo flag.
INSERT INTO categories (location_id, id, name, display_order)
SELECT locations.id, seed.*
FROM locations CROSS JOIN (VALUES
  ('coffee', 'Coffee', 1), ('tea', 'Tea & Refreshers', 2), ('bakery', 'Bakery', 3), ('food', 'Food', 4)
) AS seed (id, name, display_order)
WHERE locations.id = 'demo' AND locations.is_demo
ON CONFLICT DO NOTHING;

INSERT INTO products (location_id, id, category_id, name, price_cents, display_order)
SELECT locations.id, seed.*
FROM locations CROSS JOIN (VALUES
  ('drip-coffee', 'coffee', 'Drip Coffee', 350, 1),
  ('iced-latte', 'coffee', 'Iced Latte', 525, 2),
  ('butter-croissant', 'bakery', 'Butter Croissant', 425, 3),
  ('breakfast-sandwich', 'food', 'Breakfast Sandwich', 850, 4),
  ('cold-brew', 'coffee', 'Cold Brew', 475, 5),
  ('iced-matcha', 'tea', 'Iced Matcha', 575, 6),
  ('blueberry-muffin', 'bakery', 'Blueberry Muffin', 400, 7),
  ('turkey-panini', 'food', 'Turkey Panini', 1095, 8)
) AS seed (id, category_id, name, price_cents, display_order)
WHERE locations.id = 'demo' AND locations.is_demo
ON CONFLICT DO NOTHING;

INSERT INTO operators (id, email)
SELECT '25a0207c-cbd7-4157-bbd2-fff8772c8a10'::uuid, 'operator@example.invalid'
FROM locations WHERE id = 'demo' AND is_demo
ON CONFLICT DO NOTHING;

INSERT INTO location_operators (location_id, operator_id, role)
SELECT locations.id, operators.id, 'cashier'
FROM locations CROSS JOIN operators
WHERE locations.id = 'demo' AND locations.is_demo AND operators.id = '25a0207c-cbd7-4157-bbd2-fff8772c8a10'
  AND operators.email = 'operator@example.invalid'
ON CONFLICT DO NOTHING;

INSERT INTO orders (location_id, id, operator_id, status, completed_at)
SELECT location_id, 'de04a7ab-d26f-43da-8874-476b9aca3dd8', operator_id, 'completed', now()
FROM location_operators JOIN locations ON locations.id = location_operators.location_id
WHERE location_id = 'demo' AND locations.is_demo AND operator_id = '25a0207c-cbd7-4157-bbd2-fff8772c8a10'
ON CONFLICT DO NOTHING;

INSERT INTO order_lines (location_id, order_id, product_id, quantity, unit_price_cents)
SELECT orders.location_id, orders.id, products.id, seed.quantity, products.price_cents
FROM orders
JOIN locations ON locations.id = orders.location_id
JOIN products ON products.location_id = orders.location_id
JOIN (VALUES
  ('drip-coffee', 82), ('iced-latte', 67), ('butter-croissant', 54), ('breakfast-sandwich', 39),
  ('cold-brew', 32), ('iced-matcha', 24), ('blueberry-muffin', 18), ('turkey-panini', 13)
) AS seed (product_id, quantity) ON seed.product_id = products.id
WHERE orders.location_id = 'demo' AND locations.is_demo AND orders.id = 'de04a7ab-d26f-43da-8874-476b9aca3dd8'
ON CONFLICT DO NOTHING;

COMMIT;
