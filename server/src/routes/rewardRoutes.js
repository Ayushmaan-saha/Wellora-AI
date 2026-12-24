const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all rewards catalog
router.get('/', async (req, res) => {
  try {
    const { data: rewards, error } = await db.supabase
      .from('rewards')
      .select('*')
      .order('points_cost', { ascending: true });
    if (error) throw error;
    res.json({ success: true, rewards: rewards || [] });
  } catch (error) {
    console.error('Get rewards error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Redeem reward with user points
router.post('/:id/redeem', authenticateToken, async (req, res) => {
  try {
    const rewardId = req.params.id;
    const [{ data: user, error: uErr }, { data: reward, error: rErr }] = await Promise.all([
      db.supabase.from('users').select('points').eq('id', req.user.id).maybeSingle(),
      db.supabase.from('rewards').select('*').eq('id', rewardId).maybeSingle()
    ]);
    if (uErr) throw uErr;
    if (rErr) throw rErr;

    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found.' });
    }

    if ((user?.points || 0) < reward.points_cost) {
      return res.status(400).json({ success: false, message: `Insufficient points. You need ${reward.points_cost} points, but have ${user?.points || 0}.` });
    }

    const uniqueCoupon = `${reward.coupon_code}-${Math.floor(1000 + Math.random() * 9000)}`;

    const { error: insertErr } = await db.supabase
      .from('user_rewards')
      .insert({ user_id: req.user.id, reward_id: rewardId, coupon_code: uniqueCoupon });
    if (insertErr) throw insertErr;

    const remainingPoints = user.points - reward.points_cost;
    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: remainingPoints })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    // Notification
    const { error: notifErr } = await db.supabase
      .from('notifications')
      .insert({
        user_id: req.user.id,
        title: 'Reward Coupon Unlocked! 🎉',
        message: `You redeemed ${reward.title}. Use coupon code: ${uniqueCoupon} at checkout.`,
        type: 'reward',
        link_url: '/app/rewards'
      });
    if (notifErr) console.warn('Reward notification warning:', notifErr.message);

    res.json({
      success: true,
      message: 'Reward redeemed successfully! 🎉',
      couponCode: uniqueCoupon,
      remainingPoints
    });
  } catch (error) {
    console.error('Redeem reward error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user's redeemed rewards
router.get('/my-rewards', authenticateToken, async (req, res) => {
  try {
    const { data: rows, error } = await db.supabase
      .from('user_rewards')
      .select('*, rewards(title, partner_name, partner_category, discount_text, description, image_url, expiry_date)')
      .eq('user_id', req.user.id)
      .order('redeemed_at', { ascending: false });
    if (error) throw error;

    const userRewards = (rows || []).map(ur => {
      const { rewards: r, ...rest } = ur;
      return {
        ...rest,
        title: r?.title || null,
        partner_name: r?.partner_name || null,
        partner_category: r?.partner_category || null,
        discount_text: r?.discount_text || null,
        description: r?.description || null,
        image_url: r?.image_url || null,
        expiry_date: r?.expiry_date || null
      };
    });

    res.json({ success: true, userRewards });
  } catch (error) {
    console.error('Get my rewards error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Gamification Leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { data: rows, error } = await db.supabase
      .from('users')
      .select('id, name, points, streak_days, health_score')
      .order('points', { ascending: false })
      .limit(10);
    if (error) throw error;

    const leaders = (rows || []).map(u => ({
      ...u,
      display_name: u.id === 1 ? 'Rahul Sharma' : u.id === 2 ? 'Priya Nair' : u.id === 3 ? 'Amitav Sengupta' : u.name
    }));

    res.json({ success: true, leaderboard: leaders });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
