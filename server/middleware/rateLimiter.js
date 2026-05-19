const rateLimit = require('express-rate-limit');

const isDev = process.env.NODE_ENV !== 'production';

const createLimiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: isDev ? 0 : max, // 0 = unlimited in development
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => isDev,
  });

const authLimiter = createLimiter(15, 10, 'Too many authentication attempts. Please try again in 15 minutes.');
const apiLimiter = createLimiter(15, 200, 'Too many requests from this IP. Please try again later.');
const uploadLimiter = createLimiter(60, 20, 'Too many file uploads. Please try again later.');
const emailLimiter = createLimiter(60, 3, 'Too many email requests. Please try again in an hour.');

module.exports = { authLimiter, apiLimiter, uploadLimiter, emailLimiter };
