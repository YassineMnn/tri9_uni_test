-- Apply this migration to an existing CampusRide database.
-- The init schema creates these objects automatically on a fresh database.
CREATE TABLE IF NOT EXISTS bookings (
  id BIGSERIAL PRIMARY KEY,
  trip_id BIGINT NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
  passenger_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_active_per_passenger
  ON bookings(trip_id, passenger_id) WHERE status = 'confirmed';
CREATE INDEX IF NOT EXISTS bookings_passenger_idx ON bookings(passenger_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_trip_idx ON bookings(trip_id);
