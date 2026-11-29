CREATE TABLE locations (
  id text PRIMARY KEY NOT NULL,
  name text NOT NULL,
  is_demo integer NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1))
);

CREATE TABLE operators (
  id text PRIMARY KEY NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE location_operators (
  location_id text NOT NULL REFERENCES locations(id),
  operator_id text NOT NULL REFERENCES operators(id),
  role text NOT NULL CHECK (role IN ('cashier', 'manager')),
  PRIMARY KEY (location_id, operator_id)
);

CREATE TABLE categories (
  location_id text NOT NULL REFERENCES locations(id),
  id text NOT NULL,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (location_id, id)
);

CREATE TABLE products (
  location_id text NOT NULL,
  id text NOT NULL,
  category_id text NOT NULL,
  name text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  display_order integer NOT NULL DEFAULT 0,
  active integer NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  PRIMARY KEY (location_id, id),
  FOREIGN KEY (location_id, category_id) REFERENCES categories(location_id, id)
);

CREATE TABLE tax_settings (
  location_id text PRIMARY KEY NOT NULL REFERENCES locations(id),
  rate_basis_points integer NOT NULL CHECK (rate_basis_points BETWEEN 0 AND 10000)
);

CREATE TABLE orders (
  location_id text NOT NULL,
  id text NOT NULL,
  operator_id text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'cancelled')),
  created_at integer NOT NULL DEFAULT (unixepoch()),
  completed_at integer,
  PRIMARY KEY (location_id, id),
  FOREIGN KEY (location_id, operator_id) REFERENCES location_operators(location_id, operator_id),
  CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);

CREATE UNIQUE INDEX one_draft_per_operator ON orders (location_id, operator_id)
  WHERE status = 'draft';

CREATE INDEX completed_orders_by_location ON orders (location_id, completed_at)
  WHERE status = 'completed';

CREATE TABLE order_lines (
  location_id text NOT NULL,
  order_id text NOT NULL,
  product_id text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (location_id, order_id, product_id),
  FOREIGN KEY (location_id, order_id) REFERENCES orders(location_id, id),
  FOREIGN KEY (location_id, product_id) REFERENCES products(location_id, id)
);
