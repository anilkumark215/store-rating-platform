const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles, authorizeRatingAccess } = require('../middleware/auth');
const { 
  validateRating,
  validateRatingUpdate
} = require('../middleware/validation');
const {
  getAllRatings,
  getStoreRatings,
  submitRating,
  updateRating,
  deleteRating
} = require('../controllers/ratingController');

// All rating routes require authentication
router.use(authenticateToken);

// Get all ratings (role-based filtering applied in controller)
router.get('/', getAllRatings);

// Get ratings for a specific store
router.get('/store/:id', getStoreRatings);

// Submit a rating (Normal users only)
router.post('/', authorizeRoles('user'), validateRating, submitRating);

// Update a rating (User who created it or Admin)
router.put('/:id', (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  return authorizeRatingAccess(req, res, next);
}, validateRatingUpdate, updateRating);

// Delete a rating (User who created it or Admin)
router.delete('/:id', (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  return authorizeRatingAccess(req, res, next);
}, deleteRating);

module.exports = router;
