CREATE TABLE operator_access_keys (
  key_hash text PRIMARY KEY NOT NULL CHECK (length(key_hash) = 64 AND key_hash NOT GLOB '*[^0-9a-f]*'),
  location_id text NOT NULL,
  operator_id text NOT NULL,
  UNIQUE (location_id, operator_id),
  FOREIGN KEY (location_id, operator_id)
    REFERENCES location_operators(location_id, operator_id) ON DELETE CASCADE
);

CREATE TABLE operator_sessions (
  token_hash text PRIMARY KEY NOT NULL CHECK (length(token_hash) = 64 AND token_hash NOT GLOB '*[^0-9a-f]*'),
  access_key_hash text NOT NULL REFERENCES operator_access_keys(key_hash) ON DELETE CASCADE,
  expires_at integer NOT NULL
);
