const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all records for user (with filters)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { category, search, family_member_id } = req.query;

    let query = db.supabase
      .from('records')
      .select('*')
      .eq('user_id', req.user.id);

    query = family_member_id
      ? query.eq('family_member_id', family_member_id)
      : query.is('family_member_id', null);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    if (search) {
      const safe = String(search).replace(/[%_,]/g, '');
      if (safe) {
        query = query.or(`title.ilike.%${safe}%,doctor_name.ilike.%${safe}%,hospital_name.ilike.%${safe}%`);
      }
    }

    query = query.order('date', { ascending: false });

    const { data: records, error } = await query;
    if (error) throw error;

    const parsedRecords = (records || []).map(r => ({
      ...r,
      tags: JSON.parse(r.tags || '[]')
    }));

    res.json({ success: true, records: parsedRecords });
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Upload / Add new record
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, category, file_url, doctor_name, hospital_name, date, tags = [], notes, family_member_id } = req.body;

    if (!title || !category || !date) {
      return res.status(400).json({ success: false, message: 'Title, category, and date are required.' });
    }

    const defaultPdfUrl = file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    const { data: inserted, error: insertErr } = await db.supabase
      .from('records')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        title,
        category,
        file_url: defaultPdfUrl,
        doctor_name: doctor_name || '',
        hospital_name: hospital_name || '',
        date,
        tags: JSON.stringify(tags),
        notes: notes || '',
        is_lab_synced: 0
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    // Reward gamification points
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: (userRow?.points || 0) + 20 })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    res.status(201).json({
      success: true,
      message: 'Health record saved to Vault! +20 points earned.',
      record: {
        id: inserted.id,
        title,
        category,
        file_url: defaultPdfUrl,
        doctor_name,
        hospital_name,
        date,
        tags
      }
    });
  } catch (error) {
    console.error('Add record error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Delete record
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('records')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Record deleted from Vault.' });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
