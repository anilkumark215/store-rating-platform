const { pool } = require('../config/database');

// Get all ratings
const getAllRatings = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      store_id = '', 
      user_id = '', 
      sortBy = 'created_at', 
      sortOrder = 'desc' 
    } = req.query;

    const offset = (page - 1) * limit;

    // Build WHERE clause for filters
    let whereClause = 'WHERE 1=1';
    const queryParams = [];

    if (store_id) {
      whereClause += ' AND r.store_id = ?';
      queryParams.push(store_id);
    }

    if (user_id) {
      whereClause += ' AND r.user_id = ?';
      queryParams.push(user_id);
    }

    // For normal users, only show their own ratings
    if (req.user.role === 'user') {
      whereClause += ' AND r.user_id = ?';
      queryParams.push(req.user.id);
    }

    // For store owners, only show ratings for their store
    if (req.user.role === 'store_owner' && req.user.store_id) {
      whereClause += ' AND r.store_id = ?';
      queryParams.push(req.user.store_id);
    }

    // Validate sort parameters
    const validSortColumns = ['rating', 'created_at', 'updated_at'];
    const validSortOrders = ['asc', 'desc'];

    const orderBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const order = validSortOrders.includes(sortOrder.toLowerCase()) ? sortOrder.toUpperCase() : 'DESC';

    // Get ratings with user and store information
    const [ratings] = await pool.execute(`
      SELECT 
        r.id, r.rating, r.comment, r.created_at, r.updated_at,
        u.id as user_id, u.name as user_name, u.email as user_email,
        s.id as store_id, s.name as store_name
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      INNER JOIN stores s ON r.store_id = s.id
      ${whereClause}
      ORDER BY r.${orderBy} ${order}
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    // Get total count
    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total 
      FROM ratings r 
      ${whereClause}
    `, queryParams);

    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        ratings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ratings'
    });
  }
};

// Get ratings for a specific store
const getStoreRatings = async (req, res) => {
  try {
    const { id } = req.params; // store_id
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    // Validate sort parameters
    const validSortColumns = ['rating', 'created_at', 'updated_at'];
    const validSortOrders = ['asc', 'desc'];

    const orderBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const order = validSortOrders.includes(sortOrder.toLowerCase()) ? sortOrder.toUpperCase() : 'DESC';

    // Get ratings for the store with user information
    const [ratings] = await pool.execute(`
      SELECT 
        r.id, r.rating, r.comment, r.created_at, r.updated_at,
        u.id as user_id, u.name as user_name
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.${orderBy} ${order}
      LIMIT ? OFFSET ?
    `, [id, parseInt(limit), offset]);

    // Get total count
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM ratings WHERE store_id = ?',
      [id]
    );

    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        ratings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch store ratings'
    });
  }
};

// Submit a rating
const submitRating = async (req, res) => {
  try {
    const { store_id, rating, comment } = req.body;
    const user_id = req.user.id;

    // Check if store exists
    const [stores] = await pool.execute(
      'SELECT id FROM stores WHERE id = ?',
      [store_id]
    );

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Check if user has already rated this store
    const [existingRatings] = await pool.execute(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [user_id, store_id]
    );

    if (existingRatings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this store. Use update to modify your rating.'
      });
    }

    // Submit the rating
    const [result] = await pool.execute(
      'INSERT INTO ratings (user_id, store_id, rating, comment) VALUES (?, ?, ?, ?)',
      [user_id, store_id, rating, comment || null]
    );

    // Update store's average rating and total ratings
    await updateStoreRatingStats(store_id);

    // Get the created rating with related info
    const [newRating] = await pool.execute(`
      SELECT 
        r.id, r.rating, r.comment, r.created_at,
        u.name as user_name,
        s.name as store_name
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      INNER JOIN stores s ON r.store_id = s.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      data: { rating: newRating[0] }
    });

  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit rating'
    });
  }
};

// Update a rating
const updateRating = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    // Check if rating exists and belongs to the user
    const [existingRatings] = await pool.execute(
      'SELECT store_id FROM ratings WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existingRatings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found or you do not have permission to update it'
      });
    }

    const storeId = existingRatings[0].store_id;

    // Build update query
    const updates = [];
    const params = [];

    if (rating !== undefined) {
      updates.push('rating = ?');
      params.push(rating);
    }
    if (comment !== undefined) {
      updates.push('comment = ?');
      params.push(comment);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    params.push(id);

    // Update the rating
    await pool.execute(
      `UPDATE ratings SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      params
    );

    // Update store's average rating and total ratings
    await updateStoreRatingStats(storeId);

    // Get the updated rating with related info
    const [updatedRating] = await pool.execute(`
      SELECT 
        r.id, r.rating, r.comment, r.created_at, r.updated_at,
        u.name as user_name,
        s.name as store_name
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      INNER JOIN stores s ON r.store_id = s.id
      WHERE r.id = ?
    `, [id]);

    res.json({
      success: true,
      message: 'Rating updated successfully',
      data: { rating: updatedRating[0] }
    });

  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update rating'
    });
  }
};

// Delete a rating
const deleteRating = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if rating exists and belongs to the user (or user is admin)
    const [existingRatings] = await pool.execute(
      'SELECT user_id, store_id FROM ratings WHERE id = ?',
      [id]
    );

    if (existingRatings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      });
    }

    const rating = existingRatings[0];

    // Check permissions
    if (req.user.role !== 'admin' && rating.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this rating'
      });
    }

    // Delete the rating
    await pool.execute('DELETE FROM ratings WHERE id = ?', [id]);

    // Update store's average rating and total ratings
    await updateStoreRatingStats(rating.store_id);

    res.json({
      success: true,
      message: 'Rating deleted successfully'
    });

  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete rating'
    });
  }
};

// Helper function to update store rating statistics
const updateStoreRatingStats = async (storeId) => {
  try {
    await pool.execute(`
      UPDATE stores s SET 
        average_rating = (
          SELECT COALESCE(ROUND(AVG(rating), 2), 0.00) 
          FROM ratings r 
          WHERE r.store_id = s.id
        ),
        total_ratings = (
          SELECT COUNT(*) 
          FROM ratings r 
          WHERE r.store_id = s.id
        )
      WHERE s.id = ?
    `, [storeId]);
  } catch (error) {
    console.error('Update store rating stats error:', error);
  }
};

module.exports = {
  getAllRatings,
  getStoreRatings,
  submitRating,
  updateRating,
  deleteRating
};
