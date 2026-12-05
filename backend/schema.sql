CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  phone VARCHAR(30),
  password_hash TEXT NOT NULL,
  age INTEGER NOT NULL,
  status VARCHAR(60) NOT NULL,
  city VARCHAR(100) NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institutions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  institution_type VARCHAR(80),
  city VARCHAR(100),
  province VARCHAR(100),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  nsfas_accredited BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS programs (
  id SERIAL PRIMARY KEY,
  institution_id INTEGER REFERENCES institutions(id) ON DELETE CASCADE,
  career_id INTEGER,
  qualification_name VARCHAR(200) NOT NULL,
  min_grade VARCHAR(50),
  annual_fee_zar NUMERIC(12, 2) DEFAULT 0,
  duration_years NUMERIC(4, 1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS community_posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_alias VARCHAR(100) DEFAULT 'HiveMember',
  tag VARCHAR(50) DEFAULT '#General',
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);