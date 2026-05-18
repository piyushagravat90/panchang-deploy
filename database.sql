-- Panchang.pro database schema (MySQL 5.7+/8.0+)
-- Import via: mysql -u USER -p DBNAME < database.sql
-- Or auto-created on first server start (via server/migrate.js)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Users (admin accounts)
-- ----------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(255) DEFAULT NULL,
  role          VARCHAR(32) NOT NULL DEFAULT 'admin',
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Languages
-- ----------------------------
CREATE TABLE IF NOT EXISTS languages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(10) NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL,
  native_name VARCHAR(100) DEFAULT NULL,
  enabled     TINYINT(1) NOT NULL DEFAULT 1,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Navigation (header menu)
-- parent_id supports nested menus
-- labels_json stores per-language translations: {"hi": "...", "ta": "..."}
-- ----------------------------
CREATE TABLE IF NOT EXISTS nav_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  parent_id   INT DEFAULT NULL,
  label       VARCHAR(255) NOT NULL,
  labels_json TEXT,
  href        VARCHAR(500) NOT NULL,
  icon        VARCHAR(100) DEFAULT '',
  sort_order  INT NOT NULL DEFAULT 0,
  visible     TINYINT(1) NOT NULL DEFAULT 1,
  is_external TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_nav_parent (parent_id),
  INDEX idx_nav_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Categories (with subcategories via parent_id)
-- Includes per-row SEO fields
-- ----------------------------
CREATE TABLE IF NOT EXISTS categories (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  parent_id        INT DEFAULT NULL,
  name             VARCHAR(255) NOT NULL,
  slug             VARCHAR(255) NOT NULL UNIQUE,
  description      TEXT,
  featured_image   VARCHAR(500) DEFAULT NULL,
  meta_title       VARCHAR(255) DEFAULT NULL,
  meta_description TEXT,
  meta_keywords    TEXT,
  meta_image       VARCHAR(500) DEFAULT NULL,
  canonical_url    VARCHAR(500) DEFAULT NULL,
  translations_json TEXT DEFAULT NULL,
  sort_order       INT NOT NULL DEFAULT 0,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cat_parent (parent_id),
  INDEX idx_cat_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Posts (blog) with per-row SEO fields
-- status: draft / published
-- ----------------------------
CREATE TABLE IF NOT EXISTS posts (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(500) NOT NULL,
  slug             VARCHAR(500) NOT NULL UNIQUE,
  excerpt          TEXT,
  content          MEDIUMTEXT,
  featured_image   VARCHAR(500) DEFAULT NULL,
  status           ENUM('draft','published') NOT NULL DEFAULT 'draft',
  category_id      INT DEFAULT NULL,
  author_id        INT DEFAULT NULL,
  meta_title       VARCHAR(255) DEFAULT NULL,
  meta_description TEXT,
  meta_keywords    TEXT,
  meta_image       VARCHAR(500) DEFAULT NULL,
  canonical_url    VARCHAR(500) DEFAULT NULL,
  translations_json TEXT DEFAULT NULL,
  published_at     DATETIME DEFAULT NULL,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_post_slug (slug),
  INDEX idx_post_status (status),
  INDEX idx_post_cat (category_id),
  INDEX idx_post_pub (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------
-- Seed data
-- ----------------------------
INSERT IGNORE INTO languages (code, name, native_name, enabled, sort_order) VALUES
  ('en','English','English',1,1),
  ('hi','Hindi','हिन्दी',1,2),
  ('te','Telugu','తెలుగు',1,3),
  ('ta','Tamil','தமிழ்',1,4),
  ('bn','Bengali','বাংলা',1,5),
  ('gu','Gujarati','ગુજરાતી',1,6),
  ('mr','Marathi','मराठी',1,7),
  ('kn','Kannada','ಕನ್ನಡ',1,8),
  ('ml','Malayalam','മലയാളം',1,9),
  ('pa','Punjabi','ਪੰਜਾਬੀ',1,10),
  ('or','Odia','ଓଡ଼ିଆ',1,11);

INSERT IGNORE INTO nav_items (label, href, icon, sort_order, visible, is_external) VALUES
  ('Today''s Panchang',     '/',          'LayoutDashboard', 1, 1, 0),
  ('Monthly Calendar',      '/calendar',  'Calendar',        2, 1, 0),
  ('Muhurta',               '/muhurta',   'Sun',             3, 1, 0),
  ('Festivals',             '/festivals', 'Moon',            4, 1, 0),
  ('Planetary Positions',   '/planets',   'SunMedium',       5, 1, 0),
  ('Blog',                  '/blog',      'BookOpen',        6, 1, 0);

INSERT IGNORE INTO categories (name, slug, description, meta_title, meta_description, sort_order)
VALUES ('General','general','General articles about Panchang and Hindu calendar',
        'General | Panchang.pro Blog','General articles about Panchang and Hindu calendar',1);

-- Default admin user is created automatically by server/migrate.js on first start.
-- To create one manually, run: node server/seed.js

SET FOREIGN_KEY_CHECKS = 1;
