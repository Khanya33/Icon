# Icon
Icon is a payment-based e-commerce platform empowering anime enthusiasts in South Africa to express their identity through high-quality, iconic streetwear that blends fandom with fashion. South African anime fans have faced limited access to affordable, stylish, and culturally relevant character-inspired apparel, often relying on overpriced imports or generic merchandise. 
## Features
* **User Authentication**: A secure system that allows users to register, login.
* **Admin Dashboard**: A private portal for the admin to edit products
* **Checkout and Payment System**: A streamlined process integrated with a secure payment gateway to purchase your products
* **Clothing Catalogue**: A digital catalogue showcasing the exclusive anime merch.
* **Customer Reviews**: Customers can submit feedback and ratings after their service.
## Technologies Used
* **vue.js**
* **Node.js**
* **MySQL**
* **JWT** (JSON Web Token)
* **Paypal**
* **Nodemailer**
## Installation
**Prerequisites**
* **Node.js**: Ensure you have Node.js and npm installed.
* **MySQL Workbench**: Ensure you have MySQL and a local instance of MySQL Workbench installed to manage the databse.
1. **Clone the repository**
   ```bash
   git clone https://github.com/kouthardavids/Icon.git
   cd Icon
   ```
2. **Install NPM packages**
   ```bash
   cd backend
   npm install
   ```
   ```bash
   cd frontend
   npm install
   ```
3. **Setup the MySQL Database**
* Open MySQL Workbench and create a new schema
* Navigate to the "database" directory in the project folder
* Execute the SQL script to create the necessary tables and populate them with the initial data
3. **Run website**
* Run Backend
  ```bash
  mode app.js
  ```
* Run frontend
  ```bash
  npm run serve
  ```
## Credentials for Testing
**Admin Login:**
* Email: `admin@icon.com`
* Password: `Pass123`
**Customer Login:**
* Email: `MarkFGA@gmail.com`
* Password: `Anime4`
## Configuration
To run the project, you need to configure environment files (*.env*) for both backend and frontend.
1.**Backend *.env file***:
```bash
# Khanya's code
DB_HOST=localhost
DB_USER=root
DB_PASS=[your password]
DB_NAME=e_comm 

JWT_SECRET=[youre jwt_secret]

# PayPal Sandbox Credentials
PAYPAL_CLIENT_ID=[your paypal client id]
PAYPAL_CLIENT_SECRET=[your client secret]

# Email credentials for password reset
EMAIL_USER=[your email]
EMAIL_PASS=[your email password]

```
