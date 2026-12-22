const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all rewards catalog
router.get('/', (req, res) => {
  try {
    const rewards = db.prepare('SELECT * FROM rewards ORDER BY points_cost ASC').all();
    res.json({ success: true, rewards });
  } catch (error) {
    console.error('Get rewards error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Redeem reward with user points
router.post('/:id/redeem', authenticateToken, (req, res) => {
  try {
    const rewardId = req.params.id;
    const user = db.prepare('SELECT points FROM users WHERE id = ?').get(req.user.id);
    const reward = db.prepare('SELECT * FROM rewards WHERE id = ?').get(rewardId);

    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found.' });
    }

    if (user.points < reward.points_cost) {
      return res.status(400).json({ success: false, message: `Insufficient points. You need ${reward.points_cost} points, but have ${user.points}.` });
    }

    const uniqueCoupon = `${reward.coupon_code}-${Math.floor(1000 + Math.random() * 9000)}`;

    db.prepare(`
      INSERT INTO user_rewards (user_id, reward_id, coupon_code)
      VALUES (?, ?, ?)
    `).run(req.user.id, rewardId, uniqueCoupon);

    // Deduct points
    db.prepare('UPDATE users SET points = points - ? WHERE id = ?').run(reward.points_cost, req.user.id);

    // Notification
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Reward Coupon Unlocked! 🎉', ?, 'reward', '/app/rewards')
    `).run(req.user.id, `You redeemed ${reward.title}. Use coupon code: ${uniqueCoupon} at checkout.`);

    const updatedUser = db.prepare('SELECT points FROM users WHERE id = ?').get(req.user.id);

    res.json({
      success: true,
      message: 'Reward redeemed successfully! 🎉',
      couponCode: uniqueCoupon,
      remainingPoints: updatedUser.points
    });
  } catch (error) {
    console.error('Redeem reward error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user's redeemed rewards
router.get('/my-rewards', authenticateToken, (req, res) => {
  try {
    const userRewards = db.prepare(`
      SELECT ur.*, r.title, r.partner_name, r.partner_category, r.discount_text, r.description, r.image_url, r.expiry_date
      FROM user_rewards ur
      JOIN rewards r ON ur.reward_id = r.id
      WHERE ur.user_id = ?
      ORDER BY ur.redeemed_at DESC
    `).all(req.user.id);

    res.json({ success: true, userRewards });
  } catch (error) {
    console.error('Get my rewards error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Gamification Leaderboard
router.get('/leaderboard', (req, res) => {
  try {
    const leaders = db.prepare(`
      SELECT id, name, points, streak_days, health_score,
             (CASE WHEN id = 1 THEN 'Rahul Sharma' WHEN id = 2 THEN 'Priya Nair' WHEN id = 3 THEN 'Amitav Sengupta' ELSE name END) as display_name
      FROM users
      ORDER BY points DESC
      LIMIT 10
    `).all();

    res.json({ success: true, leaderboard: leaders });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
