const mysql = require('mysql');
require('dotenv').config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

connection.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    setTimeout(() => connection.connect(), 2000);
  } else {
    console.log('✓ Connected to MySQL database (auth_lab)');
  }
});

module.exports = connection;
