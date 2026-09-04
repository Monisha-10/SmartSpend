import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set. Using a fallback secret is insecure in production.');
}

export const authMiddleware = (req, res, next) => {
  try {
    // Accept token from Authorization header, x-access-token header, or query param
    let token = req.headers.authorization?.split(' ')[1] || req.headers['x-access-token'] || req.query.token;

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Sanitize token if it's wrapped in quotes
    if (typeof token === 'string') {
      token = token.trim();
      if (token.startsWith('"') && token.endsWith('"')) {
        token = token.slice(1, -1);
      }
    }

    const decoded = jwt.verify(token, JWT_SECRET || 'supersecret');
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message || error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};
