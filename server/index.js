const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());              // Allow requests from frontend
app.use(express.json());      // Parse JSON request bodies

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'PreOrder India API is running 🚀' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
