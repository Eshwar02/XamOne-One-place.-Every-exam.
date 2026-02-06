CREATE DATABASE IF NOT EXISTS xamone;
USE xamone;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    eligibility TEXT,
    registration_start_date DATE,
    registration_last_date DATE,
    fee VARCHAR(255),
    requirements TEXT,
    reference_books TEXT,
    preparation_sources TEXT,
    official_link VARCHAR(255),
    authority VARCHAR(255),
    logo_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guest_access (
    ip_address VARCHAR(45) PRIMARY KEY,
    first_access_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
