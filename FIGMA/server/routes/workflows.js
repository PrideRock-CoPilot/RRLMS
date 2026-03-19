import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// GET all workflows for a submission
router.get('/submission/:submissionId', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT * FROM workflows 
      WHERE submission_id = ? AND is_active = 1
      ORDER BY created_at DESC
    `);
    const workflows = stmt.all(req.params.submissionId);
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single workflow
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM workflows WHERE id = ? AND is_active = 1');
    const workflow = stmt.get(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create workflow
router.post('/', (req, res) => {
  try {
    const { id, submission_id, workflow_name, status, started_at, completed_at } = req.body;

    const stmt = db.prepare(`
      INSERT INTO workflows (id, submission_id, workflow_name, status, started_at, completed_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, submission_id, workflow_name, status, started_at, completed_at);

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'workflows', id, JSON.stringify(req.body));

    res.status(201).json({ id, message: 'Workflow created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update workflow
router.put('/:id', (req, res) => {
  try {
    const { workflow_name, status, started_at, completed_at } = req.body;

    const stmt = db.prepare(`
      UPDATE workflows 
      SET workflow_name = ?, status = ?, started_at = ?, completed_at = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(workflow_name, status, started_at, completed_at, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'workflows', req.params.id, JSON.stringify(req.body));

    res.json({ message: 'Workflow updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT deactivate workflow
router.put('/:id/deactivate', (req, res) => {
  try {
    const stmt = db.prepare(`
      UPDATE workflows 
      SET is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'DEACTIVATE', 'workflows', req.params.id, '{}');

    res.json({ message: 'Workflow deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
