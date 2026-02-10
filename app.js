const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const { globalLimiter } = require('./middlewares/rateLimiter');
const globalErrorHandler = require('./middlewares/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use('/api', globalLimiter);
app.use(express.json());
// Static files
app.use('/uploads', express.static('uploads'));
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use(globalErrorHandler);

module.exports = app;
