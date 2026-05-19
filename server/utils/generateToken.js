const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { JWT_ACCESS_EXPIRES, JWT_REFRESH_EXPIRES } = require('../config/constants');

const generateAccessToken = (userId, role) =>
  jwt.sign({ id: userId, role }, process.env.JWT_ACCESS_SECRET, { expiresIn: JWT_ACCESS_EXPIRES });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES });

const generateRandomToken = () => crypto.randomBytes(32).toString('hex');

const setTokenCookies = (res, accessToken, refreshToken) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearTokenCookies = (res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
};

module.exports = { generateAccessToken, generateRefreshToken, generateRandomToken, setTokenCookies, clearTokenCookies };
