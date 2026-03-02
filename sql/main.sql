-- Restaurant Hub Database Schema

DROP DATABASE IF EXISTS restaurant_hub;
CREATE DATABASE restaurant_hub;
USE restaurant_hub;

-- Menu Items Table
CREATE TABLE menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image VARCHAR(500),
    available BOOLEAN DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    total_orders INT DEFAULT 0,
    total_spent DECIMAL(10, 2) DEFAULT 0.00,
    last_order_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT NOT NULL,
    table_number INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'preparing', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- Insert Sample Menu Items
INSERT INTO menu_items (name, price, category, image, available, description) VALUES
('Jollof Rice & Chicken', 3500.00, 'Rice', '/images/jollof-rice.jpg', TRUE, 'Smoky party jollof rice with grilled chicken'),
('Pounded Yam & Egusi', 4000.00, 'Swallow', '/images/pounded-yam.jpg', TRUE, 'Smooth pounded yam with rich egusi soup'),
('Suya Skewers', 2500.00, 'Grills', '/images/suya.jpg', TRUE, 'Spicy grilled beef skewers'),
('Fried Plantain', 1200.00, 'Sides', '/images/plantain.jpg', TRUE, 'Golden crispy fried plantain'),
('Chapman', 1800.00, 'Drinks', '/images/chapman.jpg', TRUE, 'Classic Nigerian cocktail drink'),
('Mango Smoothie', 1500.00, 'Drinks', '/images/smoothie.jpg', FALSE, 'Fresh tropical mango smoothie'),
('Fried Rice & Turkey', 4500.00, 'Rice', '/images/jollof-rice.jpg', TRUE, 'Nigerian fried rice with smoked turkey'),
('Pepper Soup', 3000.00, 'Soups', '/images/pounded-yam.jpg', TRUE, 'Spicy catfish pepper soup');

-- Insert Sample Customers
INSERT INTO customers (name, phone, total_orders, total_spent, last_order_date) VALUES
('Adebayo Ogunlesi', '08012345678', 15, 87500.00, '2026-03-02'),
('Chioma Nwosu', '08098765432', 8, 52000.00, '2026-03-02'),
('Emeka Okafor', '08055667788', 22, 145000.00, '2026-03-02'),
('Fatima Bello', '08033445566', 5, 28500.00, '2026-03-02'),
('Gbenga Adesanya', '08077889900', 12, 76000.00, '2026-03-01'),
('Halima Abdullahi', '08011223344', 3, 15000.00, '2026-02-28');

-- Insert Sample Orders
INSERT INTO orders (order_number, customer_id, table_number, total, status, created_at) VALUES
('ORD-001', 1, 3, 7000.00, 'pending', '2026-03-02 10:30:00'),
('ORD-002', 2, 7, 7600.00, 'preparing', '2026-03-02 11:15:00'),
('ORD-003', 3, 1, 7500.00, 'completed', '2026-03-02 09:45:00'),
('ORD-004', 4, 12, 4500.00, 'pending', '2026-03-02 12:00:00'),
('ORD-005', 5, 5, 3900.00, 'completed', '2026-03-01 18:30:00');

-- Insert Sample Order Items
INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES
(1, 1, 2, 3500.00),
(2, 2, 1, 4000.00),
(2, 5, 2, 1800.00),
(3, 3, 3, 2500.00),
(4, 7, 1, 4500.00),
(5, 4, 2, 1200.00),
(5, 6, 1, 1500.00);
