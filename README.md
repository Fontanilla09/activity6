# Auth Lab - Secure Authentication System

A Node.js application implementing user authentication with bcrypt hashing and pepper-based security.

## Prerequisites

- Node.js (v12 or higher)
- MySQL server running on localhost:3306
- Database created (auth_lab) with users table

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
   - Open `.env` file
   - Update database credentials if needed
   - The PEPPER secret is already configured

3. **Verify database setup:**
   - Ensure `auth_lab` database exists
   - Run the `setup_auth_db.sql` script to create the users table

## Running the Application

```bash
npm start
```

Server will start on `http://localhost:3000`

## API Endpoints

### 1. User Registration - POST /signup

Register a new user with username and password.

**Request:**
```json
{
  "username": "john_doe",
  "password": "securePassword123"
}
```

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "userId": 1,
  "username": "john_doe"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Username already exists"
}
```

### 2. User Login - POST /login

Authenticate a user with credentials.

**Request:**
```json
{
  "username": "john_doe",
  "password": "securePassword123"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "userId": 1,
  "username": "john_doe"
}
```

**Response (Error - 401):**
```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

## Security Features

### 1. Password Hashing
- Uses **bcryptjs** library (SALT_ROUNDS: 10)
- Passwords are never stored in plain text
- Each password is uniquely salted and hashed

### 2. Pepper Implementation
- A secret PEPPER value is appended to every password before hashing
- Stored in `.env` file (never committed to version control)
- Format: `password + PEPPER → bcrypt → stored hash`

### 3. Login Validation
- Extracts stored hash from database
- Applies PEPPER to provided password
- Uses bcrypt.compare() to validate credentials
- Rejects both invalid passwords and non-existent users

### 4. Database Security
- Username field is UNIQUE (prevents duplicate accounts)
- Passwords stored as 255-char VARCHAR (supports full hash length)
- Timestamps for user record tracking

## Testing with cURL

### Test Signup
```bash
curl -X POST http://localhost:3000/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"Test123"}'
```

### Test Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"Test123"}'
```

### Test Invalid Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"WrongPassword"}'
```

## File Structure

```
activity6/
├── package.json          # Node.js dependencies
├── .env                  # Environment variables (PEPPER secret)
├── .gitignore           # Git ignore rules
├── server.js            # Main Express application
├── database.js          # MySQL connection module
├── setup_auth_db.sql    # Database setup script
└── README.md            # This file
```

## Next Steps

1. Install dependencies: `npm install`
2. Ensure MySQL is running
3. Verify the auth_lab database is created
4. Start the server: `npm start`
5. Test endpoints using cURL or Postman

## Notes

- Passwords must be at least 6 characters
- The PEPPER value should be kept secret
- Never commit .env to version control
- For production, consider additional security measures (HTTPS, rate limiting, CORS, etc.)
