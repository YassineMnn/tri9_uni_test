CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trips (
  id BIGSERIAL PRIMARY KEY,
  driver_id BIGINT NOT NULL REFERENCES users(id),
  departure_city VARCHAR(120) NOT NULL,
  arrival_city VARCHAR(120) NOT NULL,
  departure_at TIMESTAMPTZ NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT trips_different_cities CHECK (LOWER(departure_city) <> LOWER(arrival_city))
);
CREATE INDEX IF NOT EXISTS trips_search_idx ON trips(departure_city, arrival_city, departure_at);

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

ALTER TABLE trips ADD COLUMN IF NOT EXISTS removed_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS future_trips ON trips(departure_at) WHERE removed_at IS NULL AND seats_available>0;
