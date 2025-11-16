const { pool } = require('../config/database');

// Get all stores
const getAllStores = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      sortBy = 'name', 
      sortOrder = 'asc' 
    } = req.query;

    const offset = (page - 1) * limit;

    // Build WHERE clause for search
    let whereClause = 'WHERE 1=1';
    const queryParams = [];

    if (search) {
      whereClause += ' AND (s.name LIKE ? OR s.address LIKE ?)';
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    // Validate sort parameters
    const validSortColumns = ['name', 'address', 'average_rating', 'total_ratings', 'created_at'];
    const validSortOrders = ['asc', 'desc'];

    const orderBy = validSortColumns.includes(sortBy) ? sortBy : 'name';
    const order = validSortOrders.includes(sortOrder.toLowerCase()) ? sortOrder.toUpperCase() : 'ASC';

    // Get stores with owner information and user's rating (if logged in)
    let query = `
      SELECT 
        s.id, s.name, s.email, s.address, s.average_rating, s.total_ratings, s.created_at,
        u.id as owner_id, u.name as owner_name, u.email as owner_email
    `;

    // Add user's rating if user is authenticated
    if (req.user && req.user.role === 'user') {
      query += `, r.rating as user_rating, r.comment as user_comment, r.id as rating_id`;
    }

    query += ` FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id`;

    // Add user's rating join if user is authenticated
    if (req.user && req.user.role === 'user') {
      query += ` LEFT JOIN ratings r ON s.id = r.store_id AND r.user_id = ?`;
      queryParams.unshift(req.user.id);
    }

    query += ` ${whereClause}
      ORDER BY s.${orderBy} ${order}
      LIMIT ? OFFSET ?`;

    queryParams.push(parseInt(limit), offset);

    const [stores] = await pool.execute(query, queryParams);

    // Get total count
    let countParams = [];
    if (search) {
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.execute(`
      SELECT COUNT(*) as total 
      FROM stores s 
      ${whereClause}
    `, countParams);

    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        stores,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all stores error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stores'
    });
  }
};

// Get store by ID
const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;

    // Get store with owner information and user's rating (if logged in)
    let query = `
      SELECT 
        s.id, s.name, s.email, s.address, s.average_rating, s.total_ratings, s.created_at,
        u.id as owner_id, u.name as owner_name, u.email as owner_email
    `;

    const queryParams = [id];

    // Add user's rating if user is authenticated
    if (req.user && req.user.role === 'user') {
      query += `, r.rating as user_rating, r.comment as user_comment, r.id as rating_id`;
    }

    query += ` FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id`;

    // Add user's rating join if user is authenticated
    if (req.user && req.user.role === 'user') {
      query += ` LEFT JOIN ratings r ON s.id = r.store_id AND r.user_id = ?`;
      queryParams.unshift(req.user.id);
      queryParams.push(id); // Add id again for the WHERE clause
    }

    query += ` WHERE s.id = ?`;

    const [stores] = await pool.execute(query, queryParams);

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const store = stores[0];

    res.json({
      success: true,
      data: { store }
    });

  } catch (error) {
    console.error('Get store by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch store'
    });
  }
};

// Create store (Admin only)
const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Check if store email already exists
    const [existingStores] = await pool.execute(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStores.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Store with this email already exists'
      });
    }

    // If owner_id is provided, verify the user exists and is a store_owner
    if (owner_id) {
      const [owners] = await pool.execute(
        'SELECT id, role FROM users WHERE id = ? AND role = ?',
        [owner_id, 'store_owner']
      );

      if (owners.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid owner ID or user is not a store owner'
        });
      }
    }

    // Create store
    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id || null]
    );

    // Update user's store_id if owner was assigned
    if (owner_id) {
      await pool.execute(
        'UPDATE users SET store_id = ? WHERE id = ?',
        [result.insertId, owner_id]
      );
    }

    // Get created store with owner info
    const [stores] = await pool.execute(`
      SELECT 
        s.id, s.name, s.email, s.address, s.average_rating, s.total_ratings, s.created_at,
        u.id as owner_id, u.name as owner_name, u.email as owner_email
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE s.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: { store: stores[0] }
    });

  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create store'
    });
  }
};

// Update store
const updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address } = req.body;

    // Check if store exists
    const [existingStores] = await pool.execute(
      'SELECT id FROM stores WHERE id = ?',
      [id]
    );

    if (existingStores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Check if email is already taken by another store
    if (email) {
      const [emailCheck] = await pool.execute(
        'SELECT id FROM stores WHERE email = ? AND id != ?',
        [email, id]
      );

      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken by another store'
        });
      }
    }

    // Build update query
    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (email) {
      updates.push('email = ?');
      params.push(email);
    }
    if (address) {
      updates.push('address = ?');
      params.push(address);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    params.push(id);

    await pool.execute(
      `UPDATE stores SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      params
    );

    // Get updated store with owner info
    const [stores] = await pool.execute(`
      SELECT 
        s.id, s.name, s.email, s.address, s.average_rating, s.total_ratings, s.created_at, s.updated_at,
        u.id as owner_id, u.name as owner_name, u.email as owner_email
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE s.id = ?
    `, [id]);

    res.json({
      success: true,
      message: 'Store updated successfully',
      data: { store: stores[0] }
    });

  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update store'
    });
  }
};

// Delete store (Admin only)
const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if store exists
    const [existingStores] = await pool.execute(
      'SELECT id FROM stores WHERE id = ?',
      [id]
    );

    if (existingStores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Delete store (cascade will handle related records)
    await pool.execute('DELETE FROM stores WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Store deleted successfully'
    });

  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete store'
    });
  }
};

// Get dashboard statistics (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get total counts
    const [userCount] = await pool.execute('SELECT COUNT(*) as total FROM users');
    const [storeCount] = await pool.execute('SELECT COUNT(*) as total FROM stores');
    const [ratingCount] = await pool.execute('SELECT COUNT(*) as total FROM ratings');

    res.json({
      success: true,
      data: {
        totalUsers: userCount[0].total,
        totalStores: storeCount[0].total,
        totalRatings: ratingCount[0].total
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

module.exports = {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  getDashboardStats
};
