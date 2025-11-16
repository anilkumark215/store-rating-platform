const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { 
  validateUserUpdate,
  validatePasswordUpdate,
  validateUserRegistration
} = require('../middleware/validation');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updatePassword,
  deleteUser
} = require('../controllers/userController');

// All user routes require authentication
router.use(authenticateToken);

// Get all users (Admin only)
router.get('/', authorizeRoles('admin'), getAllUsers);

// Create user (Admin only) 
router.post('/', authorizeRoles('admin'), validateUserRegistration, createUser);

// Get user by ID (Admin or self)
router.get('/:id', (req, res, next) => {
  // Allow users to access their own profile
  if (req.user.role !== 'admin' && req.user.id.toString() !== req.params.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  next();
}, getUserById);

// Update user (Admin or self)
router.put('/:id', (req, res, next) => {
  // Allow users to update their own profile
  if (req.user.role !== 'admin' && req.user.id.toString() !== req.params.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  next();
}, validateUserUpdate, updateUser);

// Update password (Admin or self)
router.put('/:id/password', (req, res, next) => {
  // Allow users to update their own password
  if (req.user.role !== 'admin' && req.user.id.toString() !== req.params.id) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  next();
}, validatePasswordUpdate, updatePassword);

// Delete user (Admin only)
router.delete('/:id', authorizeRoles('admin'), deleteUser);

module.exports = router;
