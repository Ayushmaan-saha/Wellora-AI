const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all partner pharmacies
router.get('/partners', (req, res) => {
  try {
    const pharmacies = db.prepare('SELECT * FROM pharmacies ORDER BY rating DESC').all();
    res.json({ success: true, pharmacies });
  } catch (error) {
    console.error('Get pharmacies error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Search medicine catalog
router.get('/medicines', (req, res) => {
  try {
    const { search, category, pharmacy_id } = req.query;
    let query = 'SELECT m.*, p.name as pharmacy_name, p.delivery_time_est, p.discount_percentage FROM medicine_catalog m LEFT JOIN pharmacies p ON m.pharmacy_id = p.id WHERE 1=1';
    const params = [];

    if (pharmacy_id) {
      query += ' AND m.pharmacy_id = ?';
      params.push(pharmacy_id);
    }

    if (category && category !== 'All') {
      query += ' AND m.category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (m.name LIKE ? OR m.generic_name LIKE ? OR m.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const medicines = db.prepare(query).all(...params);
    res.json({ success: true, medicines });
  } catch (error) {
    console.error('Search medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Place medicine order
router.post('/orders', authenticateToken, (req, res) => {
  try {
    const { pharmacy_id, items, delivery_address, payment_method = 'UPI' } = req.body;

    if (!items || !items.length || !delivery_address) {
      return res.status(400).json({ success: false, message: 'Cart items and delivery address are required.' });
    }

    let subtotal = 0;
    items.forEach(item => {
      subtotal += (item.discounted_price || item.price) * item.quantity;
    });

    const discountAmount = Math.round(subtotal * 0.15);
    const deliveryFee = subtotal > 500 ? 0 : 40;
    const finalAmount = subtotal - discountAmount + deliveryFee;

    const result = db.prepare(`
      INSERT INTO orders (
        user_id, pharmacy_id, items, total_amount, discount_amount,
        delivery_fee, final_amount, status, delivery_address, payment_method, estimated_delivery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?, 'Within 45 minutes')
    `).run(
      req.user.id,
      pharmacy_id || 1,
      JSON.stringify(items),
      subtotal,
      discountAmount,
      deliveryFee,
      finalAmount,
      delivery_address,
      payment_method
    );

    // Create notification
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Medicine Order Placed', ?, 'general', '/app/medicines')
    `).run(req.user.id, `Your order for ${items.length} items (₹${finalAmount}) has been confirmed. Delivery expected within 45 mins.`);

    // Reward points
    db.prepare('UPDATE users SET points = points + 30 WHERE id = ?').run(req.user.id);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! +30 points earned.',
      orderId: result.lastInsertRowid,
      finalAmount
    });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user orders
router.get('/orders', authenticateToken, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT o.*, p.name as pharmacy_name, p.logo_url as pharmacy_logo
      FROM orders o
      LEFT JOIN pharmacies p ON o.pharmacy_id = p.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `).all(req.user.id);

    const parsedOrders = orders.map(o => ({
      ...o,
      items: JSON.parse(o.items || '[]')
    }));

    res.json({ success: true, orders: parsedOrders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
