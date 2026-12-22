const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all Community Challenges
router.get('/challenges', authenticateToken, (req, res) => {
  try {
    const challenges = db.prepare('SELECT * FROM challenges ORDER BY reward_points DESC').all();

    // Check which challenges the user has joined
    const userChallenges = db.prepare('SELECT challenge_id, current_progress, status FROM user_challenges WHERE user_id = ?').all(req.user.id);
    const userMap = {};
    userChallenges.forEach(uc => {
      userMap[uc.challenge_id] = uc;
    });

    const enriched = challenges.map(c => ({
      ...c,
      isJoined: Boolean(userMap[c.id]),
      userProgress: userMap[c.id] ? userMap[c.id].current_progress : 0,
      userStatus: userMap[c.id] ? userMap[c.id].status : 'not_joined'
    }));

    res.json({ success: true, challenges: enriched });
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Join a Challenge
router.post('/challenges/:id/join', authenticateToken, (req, res) => {
  try {
    const challengeId = req.params.id;
    const existing = db.prepare('SELECT id FROM user_challenges WHERE user_id = ? AND challenge_id = ?').get(req.user.id, challengeId);

    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already joined this challenge!' });
    }

    db.prepare(`
      INSERT INTO user_challenges (user_id, challenge_id, current_progress, status)
      VALUES (?, ?, 0, 'active')
    `).run(req.user.id, challengeId);

    db.prepare('UPDATE challenges SET participants_count = participants_count + 1 WHERE id = ?').run(challengeId);

    res.json({ success: true, message: 'Challenge joined! Let us build healthier habits together.' });
  } catch (error) {
    console.error('Join challenge error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Community Posts Feed
router.get('/posts', (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM community_posts WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY created_at DESC';

    const posts = db.prepare(query).all(...params);

    // Fetch comments for each post
    const getComments = db.prepare('SELECT * FROM community_comments WHERE post_id = ? ORDER BY created_at ASC');
    const enrichedPosts = posts.map(p => ({
      ...p,
      comments: getComments.all(p.id)
    }));

    res.json({ success: true, posts: enrichedPosts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create Community Post (with anonymous toggle)
router.post('/posts', authenticateToken, (req, res) => {
  try {
    const { title, content, category = 'General', is_anonymous = 0 } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
    const authorName = is_anonymous ? 'Anonymous Member' : (user ? user.name : 'Wellora Member');
    const authorAvatar = is_anonymous ? '' : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120';

    const result = db.prepare(`
      INSERT INTO community_posts (
        user_id, author_name, author_avatar, is_anonymous, category, title, content, likes_count, comments_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)
    `).run(
      req.user.id,
      authorName,
      authorAvatar,
      is_anonymous ? 1 : 0,
      category,
      title,
      content
    );

    // Reward points for community contribution
    db.prepare('UPDATE users SET points = points + 20 WHERE id = ?').run(req.user.id);

    res.status(201).json({
      success: true,
      message: 'Post published to the Wellora Community! +20 points earned.',
      postId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Like a post
router.post('/posts/:id/like', authenticateToken, (req, res) => {
  try {
    db.prepare('UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = ?').run(req.params.id);
    const post = db.prepare('SELECT likes_count FROM community_posts WHERE id = ?').get(req.params.id);
    res.json({ success: true, likes_count: post.likes_count });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Add comment to post
router.post('/posts/:id/comment', authenticateToken, (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, message: 'Comment content is required.' });
    }

    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);
    const authorName = user ? user.name : 'Community Member';

    const result = db.prepare(`
      INSERT INTO community_comments (post_id, user_id, author_name, content)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, req.user.id, authorName, content);

    db.prepare('UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = ?').run(req.params.id);

    res.status(201).json({
      success: true,
      message: 'Comment added.',
      comment: {
        id: result.lastInsertRowid,
        post_id: req.params.id,
        author_name: authorName,
        content,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
