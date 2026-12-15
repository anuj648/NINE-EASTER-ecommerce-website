CREATE TABLE IF NOT EXISTS admins(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,email text UNIQUE NOT NULL,password_hash text NOT NULL,role text NOT NULL DEFAULT 'admin');
CREATE TABLE IF NOT EXISTS customers(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,email text UNIQUE NOT NULL,created_at timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS products(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,name text NOT NULL,sku text UNIQUE NOT NULL,stock integer NOT NULL DEFAULT 0 CHECK(stock>=0));
CREATE TABLE IF NOT EXISTS orders(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,customer_id bigint REFERENCES customers(id),total_paise bigint NOT NULL CHECK(total_paise>=0),status text NOT NULL DEFAULT 'pending',payment_status text NOT NULL DEFAULT 'unpaid',created_at timestamptz DEFAULT now());

ALTER TABLE products ADD COLUMN IF NOT EXISTS price_paise integer NOT NULL DEFAULT 0 CHECK(price_paise>=0);
ALTER TABLE products ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Clothing';
ALTER TABLE products ADD COLUMN IF NOT EXISTS collection text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS images text[] NOT NULL DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT false;

ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS catalogue_terms(kind text NOT NULL, parent text NOT NULL DEFAULT '', name text NOT NULL, PRIMARY KEY(kind,parent,name));
CREATE TABLE IF NOT EXISTS catalogue_migrations(name text PRIMARY KEY);
INSERT INTO catalogue_terms SELECT * FROM (VALUES ('category','Clothing','Tops'),('category','Clothing','Shirts'),('category','Clothing','Dresses'),('category','Clothing','Bottoms'),('category','Clothing','Co-ord Sets'),('category','Jewellery','Earrings'),('category','Jewellery','Necklaces'),('category','Jewellery','Rings'),('category','Jewellery','Bracelets')) AS seed(kind,parent,name) WHERE NOT EXISTS (SELECT 1 FROM catalogue_migrations WHERE name='terms-v1') ON CONFLICT DO NOTHING;
INSERT INTO catalogue_migrations VALUES ('terms-v1') ON CONFLICT DO NOTHING;
INSERT INTO catalogue_terms SELECT DISTINCT 'collection','',collection FROM products WHERE collection<>'' ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS product_photos(id uuid PRIMARY KEY, mime text NOT NULL, data bytea NOT NULL);

ALTER TABLE products ADD COLUMN IF NOT EXISTS fabric text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS material text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS finish text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS product_variants(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, product_id bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE, sku text UNIQUE NOT NULL, size text NOT NULL DEFAULT '', colour text NOT NULL DEFAULT '', price_paise integer NOT NULL CHECK(price_paise>=0), stock integer NOT NULL CHECK(stock>=0), UNIQUE(product_id,size,colour));
CREATE TABLE IF NOT EXISTS shopping_carts(token uuid PRIMARY KEY, items jsonb NOT NULL DEFAULT '[]', updated_at timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS product_colour_images(product_id bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE,colour text NOT NULL,images text[] NOT NULL DEFAULT '{}',PRIMARY KEY(product_id,colour));
ALTER TABLE products ADD COLUMN IF NOT EXISTS gst_bps integer CHECK(gst_bps BETWEEN 0 AND 10000);
CREATE TABLE IF NOT EXISTS payment_attempts(id uuid PRIMARY KEY, provider_order_id text UNIQUE, provider_payment_id text UNIQUE, amount_paise bigint NOT NULL, quote jsonb NOT NULL, method text NOT NULL, status text NOT NULL DEFAULT 'pending', created_at timestamptz DEFAULT now());
ALTER TABLE orders ADD COLUMN IF NOT EXISTS request_id uuid UNIQUE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
ALTER TABLE product_colour_images ADD COLUMN IF NOT EXISTS swatch text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS specifications text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS shipping_info text NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN IF NOT EXISTS return_info text NOT NULL DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS mobile text NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS account_owner bigint REFERENCES customers(id);

CREATE TABLE IF NOT EXISTS shipping_settings (
 id integer PRIMARY KEY CHECK (id=1), prepaid_paise integer NOT NULL DEFAULT 0 CHECK(prepaid_paise BETWEEN 0 AND 100000), cod_paise integer NOT NULL DEFAULT 9900 CHECK(cod_paise BETWEEN 0 AND 100000), min_days integer NOT NULL DEFAULT 3 CHECK(min_days BETWEEN 1 AND 60), max_days integer NOT NULL DEFAULT 7 CHECK(max_days BETWEEN min_days AND 60)
);
INSERT INTO shipping_settings(id) VALUES(1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS shipping_test_pins (pin text PRIMARY KEY CHECK(pin ~ '^[1-9][0-9]{5}$'), delivery boolean NOT NULL, cod boolean NOT NULL CHECK(NOT cod OR delivery));
CREATE TABLE IF NOT EXISTS shipping_test_pin_seed (id integer PRIMARY KEY);
WITH seeded AS (INSERT INTO shipping_test_pin_seed VALUES(1) ON CONFLICT DO NOTHING RETURNING id)
INSERT INTO shipping_test_pins(pin,delivery,cod) SELECT v.* FROM seeded CROSS JOIN (VALUES ('400001',true,true),('400601',true,true),('400703',true,true),('110001',true,false),('560001',true,true)) v ON CONFLICT DO NOTHING;

ALTER TABLE products ADD COLUMN IF NOT EXISTS weight_grams integer NOT NULL DEFAULT 500 CHECK(weight_grams BETWEEN 1 AND 50000);
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS free_threshold_paise integer NOT NULL DEFAULT 0 CHECK(free_threshold_paise BETWEEN 0 AND 100000000);
ALTER TABLE shipping_settings ADD COLUMN IF NOT EXISTS weight_step_paise integer NOT NULL DEFAULT 0 CHECK(weight_step_paise BETWEEN 0 AND 100000);

CREATE TABLE IF NOT EXISTS test_shipments(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,order_id bigint NOT NULL REFERENCES orders(id),courier text NOT NULL,status text NOT NULL DEFAULT 'pickup_pending' CHECK(status IN ('pickup_pending','picked_up','in_transit','out_for_delivery','delivered','cancelled')),history jsonb NOT NULL DEFAULT '[]',created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS test_shipments_active_order ON test_shipments(order_id) WHERE status!='cancelled';

ALTER TABLE test_shipments ADD COLUMN IF NOT EXISTS tracking_number text;
UPDATE test_shipments SET tracking_number='TEST-NE-'||id::text WHERE tracking_number IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS test_shipments_tracking_unique ON test_shipments(tracking_number);
ALTER TABLE test_shipments ALTER COLUMN tracking_number SET NOT NULL;

CREATE TABLE IF NOT EXISTS customer_addresses(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, customer_id bigint NOT NULL REFERENCES customers(id), address jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());

BEGIN;
ALTER TABLE test_shipments DROP CONSTRAINT IF EXISTS test_shipments_status_check;
ALTER TABLE test_shipments ADD CONSTRAINT test_shipments_status_check CHECK(status IN ('pickup_pending','picked_up','in_transit','out_for_delivery','delivered','cancelled','delivery_failed','rto_initiated','rto_in_transit','rto_received','rto_restocked','rto_damaged'));
ALTER TABLE test_shipments ADD COLUMN IF NOT EXISTS rto_reason text;
ALTER TABLE test_shipments ADD COLUMN IF NOT EXISTS rto_charge_paise integer CHECK(rto_charge_paise>=0);
COMMIT;

ALTER TABLE customers ADD COLUMN IF NOT EXISTS disabled boolean NOT NULL DEFAULT false;
