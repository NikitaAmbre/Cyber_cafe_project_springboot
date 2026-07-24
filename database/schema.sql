-- Cyber Cafe Management System Database Schema & Data Script
-- Database: cyber_cafe_management

CREATE DATABASE IF NOT EXISTS cyber_cafe_management;
USE cyber_cafe_management;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    mobile_number VARCHAR(15) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'ADMIN' or 'CUSTOMER'
    address TEXT,
    member_type VARCHAR(20) DEFAULT 'REGULAR', -- 'REGULAR', 'IRREGULAR', 'NONE'
    date_of_birth DATE,
    joining_date DATE,
    validity_date DATE,
    balance_amount DOUBLE DEFAULT 0.0
);

-- 2. Computers Table
CREATE TABLE IF NOT EXISTS computers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    ip_address VARCHAR(45),
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE' -- 'AVAILABLE', 'OCCUPIED', 'MAINTENANCE'
);

-- 3. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    computer_id BIGINT,
    booking_date DATE NOT NULL,
    login_time TIME NOT NULL,
    logout_time TIME,
    total_time VARCHAR(20),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED'
    session_amount DOUBLE DEFAULT 0.0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (computer_id) REFERENCES computers(id) ON DELETE SET NULL
);

-- 4. Bills Table
CREATE TABLE IF NOT EXISTS bills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    no_of_prints INT DEFAULT 0,
    print_amount DOUBLE DEFAULT 0.0,
    no_of_scans INT DEFAULT 0,
    scan_amount DOUBLE DEFAULT 0.0,
    extra_pay DOUBLE DEFAULT 0.0,
    net_amount DOUBLE NOT NULL DEFAULT 0.0,
    remaining_balance DOUBLE DEFAULT 0.0,
    bill_date DATETIME NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- 5. Services Table
CREATE TABLE IF NOT EXISTS services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service_name VARCHAR(50) NOT NULL UNIQUE,
    price_per_unit DOUBLE NOT NULL,
    unit_type VARCHAR(20) NOT NULL -- 'HOUR', 'PAGE', 'SCAN'
);

-- Initial Data
INSERT IGNORE INTO services (service_name, price_per_unit, unit_type) VALUES
('COMPUTER_RENTAL', 20.0, 'HOUR'),
('PRINTING', 5.0, 'PAGE'),
('SCANNING', 5.0, 'SCAN');
