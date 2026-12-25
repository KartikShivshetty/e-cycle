-- E-Cycle: AI-Powered E-Waste Management System
-- Database Schema for MySQL 8.0+

CREATE DATABASE IF NOT EXISTS ecycle_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecycle_db;

-- 1. Users Table (Core Auth)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'recycler', 'admin') NOT NULL DEFAULT 'user',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_role (role),
    INDEX idx_user_username (username)
) ENGINE=InnoDB;

-- 2. User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(150) NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL DEFAULT 'Bengaluru',
    locality VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    profile_image VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_city_pincode (city, pincode)
) ENGINE=InnoDB;

-- 3. Recycler Profiles
CREATE TABLE IF NOT EXISTS recycler_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    business_name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(150) NOT NULL,
    recycler_type ENUM(
        'Authorized recycling company',
        'Local collection centre',
        'Electronic repair and refurbishment',
        'NGO & e-waste drive'
    ) NOT NULL DEFAULT 'Local collection centre',
    description TEXT NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL DEFAULT 'Bengaluru',
    locality VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    supports_pickup BOOLEAN NOT NULL DEFAULT TRUE,
    supports_dropoff BOOLEAN NOT NULL DEFAULT TRUE,
    profile_image VARCHAR(255) NULL,
    account_status ENUM(
        'Registered Recycler',
        'Profile Submitted',
        'Active Listing',
        'Verification Not Implemented'
    ) NOT NULL DEFAULT 'Active Listing',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_recycler_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_recycler_city_pincode (city, pincode),
    INDEX idx_recycler_type (recycler_type)
) ENGINE=InnoDB;

-- 4. Waste Categories
CREATE TABLE IF NOT EXISTS waste_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    icon VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Recycler Supported Categories (Many-to-Many)
CREATE TABLE IF NOT EXISTS recycler_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recycler_id INT NOT NULL,
    waste_category_id INT NOT NULL,
    CONSTRAINT fk_rec_cat_recycler FOREIGN KEY (recycler_id) REFERENCES recycler_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rec_cat_category FOREIGN KEY (waste_category_id) REFERENCES waste_categories(id) ON DELETE CASCADE,
    UNIQUE KEY uk_recycler_category (recycler_id, waste_category_id)
) ENGINE=InnoDB;

-- 6. Waste Items Submitted by Users
CREATE TABLE IF NOT EXISTS waste_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    estimated_weight DECIMAL(8,2) NULL, -- in kg
    condition_type ENUM('working', 'repairable', 'dead_damaged', 'broken_parts') NOT NULL DEFAULT 'dead_damaged',
    image_path VARCHAR(255) NULL,
    classification_method ENUM('manual', 'ai_reserved') NOT NULL DEFAULT 'manual',
    city VARCHAR(100) NOT NULL DEFAULT 'Bengaluru',
    locality VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_waste_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_waste_category FOREIGN KEY (category_id) REFERENCES waste_categories(id),
    INDEX idx_waste_user (user_id),
    INDEX idx_waste_category (category_id)
) ENGINE=InnoDB;

-- 7. Disposal Requests
CREATE TABLE IF NOT EXISTS disposal_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recycler_id INT NOT NULL,
    waste_item_id INT NOT NULL,
    disposal_method ENUM('pickup', 'drop_off') NOT NULL DEFAULT 'pickup',
    pickup_address TEXT NULL,
    preferred_date DATE NOT NULL,
    preferred_time VARCHAR(50) NOT NULL,
    additional_instructions TEXT NULL,
    status ENUM(
        'Pending',
        'Accepted',
        'Rejected',
        'Scheduled',
        'Collected',
        'Received',
        'Processing',
        'Completed',
        'Cancelled'
    ) NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_request_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_request_recycler FOREIGN KEY (recycler_id) REFERENCES recycler_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_request_waste FOREIGN KEY (waste_item_id) REFERENCES waste_items(id) ON DELETE CASCADE,
    INDEX idx_req_user (user_id),
    INDEX idx_req_recycler (recycler_id),
    INDEX idx_req_status (status)
) ENGINE=InnoDB;

-- 8. Recycling Records (Recorded by Recyclers upon completion)
CREATE TABLE IF NOT EXISTS recycling_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    disposal_request_id INT NOT NULL UNIQUE,
    recycler_id INT NOT NULL,
    actual_weight DECIMAL(8,2) NOT NULL, -- in kg
    processing_date DATE NOT NULL,
    processing_notes TEXT NULL,
    processing_status ENUM('sorted', 'disassembled', 'materials_recovered', 'fully_recycled') NOT NULL DEFAULT 'fully_recycled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_record_request FOREIGN KEY (disposal_request_id) REFERENCES disposal_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_record_recycler FOREIGN KEY (recycler_id) REFERENCES recycler_profiles(id) ON DELETE CASCADE,
    INDEX idx_record_recycler (recycler_id),
    INDEX idx_record_date (processing_date)
) ENGINE=InnoDB;

-- 9. In-App Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notify_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notify_user_unread (user_id, is_read)
) ENGINE=InnoDB;

-- 10. Complaints & Feedback
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recycler_id INT NULL,
    disposal_request_id INT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('Open', 'Under Review', 'Resolved', 'Rejected') NOT NULL DEFAULT 'Open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_complaint_recycler FOREIGN KEY (recycler_id) REFERENCES recycler_profiles(id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_request FOREIGN KEY (disposal_request_id) REFERENCES disposal_requests(id) ON DELETE SET NULL,
    INDEX idx_complaint_status (status)
) ENGINE=InnoDB;

-- 11. Reward Transactions (Points earned ONLY when recycling is completed)
CREATE TABLE IF NOT EXISTS reward_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    disposal_request_id INT NOT NULL UNIQUE, -- Strictly prevents duplicate reward for same request
    points INT NOT NULL DEFAULT 50,
    transaction_type VARCHAR(50) NOT NULL DEFAULT 'recycling_completion',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reward_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reward_request FOREIGN KEY (disposal_request_id) REFERENCES disposal_requests(id) ON DELETE CASCADE,
    INDEX idx_reward_user (user_id)
) ENGINE=InnoDB;

-- 12. Achievement Definitions
CREATE TABLE IF NOT EXISTS achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    points_required INT NOT NULL DEFAULT 0,
    icon VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- 13. User Earned Achievements
CREATE TABLE IF NOT EXISTS user_achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    achievement_id INT NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_achieve_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_achieve_achieve FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_achievement (user_id, achievement_id),
    INDEX idx_user_achievements (user_id)
) ENGINE=InnoDB;

-- 14. Server-Side Session Store for Express Session
CREATE TABLE IF NOT EXISTS sessions (
    session_id VARCHAR(128) COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
    expires INT(11) UNSIGNED NOT NULL,
    data MEDIUMTEXT COLLATE utf8mb4_bin
) ENGINE=InnoDB;
