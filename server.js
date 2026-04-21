const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
require('dotenv').config();
const db = require('./database');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname)); // Serve static files (HTML, CSS, JS)

const PEPPER = process.env.PEPPER;
const SALT_ROUNDS = 10;

// ============================================
// SIGNUP ENDPOINT - /signup
// ============================================
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  try {
    // Add pepper to password before hashing
    const peppered_password = password + PEPPER;

    // Hash password with bcrypt
    const hashed_password = await bcrypt.hash(peppered_password, SALT_ROUNDS);

    // Insert into database
    const query = 'INSERT INTO users (username, password) VALUES (?, ?)';
    db.query(query, [username, hashed_password], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({
            success: false,
            message: 'Username already exists'
          });
        }
        console.error('Database error:', err);
        return res.status(500).json({
          success: false,
          message: 'Error creating user'
        });
      }

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        userId: result.insertId,
        username: username
      });
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during signup'
    });
  }
});

// ============================================
// LOGIN ENDPOINT - /login
// ============================================
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required'
    });
  }

  try {
    // Query user from database
    const query = 'SELECT id, username, password FROM users WHERE username = ?';
    db.query(query, [username], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          success: false,
          message: 'Server error during login'
        });
      }

      // Check if user exists
      if (results.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }

      const user = results[0];
      
      // Add pepper to provided password
      const peppered_password = password + PEPPER;

      // Compare provided password with stored hash
      const isPasswordValid = await bcrypt.compare(peppered_password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }

      // Login successful
      res.status(200).json({
        success: true,
        message: 'Login successful',
        userId: user.id,
        username: user.username
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================
app.get('/', (req, res) => {
  res.json({
    message: 'Auth Lab API',
    endpoints: {
      signup: 'POST /signup (username, password)',
      login: 'POST /login (username, password)'
    }
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ POST /signup - User registration`);
  console.log(`✓ POST /login  - User authentication`);
  console.log(`========================================\n`);
});
