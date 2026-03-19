import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// GET audit logs with filtering
router.get('/', (req, res) => {
  try {
    const { user_id, action, entity_type, start_date, end_date, limit = 100, offset = 0 } = req.query;
    
    let query = 'SELECT al.*, u.name as user_name FROM audit_log al JOIN users u ON al.user_id = u.id WHERE 1=1';
    const params = [];
    
    if (user_id) {
      query += ' AND al.user_id = ?';
      params.push(user_id);
    }
    if (action) {
      query += ' AND al.action = ?';
      params.push(action);
    }
    if (entity_type) {
      query += ' AND al.entity_type = ?';
      params.push(entity_type);
    }
    if (start_date) {
      query += ' AND al.timestamp >= ?';
      params.push(start_date);
    }
    if (end_date) {
      query += ' AND al.timestamp <= ?';
      params.push(end_date);
    }
    
    query += ' ORDER BY al.timestamp DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const stmt = db.prepare(query);
    const logs = stmt.all(...params);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM audit_log WHERE 1=1';
    const countParams = [];
    
    if (user_id) {
      countQuery += ' AND user_id = ?';
      countParams.push(user_id);
    }
    if (action) {
      countQuery += ' AND action = ?';
      countParams.push(action);
    }
    if (entity_type) {
      countQuery += ' AND entity_type = ?';
      countParams.push(entity_type);
    }
    if (start_date) {
      countQuery += ' AND timestamp >= ?';
      countParams.push(start_date);
    }
    if (end_date) {
      countQuery += ' AND timestamp <= ?';
      countParams.push(end_date);
    }
    
    const countStmt = db.prepare(countQuery);
    const { total } = countStmt.get(...countParams);
    
    res.json({
      logs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + logs.length < total
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET audit log statistics
router.get('/stats', (req, res) => {
  try {
    const actionStats = db.prepare(`
      SELECT action, COUNT(*) as count
      FROM audit_log
      GROUP BY action
      ORDER BY count DESC
    `).all();
    
    const entityStats = db.prepare(`
      SELECT entity_type, COUNT(*) as count
      FROM audit_log
      GROUP BY entity_type
      ORDER BY count DESC
    `).all();
    
    const userStats = db.prepare(`
      SELECT u.name, COUNT(*) as count
      FROM audit_log al
      JOIN users u ON al.user_id = u.id
      GROUP BY al.user_id
      ORDER BY count DESC
      LIMIT 10
    `).all();
    
    res.json({
      byAction: actionStats,
      byEntity: entityStats,
      byUser: userStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
