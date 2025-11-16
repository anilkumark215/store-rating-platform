const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles, authorizeStoreAccess } = require('../middleware/auth');
const { 
  validateStoreCreation,
  validateStoreUpdate
} = require('../middleware/validation');
const {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  getDashboardStats
} = require('../controllers/storeController');

// Public route for browsing stores (but better experience when authenticated)
router.get('/', (req, res, next) => {
  // Try to authenticate but don't fail if no token
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    return authenticateToken(req, res, next);
  }
  next();
}, getAllStores);

router.get('/:id', (req, res, next) => {
  // Try to authenticate but don't fail if no token
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    return authenticateToken(req, res, next);
  }
  next();
}, getStoreById);

// Protected routes
router.use(authenticateToken);

// Admin dashboard stats
router.get('/admin/dashboard-stats', authorizeRoles('admin'), getDashboardStats);

// Create store (Admin only)
router.post('/', authorizeRoles('admin'), validateStoreCreation, createStore);

// Update store (Admin or Store Owner)
router.put('/:id', (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  if (req.user.role === 'store_owner') {
    return authorizeStoreAccess(req, res, next);
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied'
  });
}, validateStoreUpdate, updateStore);

// Delete store (Admin only)
router.delete('/:id', authorizeRoles('admin'), deleteStore);

module.exports = router;
