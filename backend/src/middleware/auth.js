const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'WeddingPlatformSuperSecretKeyThatIsAtLeast256BitsLongForHS256Algorithm2024';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h';

function generateToken(userId, email) {
  return jwt.sign(
    { sub: userId.toString(), email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRATION }
  );
}

/**
 * JWT authentication middleware.
 * Extracts Bearer token from Authorization header, verifies it,
 * and attaches the full user object to req.user.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = parseInt(decoded.sub, 10);

    const user = queryOne('SELECT * FROM users WHERE id = ?', [userId]);

    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

module.exports = { authenticate, generateToken, JWT_SECRET };
