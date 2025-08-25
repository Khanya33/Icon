CREATE DATABASE e_comm;
 USE e_comm;
 
 CREATE TABLE users(
 user_id INT AUTO_INCREMENT PRIMARY KEY,
 username VARCHAR(50) UNIQUE NOT NULL,
 email VARCHAR(100) UNIQUE NOT NULL,
 password_hash VARCHAR(255) NOT NULL,
 full_name VARCHAR(100),
 phone_number VARCHAR(20),
 address TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 );
 
 CREATE TABLE products(
 products_id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100) NOT NULL,
 description TEXT,
 price DECIMAL(10,2) NOT NULL,
 discount DECIMAL(5,2) DEFAULT 0.00,
 stock INT DEFAULT 0,
 category_id INT,
 image_url VARCHAR(255),
 is_new BOOLEAN DEFAULT FALSE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (category_id) REFERENCES categories(category_id)
 );
 
 CREATE TABLE categories (
 category_id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(50) UNIQUE NOT NULL
 );
 
 CREATE TABLE wishlists(
 wishlist_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 products_id INT,
 added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
 FOREIGN KEY (products_id) REFERENCES products(products_id) ON DELETE CASCADE
 );
 
 CREATE TABLE cart (
 cart_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
 );
 
 CREATE TABLE cart_items (
 items_id INT AUTO_INCREMENT PRIMARY KEY,
 cart_id INT,
 products_id INT,
 quantity INT NOT NULL DEFAULT 1,
 is_active BOOLEAN DEFAULT TRUE,
 added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(cart_id) REFERENCES cart(cart_id) ON DELETE CASCADE,
 FOREIGN KEY(products_id) REFERENCES products(products_id)
 );
 
 CREATE TABLE orders (
 order_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 total DECIMAL(10,2) NOT NULL,
 status ENUM('Pending','Completed','Cancelled') DEFAULT 'Pending',
 type ENUM('Current','History') DEFAULT 'Current',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(user_id)
 );
 
 CREATE TABLE order_items (
 item_id INT AUTO_INCREMENT PRIMARY KEY,
 order_id INT,
 products_id INT,
 quantity INT NOT NULL,
 price DECIMAL(10,2) NOT NULL,
 FOREIGN KEY (order_id) REFERENCES orders(order_id),
 FOREIGN KEY (products_id) REFERENCES products(products_id)
 );
 
 CREATE TABLE product_reviews(
 review_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 products_id INT,
 rating INT CHECK(rating BETWEEN 1 AND 5),
 review TEXT,
 reviewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(user_id),
 FOREIGN KEY (products_id) REFERENCES products(products_id)
 );
 
 CREATE TABLE customers_requests (
 request_id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 subject VARCHAR(100),
 message TEXT,
 status ENUM('Open','In Progress','Closed') DEFAULT 'Open',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(user_id)
 );
 
 CREATE TABLE discounts(
 discount_id INT AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(100),
 description TEXT,
 percentage DECIMAL(5,2),
 applicable_to_category_id INT,
 start_date DATE,
 end_date DATE,
 FOREIGN KEY (applicable_to_category_id) REFERENCES categories(category_id)
 );
 
 CREATE TABLE admins (
	admin_id INT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 );
 
 CREATE TABLE payments (
	payment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    order_id INT,
    amount_paid DECIMAL(10,2),
    payment_method VARCHAR(50),
    status ENUM('Pending', 'Completed', 'Failed', 'Refunded') DEFAULT 'Pending',
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

CREATE TABLE surveys (
survey_id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT,
rating INT CHECK(rating BETWEEN 1 AND 5),
feedback TEXT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE admins_logs (
log_id INT AUTO_INCREMENT PRIMARY KEY,
admin_id INT,
action VARCHAR(255),
details TEXT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (admin_id) REFERENCES admins(admin_id)
);

 
 
 
 
 