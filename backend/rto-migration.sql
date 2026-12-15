BEGIN;
ALTER TABLE test_shipments DROP CONSTRAINT IF EXISTS test_shipments_status_check;
ALTER TABLE test_shipments ADD CONSTRAINT test_shipments_status_check CHECK(status IN ('pickup_pending','picked_up','in_transit','out_for_delivery','delivered','cancelled','delivery_failed','rto_initiated','rto_in_transit','rto_received','rto_restocked','rto_damaged'));
ALTER TABLE test_shipments ADD COLUMN IF NOT EXISTS rto_reason text;
ALTER TABLE test_shipments ADD COLUMN IF NOT EXISTS rto_charge_paise integer CHECK(rto_charge_paise>=0);
COMMIT;
