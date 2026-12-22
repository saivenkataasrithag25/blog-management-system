-- ============================================
-- BLOGIFY - DATABASE SCHEMA
-- Blog & Content Management System
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS blogify_db;

USE blogify_db;


-- ============================================
-- 1. USERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,

    username VARCHAR(30) NOT NULL,

    email VARCHAR(254) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role ENUM('user', 'admin') DEFAULT 'user',

    profile_image VARCHAR(255) DEFAULT NULL,

    bio VARCHAR(500) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================
-- 2. CATEGORIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,

    category_name VARCHAR(100) NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================
-- 3. BLOGS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS blogs (
    blog_id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    category_id INT DEFAULT NULL,

    title VARCHAR(200) NOT NULL,

    slug VARCHAR(255) NOT NULL UNIQUE,

    content LONGTEXT NOT NULL,

    featured_image VARCHAR(255) DEFAULT NULL,

    status ENUM('draft', 'published') DEFAULT 'draft',

    views INT DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_blogs_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_blogs_category
        FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON DELETE SET NULL
);


-- ============================================
-- 4. COMMENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS comments (
    comment_id INT AUTO_INCREMENT PRIMARY KEY,

    blog_id INT NOT NULL,

    user_id INT NOT NULL,

    comment_text TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_comments_blog
        FOREIGN KEY (blog_id)
        REFERENCES blogs(blog_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_comments_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);


-- ============================================
-- 5. LIKES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS likes (
    like_id INT AUTO_INCREMENT PRIMARY KEY,

    blog_id INT NOT NULL,

    user_id INT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_likes_blog
        FOREIGN KEY (blog_id)
        REFERENCES blogs(blog_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_likes_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT unique_blog_user_like
        UNIQUE (blog_id, user_id)
);


-- ============================================
-- SAMPLE BLOG CATEGORIES
-- ============================================

INSERT IGNORE INTO categories
(category_name, description)
VALUES
('Technology', 'Latest technology trends and innovations.'),
('Programming', 'Programming languages, coding and development.'),
('Education', 'Learning resources and educational articles.'),
('Lifestyle', 'Lifestyle, productivity and personal experiences.'),
('Career', 'Career guidance, internships and professional growth.');


-- ============================================
-- DATABASE SETUP COMPLETED
-- ============================================

-- Verify tables
SHOW TABLES;

-- Verify categories
SELECT * FROM categories;
