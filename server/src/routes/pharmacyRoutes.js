const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all partner pharmacies
router.get('/partners', async (req, res) => {
  try {
    const { data: pharmacies, error } = await db.supabase
      .from('pharmacies')
      .select('*')
      .order('rating', { ascending: false });
    if (error) throw error;
    res.json({ success: true, pharmacies: pharmacies || [] });
  } catch (error) {
    console.error('Get pharmacies error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Search medicine catalog
router.get('/medicines', async (req, res) => {
  try {
    const { search, category, pharmacy_id } = req.query;
    let query = db.supabase
      .from('medicine_catalog')
      .select('*, pharmacies(name, delivery_time_est, discount_percentage)');

    if (pharmacy_id) {
      query = query.eq('pharmacy_id', pharmacy_id);
    }

    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    if (search) {
      const safe = String(search).replace(/[%_,]/g, '');
      if (safe) {
        query = query.or(`name.ilike.%${safe}%,generic_name.ilike.%${safe}%,description.ilike.%${safe}%`);
      }
    }

    const { data: rows, error } = await query;
    if (error) throw error;

    const medicines = (rows || []).map(m => {
      const { pharmacies: p, ...rest } = m;
      return {
        ...rest,
        pharmacy_name: p?.name || null,
        delivery_time_est: p?.delivery_time_est || null,
        discount_percentage: p?.discount_percentage ?? null
      };
    });

    res.json({ success: true, medicines });
  } catch (error) {
    console.error('Search medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Place medicine order
router.post('/orders', authenticateToken, async (req, res) => {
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

    const { data: inserted, error: insertErr } = await db.supabase
      .from('orders')
      .insert({
        user_id: req.user.id,
        pharmacy_id: pharmacy_id || 1,
        items: JSON.stringify(items),
        total_amount: subtotal,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        final_amount: finalAmount,
        status: 'confirmed',
        delivery_address,
        payment_method,
        estimated_delivery: 'Within 45 minutes'
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    // Create notification
    const { error: notifErr } = await db.supabase
      .from('notifications')
      .insert({
        user_id: req.user.id,
        title: 'Medicine Order Placed',
        message: `Your order for ${items.length} items (₹${finalAmount}) has been confirmed. Delivery expected within 45 mins.`,
        type: 'general',
        link_url: '/app/medicines'
      });
    if (notifErr) console.warn('Order notification warning:', notifErr.message);

    // Reward points
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: (userRow?.points || 0) + 30 })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! +30 points earned.',
      orderId: inserted.id,
      finalAmount
    });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user orders
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const { data: orders, error } = await db.supabase
      .from('orders')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const pharmacyIds = [...new Set((orders || []).map(o => o.pharmacy_id).filter(Boolean))];
    let pharmacyMap = {};
    if (pharmacyIds.length > 0) {
      const { data: pharmacies, error: pErr } = await db.supabase
        .from('pharmacies')
        .select('id, name, logo_url')
        .in('id', pharmacyIds);
      if (pErr) throw pErr;
      for (const p of pharmacies || []) pharmacyMap[p.id] = p;
    }

    const parsedOrders = (orders || []).map(o => ({
      ...o,
      pharmacy_name: pharmacyMap[o.pharmacy_id]?.name || null,
      pharmacy_logo: pharmacyMap[o.pharmacy_id]?.logo_url || null,
      items: JSON.parse(o.items || '[]')
    }));

    res.json({ success: true, orders: parsedOrders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
