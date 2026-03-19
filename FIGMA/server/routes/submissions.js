import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// GET all active submissions with filters
router.get('/', (req, res) => {
  try {
    const { payor, state, lob, status, regulatoryBody } = req.query;
    
    let query = `
      SELECT sq.*, rc.report_name, rc.payor, rc.state, rc.lob, rc.regulatory_body
      FROM submission_queue sq
      JOIN report_catalog rc ON sq.catalog_id = rc.id
      WHERE sq.is_active = 1
    `;
    
    const params = [];
    
    if (payor) {
      query += ` AND rc.payor = ?`;
      params.push(payor);
    }
    if (state) {
      query += ` AND rc.state = ?`;
      params.push(state);
    }
    if (lob) {
      query += ` AND rc.lob = ?`;
      params.push(lob);
    }
    if (status) {
      query += ` AND sq.status = ?`;
      params.push(status);
    }
    if (regulatoryBody) {
      query += ` AND rc.regulatory_body = ?`;
      params.push(regulatoryBody);
    }
    
    query += ` ORDER BY sq.due_date ASC`;
    
    const stmt = db.prepare(query);
    const submissions = stmt.all(...params);
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single submission by ID
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT sq.*, rc.report_name, rc.payor, rc.state, rc.lob, rc.regulatory_body
      FROM submission_queue sq
      JOIN report_catalog rc ON sq.catalog_id = rc.id
      WHERE sq.id = ? AND sq.is_active = 1
    `);
    const submission = stmt.get(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    res.json(submission);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new submission
router.post('/', (req, res) => {
  try {
    const {
      id,
      catalog_id,
      period,
      due_date,
      status,
      assigned_to,
      priority
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO submission_queue (
        id, catalog_id, period, due_date, status, assigned_to, priority
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, catalog_id, period, due_date, status, assigned_to, priority);

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'submission_queue', id, JSON.stringify(req.body));

    res.status(201).json({ id, message: 'Submission created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update submission
router.put('/:id', (req, res) => {
  try {
    const {
      period,
      due_date,
      status,
      assigned_to,
      priority
    } = req.body;

    const stmt = db.prepare(`
      UPDATE submission_queue 
      SET period = ?, due_date = ?, status = ?, assigned_to = ?, priority = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(period, due_date, status, assigned_to, priority, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'submission_queue', req.params.id, JSON.stringify(req.body));

    res.json({ message: 'Submission updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT soft delete
router.put('/:id/deactivate', (req, res) => {
  try {
    const stmt = db.prepare(`
      UPDATE submission_queue 
      SET is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'DEACTIVATE', 'submission_queue', req.params.id, '{}');

    res.json({ message: 'Submission deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET submission statistics for reports
router.get('/stats/overview', (req, res) => {
  try {
    const { payor, state, lob, status, regulatoryBody } = req.query;
    
    let whereClause = 'WHERE sq.is_active = 1';
    const params = [];
    
    if (payor) {
      whereClause += ` AND rc.payor = ?`;
      params.push(payor);
    }
    if (state) {
      whereClause += ` AND rc.state = ?`;
      params.push(state);
    }
    if (lob) {
      whereClause += ` AND rc.lob = ?`;
      params.push(lob);
    }
    if (status) {
      whereClause += ` AND sq.status = ?`;
      params.push(status);
    }
    if (regulatoryBody) {
      whereClause += ` AND rc.regulatory_body = ?`;
      params.push(regulatoryBody);
    }

    const stmt = db.prepare(`
      SELECT 
        sq.status,
        COUNT(*) as count
      FROM submission_queue sq
      JOIN report_catalog rc ON sq.catalog_id = rc.id
      ${whereClause}
      GROUP BY sq.status
    `);
    
    const stats = stmt.all(...params);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
