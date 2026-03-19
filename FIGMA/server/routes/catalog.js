import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// GET all active report catalog entries
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT * FROM report_catalog 
      WHERE is_active = 1 
      ORDER BY created_at DESC
    `);
    const catalog = stmt.all();
    res.json(catalog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single catalog entry by ID
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM report_catalog WHERE id = ? AND is_active = 1');
    const entry = stmt.get(req.params.id);
    if (!entry) {
      return res.status(404).json({ error: 'Catalog entry not found' });
    }
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new catalog entry
router.post('/', (req, res) => {
  try {
    const {
      id,
      report_name,
      payor,
      state,
      lob,
      regulatory_body,
      frequency,
      due_day,
      sla_profile_id,
      description
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO report_catalog (
        id, report_name, payor, state, lob, regulatory_body, 
        frequency, due_day, sla_profile_id, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      id,
      report_name,
      payor,
      state,
      lob,
      regulatory_body,
      frequency,
      due_day,
      sla_profile_id,
      description
    );

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'report_catalog', id, JSON.stringify(req.body));

    res.status(201).json({ id, message: 'Catalog entry created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update catalog entry
router.put('/:id', (req, res) => {
  try {
    const {
      report_name,
      payor,
      state,
      lob,
      regulatory_body,
      frequency,
      due_day,
      sla_profile_id,
      description
    } = req.body;

    const stmt = db.prepare(`
      UPDATE report_catalog 
      SET report_name = ?, payor = ?, state = ?, lob = ?, regulatory_body = ?,
          frequency = ?, due_day = ?, sla_profile_id = ?, description = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(
      report_name,
      payor,
      state,
      lob,
      regulatory_body,
      frequency,
      due_day,
      sla_profile_id,
      description,
      req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Catalog entry not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'report_catalog', req.params.id, JSON.stringify(req.body));

    res.json({ message: 'Catalog entry updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT soft delete (set is_active = 0)
router.put('/:id/deactivate', (req, res) => {
  try {
    const stmt = db.prepare(`
      UPDATE report_catalog 
      SET is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Catalog entry not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'DEACTIVATE', 'report_catalog', req.params.id, '{}');

    res.json({ message: 'Catalog entry deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
