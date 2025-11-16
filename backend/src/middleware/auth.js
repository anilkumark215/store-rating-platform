const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access token is required' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const [users] = await pool.execute(
      'SELECT id, name, email, role, store_id FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token - user not found' 
      });
    }

    // Attach user to request
    req.user = users[0];
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
    }

    console.error('Authentication error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Authentication failed' 
    });
  }
};

// Middleware to check user roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Required roles: ${roles.join(', ')}` 
      });
    }

    next();
  };
};

// Middleware to check if user can access specific store
const authorizeStoreAccess = async (req, res, next) => {
  try {
    const storeId = req.params.id || req.body.store_id;

    // Admin can access all stores
    if (req.user.role === 'admin') {
      return next();
    }

    // Store owner can only access their own store
    if (req.user.role === 'store_owner') {
      if (req.user.store_id && req.user.store_id.toString() === storeId.toString()) {
        return next();
      } else {
        return res.status(403).json({ 
          success: false, 
          message: 'You can only access your own store' 
        });
      }
    }

    // Normal users can view stores but not modify
    if (req.method === 'GET') {
      return next();
    }

    return res.status(403).json({ 
      success: false, 
      message: 'Insufficient permissions' 
    });

  } catch (error) {
    console.error('Store authorization error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Authorization failed' 
    });
  }
};

// Middleware to check if user can access specific rating
const authorizeRatingAccess = async (req, res, next) => {
  try {
    const ratingId = req.params.id;

    // Admin can access all ratings
    if (req.user.role === 'admin') {
      return next();
    }

    // Get rating details
    const [ratings] = await pool.execute(
      'SELECT user_id, store_id FROM ratings WHERE id = ?',
      [ratingId]
    );

    if (ratings.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Rating not found' 
      });
    }

    const rating = ratings[0];

    // User can access their own ratings
    if (req.user.role === 'user' && rating.user_id === req.user.id) {
      return next();
    }

    // Store owner can view ratings for their store
    if (req.user.role === 'store_owner' && req.user.store_id === rating.store_id) {
      return next();
    }

    return res.status(403).json({ 
      success: false, 
      message: 'You can only access your own ratings' 
    });

  } catch (error) {
    console.error('Rating authorization error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Authorization failed' 
    });
  }
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  authorizeStoreAccess,
  authorizeRatingAccess
};
