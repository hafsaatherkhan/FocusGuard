require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const { apiLimiter } = require('./middleware/rateLimiter');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const blocklistRoutes = require('./routes/blocklistRoutes');
const quotesRoutes = require('./routes/quotesRoutes');



const app = express();
const PORT = process.env.PORT || 3001;

// Security and utility middleware
app.use(helmet());
app.use(cors({
  origin: true, // adjust for production domain
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Global Rate Limiter
app.use('/api/', apiLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/blocklist', blocklistRoutes);
app.use('/api/quotes', quotesRoutes);



// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
