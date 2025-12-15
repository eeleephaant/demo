CREATE TYPE user_role AS ENUM ('admin', 'user');

CREATE TYPE shipping_type AS ENUM ('fragile', 'regular');

CREATE TABLE
    users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(80) NOT NULL,
        email VARCHAR(200) NOT NULL,
        login VARCHAR(30) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role user_role NOT NULL
    );

CREATE TABLE
    shipping_requests (
        id SERIAL PRIMARY KEY,
        departure_date TIMESTAMP,
        mass INT,
        dimension VARCHAR(200),
        dest_address VARCHAR(100),
        shipping_address VARCHAR(100),
        type shipping_type,
        approved_at TIMESTAMPTZ,
        user_id INT
    );

ALTER TABLE shipping_requests ADD CONSTRAINT fk_shipping_user FOREIGN KEY (user_id) REFERENCES users (id);
