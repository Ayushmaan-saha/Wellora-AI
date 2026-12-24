const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get notifications for user + Daily tips
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [
      { data: notifications, error: nErr },
      { data: dailyTips, error: tErr },
      { count: unreadCount, error: uErr }
    ] = await Promise.all([
      db.supabase.from('notifications').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false }).limit(20),
      db.supabase.from('daily_tips').select('*').order('created_at', { ascending: false }).limit(5),
      db.supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', req.user.id).eq('is_read', 0)
    ]);

    const firstErr = nErr || tErr || uErr;
    if (firstErr) throw firstErr;

    res.json({
      success: true,
      notifications: notifications || [],
      dailyTips: dailyTips || [],
      unreadCount: unreadCount || 0
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Mark all as read
router.patch('/mark-read', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('notifications')
      .update({ is_read: 1 })
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Clear all notifications
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('notifications')
      .delete()
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Notifications cleared.' });
  } catch (error) {
    console.error('Clear notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
