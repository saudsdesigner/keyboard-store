CREATE DATABASE IF NOT EXISTS keyboard_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE keyboard_store;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  layout VARCHAR(20) NOT NULL,
  `switch` VARCHAR(30) NOT NULL,
  price INT UNSIGNED NOT NULL,
  image VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  name VARCHAR(60) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  city VARCHAR(40) NOT NULL,
  address VARCHAR(300) NOT NULL,
  total INT UNSIGNED NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'جديد',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB /*T![auto_id_cache] AUTO_ID_CACHE=1 */;

CREATE TABLE IF NOT EXISTS order_items (
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  price INT UNSIGNED NOT NULL,
  qty INT UNSIGNED NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL,
  body VARCHAR(1000) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(128) PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at INT UNSIGNED NOT NULL,
  INDEX (updated_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_attempts (
  ip VARCHAR(45) NOT NULL,
  at INT UNSIGNED NOT NULL,
  INDEX (ip, at)
) ENGINE=InnoDB;

INSERT IGNORE INTO products (id, name, layout, `switch`, price, image) VALUES
  (1, 'لوحة مغناطيسية نيبولا', '75%', 'مغناطيسي', 379, 'https://images2.alphacoders.com/881/thumb-1920-881045.jpg'),
  (2, 'لوحة مغناطيسية فولت', '65%', 'مغناطيسي', 299, 'https://wallpapercave.com/wp/wp6977447.jpg'),
  (3, 'لوحة مغناطيسية أورورا', 'TKL', 'مغناطيسي', 449, 'https://images.alphacoders.com/125/1255296.png'),
  (4, 'لوحة مغناطيسية بلس', 'كاملة', 'مغناطيسي', 529, 'https://wallpapercave.com/wp/wp13720797.jpg'),
  (5, 'لوحة مغناطيسية إيكو', '75%', 'مغناطيسي', 249, 'https://wallpaperaccess.com/full/9514398.jpg'),
  (6, 'لوحة مغناطيسية نوفا', '65%', 'مغناطيسي', 329, 'https://wallpaperaccess.com/full/9723181.png'),
  (7, 'لوحة مغناطيسية رترو', 'TKL', 'مغناطيسي', 419, 'https://i.redd.it/9zo1o9mdcou71.png'),
  (8, 'لوحة مغناطيسية ستوديو', '60%', 'مغناطيسي', 269, 'assets/img/hero.jpg'),
  (9, 'لوحة مغناطيسية ميدنايت', '75%', 'مغناطيسي', 399, 'https://wallpaperaccess.com/full/6327252.png'),
  (10, 'لوحة مغناطيسية لونا', '65%', 'مغناطيسي', 349, 'https://images.pexels.com/photos/7265613/pexels-photo-7265613.jpeg?auto=compress&cs=tinysrgb&w=1200');
