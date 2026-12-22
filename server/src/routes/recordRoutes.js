const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all records for user (with filters)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { category, search, family_member_id } = req.query;
    let query = 'SELECT * FROM records WHERE user_id = ?';
    const params = [req.user.id];

    if (family_member_id) {
      query += ' AND family_member_id = ?';
      params.push(family_member_id);
    } else {
      query += ' AND family_member_id IS NULL';
    }

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (title LIKE ? OR doctor_name LIKE ? OR hospital_name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY date DESC';

    const records = db.prepare(query).all(...params);

    const parsedRecords = records.map(r => ({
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
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, category, file_url, doctor_name, hospital_name, date, tags = [], notes, family_member_id } = req.body;

    if (!title || !category || !date) {
      return res.status(400).json({ success: false, message: 'Title, category, and date are required.' });
    }

    const defaultPdfUrl = file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    const result = db.prepare(`
      INSERT INTO records (
        user_id, family_member_id, title, category, file_url, doctor_name,
        hospital_name, date, tags, notes, is_lab_synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      req.user.id,
      family_member_id || null,
      title,
      category,
      defaultPdfUrl,
      doctor_name || '',
      hospital_name || '',
      date,
      JSON.stringify(tags),
      notes || ''
    );

    // Reward gamification points
    db.prepare('UPDATE users SET points = points + 20 WHERE id = ?').run(req.user.id);

    res.status(201).json({
      success: true,
      message: 'Health record saved to Vault! +20 points earned.',
      record: {
        id: result.lastInsertRowid,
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
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM records WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Record deleted from Vault.' });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
