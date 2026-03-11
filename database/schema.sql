-- MySQL Schema for Smart Queue Management System

CREATE DATABASE IF NOT EXISTS smart_queue;
USE smart_queue;

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mobile_number VARCHAR(15) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_mobile (mobile_number)
);

-- Table: services
CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: institutions
CREATE TABLE IF NOT EXISTS institutions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    latitude FLOAT,
    longitude FLOAT,
    phone VARCHAR(15),
    email VARCHAR(150),
    opening_time TIME,
    closing_time TIME,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: institution_services
CREATE TABLE IF NOT EXISTS institution_services (
    institution_id INT,
    service_id INT,
    avg_service_time_minutes INT DEFAULT 15,
    max_daily_tokens INT DEFAULT 100,
    PRIMARY KEY (institution_id, service_id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- Table: time_slots
CREATE TABLE IF NOT EXISTS time_slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    institution_id INT NOT NULL,
    service_id INT NOT NULL,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_capacity INT DEFAULT 5,
    booked_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    INDEX idx_slot_date (slot_date),
    INDEX idx_slot_inst_srv (institution_id, service_id)
);

-- Table: bookings
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    institution_id INT NOT NULL,
    service_id INT NOT NULL,
    slot_id INT NOT NULL,
    token_number VARCHAR(30) UNIQUE NOT NULL,
    booking_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status ENUM('confirmed', 'completed', 'cancelled', 'no_show') DEFAULT 'confirmed',
    predicted_wait_minutes INT DEFAULT 0,
    actual_wait_minutes INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES time_slots(id) ON DELETE CASCADE,
    INDEX idx_token (token_number),
    INDEX idx_booking_status (status),
    INDEX idx_booking_user (user_id)
);

-- Table: token_blacklist
CREATE TABLE IF NOT EXISTS token_blacklist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(500) NOT NULL UNIQUE,
    blacklisted_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    booking_id INT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- -----------------------------------------------------------------------------
-- Seed Data
-- -----------------------------------------------------------------------------

-- Admin User: admin@smartqueue.com / admin123 (hashed with bcrypt passlib)
INSERT INTO users (name, email, mobile_number, password_hash, role)
VALUES ('System Admin', 'admin@smartqueue.com', '9999999999', '$2b$12$K6/Ew6l8z1h49uV8rQWDeOkRXXt.2U/29J5yWbI/j5oF.t57zO9t2', 'admin');

-- Services
INSERT INTO services (id, name, description, icon) VALUES 
(1, 'Banking Services', 'Account opening, deposits, withdrawals, loans', 'bank'),
(2, 'Hospital Services', 'OPD, specialist consultation, lab tests', 'hospital'),
(3, 'Passport Seva Services', 'New passport, renewal, tatkal', 'passport'),
(4, 'Loan Services', 'Home loan, personal loan, vehicle loan', 'loan'),
(5, 'Government Office Services', 'Certificates, permits, registrations', 'government'),
(6, 'Public Service Centers', 'Aadhaar, ration card, voter ID', 'public_service');

-- Institutions
INSERT INTO institutions (id, name, address, city, state, pincode, latitude, longitude, phone, email, opening_time, closing_time) VALUES
(1, 'State Bank of India - MG Road Branch', 'MG Road, SBI Building', 'Bengaluru', 'Karnataka', '560001', 12.972, 77.601, '080-12345678', 'sbi.mgroad@example.com', '09:00:00', '16:00:00'),
(2, 'HDFC Bank - Indiranagar', '100Ft Road, Indiranagar', 'Bengaluru', 'Karnataka', '560038', 12.978, 77.640, '080-23456789', 'hdfc.blr@example.com', '09:30:00', '16:30:00'),
(3, 'City General Hospital', 'Koramangala 5th Block', 'Bengaluru', 'Karnataka', '560095', 12.934, 77.620, '080-34567890', 'city.hosp@example.com', '08:00:00', '20:00:00'),
(4, 'Passport Seva Kendra - Lalbagh', 'Near Lalbagh West Gate', 'Bengaluru', 'Karnataka', '560004', 12.951, 77.584, '080-45678901', 'psk.lalbagh@example.com', '09:00:00', '17:00:00'),
(5, 'Regional Transport Office (RTO)', 'Rajajinagar', 'Bengaluru', 'Karnataka', '560010', 12.998, 77.555, '080-56789012', 'rto.rajaji@example.com', '10:00:00', '17:30:00'),
(6, 'Public Service Center (Aadhaar)', 'Jayanagar 4th Block', 'Bengaluru', 'Karnataka', '560011', 12.927, 77.581, '080-67890123', 'aadhaar.jaya@example.com', '09:30:00', '16:30:00'),
(7, 'State Bank of India - Connaught Place', 'Middle Circle, CP', 'New Delhi', 'Delhi', '110001', 28.631, 77.216, '011-12345678', 'sbi.cp@example.com', '09:00:00', '16:00:00'),
(8, 'Apollo Clinic', 'Greater Kailash', 'New Delhi', 'Delhi', '110048', 28.535, 77.239, '011-23456789', 'apollo.gk@example.com', '08:00:00', '20:00:00'),
(9, 'Passport Seva Kendra - ITO', 'ITO Area', 'New Delhi', 'Delhi', '110002', 28.629, 77.243, '011-34567890', 'psk.ito@example.com', '09:00:00', '17:00:00'),
(10, 'Govt Sub-Registrar Office', 'Vasant Kunj', 'New Delhi', 'Delhi', '110070', 28.530, 77.159, '011-45678901', 'registrar.vk@example.com', '10:00:00', '17:00:00');

-- Institution Services Map
-- Bengaluru Institutions
-- SBI MG Road -> Banking (1), Loans (4)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(1, 1, 10, 200), (1, 4, 30, 50);
-- HDFC Indiranagar -> Banking (1), Loans (4)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(2, 1, 8, 250), (2, 4, 25, 60);
-- City Hospital -> Hospital (2)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(3, 2, 15, 300);
-- PSK Lalbagh -> Passport (3)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(4, 3, 20, 150);
-- RTO Rajajinagar -> Govt Services (5)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(5, 5, 25, 100);
-- Aadhaar Center Jayanagar -> Public Services (6)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(6, 6, 15, 150);

-- Delhi Institutions
-- SBI CP -> Banking (1), Loans (4)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(7, 1, 10, 300), (7, 4, 30, 80);
-- Apollo Clinic -> Hospital (2)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(8, 2, 20, 200);
-- PSK ITO -> Passport (3)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(9, 3, 20, 200);
-- Sub-Registrar Vasant Kunj -> Govt Services (5)
INSERT INTO institution_services (institution_id, service_id, avg_service_time_minutes, max_daily_tokens) VALUES 
(10, 5, 30, 80);
