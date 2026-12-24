const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all Community Challenges
router.get('/challenges', authenticateToken, async (req, res) => {
  try {
    const [{ data: challenges, error: cErr }, { data: userChallenges, error: ucErr }] = await Promise.all([
      db.supabase.from('challenges').select('*').order('reward_points', { ascending: false }),
      db.supabase.from('user_challenges').select('challenge_id, current_progress, status').eq('user_id', req.user.id)
    ]);
    if (cErr) throw cErr;
    if (ucErr) throw ucErr;

    const userMap = {};
    (userChallenges || []).forEach(uc => {
      userMap[uc.challenge_id] = uc;
    });

    const enriched = (challenges || []).map(c => ({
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
router.post('/challenges/:id/join', authenticateToken, async (req, res) => {
  try {
    const challengeId = req.params.id;
    const { data: existing, error: exErr } = await db.supabase
      .from('user_challenges')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('challenge_id', challengeId)
      .maybeSingle();
    if (exErr) throw exErr;

    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already joined this challenge!' });
    }

    const { error: insertErr } = await db.supabase
      .from('user_challenges')
      .insert({ user_id: req.user.id, challenge_id: challengeId, current_progress: 0, status: 'active' });
    if (insertErr) throw insertErr;

    const { data: challenge } = await db.supabase
      .from('challenges')
      .select('participants_count')
      .eq('id', challengeId)
      .maybeSingle();
    if (challenge) {
      const { error: updErr } = await db.supabase
        .from('challenges')
        .update({ participants_count: (challenge.participants_count || 0) + 1 })
        .eq('id', challengeId);
      if (updErr) throw updErr;
    }

    res.json({ success: true, message: 'Challenge joined! Let us build healthier habits together.' });
  } catch (error) {
    console.error('Join challenge error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Community Posts Feed
router.get('/posts', async (req, res) => {
  try {
    const { category } = req.query;
    let query = db.supabase.from('community_posts').select('*');

    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    const { data: posts, error: pErr } = await query.order('created_at', { ascending: false });
    if (pErr) throw pErr;

    const postIds = (posts || []).map(p => p.id);
    const commentsByPost = {};
    if (postIds.length > 0) {
      const { data: allComments, error: cErr } = await db.supabase
        .from('community_comments')
        .select('*')
        .in('post_id', postIds)
        .order('created_at', { ascending: true });
      if (cErr) throw cErr;
      for (const c of allComments || []) {
        if (!commentsByPost[c.post_id]) commentsByPost[c.post_id] = [];
        commentsByPost[c.post_id].push(c);
      }
    }

    const enrichedPosts = (posts || []).map(p => ({
      ...p,
      comments: commentsByPost[p.id] || []
    }));

    res.json({ success: true, posts: enrichedPosts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create Community Post (with anonymous toggle)
router.post('/posts', authenticateToken, async (req, res) => {
  try {
    const { title, content, category = 'General', is_anonymous = 0 } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const { data: user, error: uErr } = await db.supabase
      .from('users')
      .select('name, points')
      .eq('id', req.user.id)
      .maybeSingle();
    if (uErr) throw uErr;

    const authorName = is_anonymous ? 'Anonymous Member' : (user ? user.name : 'Wellora Member');
    const authorAvatar = is_anonymous ? '' : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120';

    const { data: inserted, error: insertErr } = await db.supabase
      .from('community_posts')
      .insert({
        user_id: req.user.id,
        author_name: authorName,
        author_avatar: authorAvatar,
        is_anonymous: is_anonymous ? 1 : 0,
        category,
        title,
        content,
        likes_count: 0,
        comments_count: 0
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    // Reward points for community contribution
    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: (user?.points || 0) + 20 })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    res.status(201).json({
      success: true,
      message: 'Post published to the Wellora Community! +20 points earned.',
      postId: inserted.id
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Like a post
router.post('/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const { data: post, error: getErr } = await db.supabase
      .from('community_posts')
      .select('likes_count')
      .eq('id', req.params.id)
      .maybeSingle();
    if (getErr) throw getErr;
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const newLikes = (post.likes_count || 0) + 1;
    const { error: updErr } = await db.supabase
      .from('community_posts')
      .update({ likes_count: newLikes })
      .eq('id', req.params.id);
    if (updErr) throw updErr;

    res.json({ success: true, likes_count: newLikes });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Add comment to post
router.post('/posts/:id/comment', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, message: 'Comment content is required.' });
    }

    const { data: user, error: uErr } = await db.supabase
      .from('users')
      .select('name')
      .eq('id', req.user.id)
      .maybeSingle();
    if (uErr) throw uErr;

    const authorName = user ? user.name : 'Community Member';

    const { data: inserted, error: insertErr } = await db.supabase
      .from('community_comments')
      .insert({
        post_id: req.params.id,
        user_id: req.user.id,
        author_name: authorName,
        content
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    const { data: post } = await db.supabase
      .from('community_posts')
      .select('comments_count')
      .eq('id', req.params.id)
      .maybeSingle();
    if (post) {
      const { error: updErr } = await db.supabase
        .from('community_posts')
        .update({ comments_count: (post.comments_count || 0) + 1 })
        .eq('id', req.params.id);
      if (updErr) throw updErr;
    }

    res.status(201).json({
      success: true,
      message: 'Comment added.',
      comment: {
        id: inserted.id,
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
