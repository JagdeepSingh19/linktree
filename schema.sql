-- Linktree database tables (MySQL 8 / TiDB)
-- You do NOT have to run this by hand: the API creates these tables automatically on first use.
-- It is here so you can see the design, or create the tables yourself if you prefer.

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  bio VARCHAR(300) NOT NULL DEFAULT '',
  avatar_url MEDIUMTEXT NULL,
  theme_id VARCHAR(40) NOT NULL DEFAULT 'classic',
  show_enquiry TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS links (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'custom',
  value VARCHAR(600) NOT NULL,
  url VARCHAR(700) NOT NULL,
  position INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  clicks INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_links_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS link_clicks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  link_id INT NOT NULL,
  user_id INT NOT NULL,
  clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_clicks_user_time (user_id, clicked_at),
  FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS page_views (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_views_user_time (user_id, viewed_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  contact VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  attended TINYINT(1) NOT NULL DEFAULT 0,
  note VARCHAR(300) NOT NULL DEFAULT '',
  attended_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_enq_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  theme_id VARCHAR(40) NOT NULL,
  amount INT NOT NULL,
  payment_ref VARCHAR(100) NOT NULL,
  mode VARCHAR(12) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_theme (user_id, theme_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
