const path = require('path');
const express = require('express');
const session = require('express-session');
const connectDB = require('./db');
const authRoutes = require('./routes/authRoutes');
const bankRoutes = require('./routes/bankRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    name: 'kodnest_session',
    secret: 'kodnest-banking-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 30 },
  })
);

const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Root URL: redirect to signup so "http://localhost:3000" opens the app
app.get('/', (req, res) => res.redirect('/signup.html'));

app.use('/api', authRoutes);
app.use('/api', bankRoutes);
app.use('/api/*', (req, res) => res.status(404).json({ message: 'API route not found.' }));

// Connect to MongoDB first, then start server so balance_tokens and transactions write to kodnest_banking_db
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} (DB: kodnest_banking_db)`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
