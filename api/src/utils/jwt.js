const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Generar token de acceso
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'campaigns-blog-api',
    audience: 'campaigns-blog-client'
  });
};

// Generar token de refresh
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Verificar token de acceso
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'campaigns-blog-api',
      audience: 'campaigns-blog-client'
    });
  } catch (error) {
    throw error;
  }
};

// Generar tokens (acceso y refresh)
const generateTokens = (user) => {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken();

  return {
    accessToken,
    refreshToken
  };
};

// Generar token de reset de contraseña
const generatePasswordResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Generar token de verificación de email
const generateEmailVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  generateTokens,
  generatePasswordResetToken,
  generateEmailVerificationToken
};
