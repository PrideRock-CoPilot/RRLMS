import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// ===== PAYORS =====
router.get('/payors', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM payors WHERE is_active = 1 ORDER BY start_date DESC');
    const payors = stmt.all();
    res.json(payors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/payors', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      INSERT INTO payors (name, start_date, end_date) VALUES (?, ?, ?)
    `);
    const result = stmt.run(name, start_date, end_date || null);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'payors', result.lastInsertRowid.toString(), JSON.stringify(req.body));
    
    res.status(201).json({ id: result.lastInsertRowid, message: 'Payor created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/payors/:id', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      UPDATE payors 
      SET name = ?, start_date = ?, end_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, start_date, end_date || null, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Payor not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'payors', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'Payor updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== STATES =====
router.get('/states', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM states WHERE is_active = 1 ORDER BY code ASC');
    const states = stmt.all();
    res.json(states);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/states', (req, res) => {
  try {
    const { code, name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      INSERT INTO states (code, name, start_date, end_date) VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(code, name, start_date, end_date || null);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'states', result.lastInsertRowid.toString(), JSON.stringify(req.body));
    
    res.status(201).json({ id: result.lastInsertRowid, message: 'State created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/states/:id', (req, res) => {
  try {
    const { code, name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      UPDATE states 
      SET code = ?, name = ?, start_date = ?, end_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(code, name, start_date, end_date || null, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'State not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'states', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'State updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== LOBS =====
router.get('/lobs', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM lobs WHERE is_active = 1 ORDER BY name ASC');
    const lobs = stmt.all();
    res.json(lobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/lobs', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      INSERT INTO lobs (name, start_date, end_date) VALUES (?, ?, ?)
    `);
    const result = stmt.run(name, start_date, end_date || null);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'lobs', result.lastInsertRowid.toString(), JSON.stringify(req.body));
    
    res.status(201).json({ id: result.lastInsertRowid, message: 'LOB created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/lobs/:id', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      UPDATE lobs 
      SET name = ?, start_date = ?, end_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, start_date, end_date || null, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'LOB not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'lobs', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'LOB updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== REGULATORY BODIES =====
router.get('/regulatory-bodies', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM regulatory_bodies WHERE is_active = 1 ORDER BY name ASC');
    const bodies = stmt.all();
    res.json(bodies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/regulatory-bodies', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      INSERT INTO regulatory_bodies (name, start_date, end_date) VALUES (?, ?, ?)
    `);
    const result = stmt.run(name, start_date, end_date || null);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'regulatory_bodies', result.lastInsertRowid.toString(), JSON.stringify(req.body));
    
    res.status(201).json({ id: result.lastInsertRowid, message: 'Regulatory body created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/regulatory-bodies/:id', (req, res) => {
  try {
    const { name, start_date, end_date } = req.body;
    const stmt = db.prepare(`
      UPDATE regulatory_bodies 
      SET name = ?, start_date = ?, end_date = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, start_date, end_date || null, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Regulatory body not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'regulatory_bodies', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'Regulatory body updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== SLA PROFILES =====
router.get('/sla-profiles', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM sla_profiles WHERE is_active = 1 ORDER BY name ASC');
    const profiles = stmt.all();
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/sla-profiles', (req, res) => {
  try {
    const { id, name, description, review_days, submission_days } = req.body;
    const stmt = db.prepare(`
      INSERT INTO sla_profiles (id, name, description, review_days, submission_days)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(id, name, description, review_days, submission_days);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'sla_profiles', id, JSON.stringify(req.body));
    
    res.status(201).json({ id, message: 'SLA profile created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/sla-profiles/:id', (req, res) => {
  try {
    const { name, description, review_days, submission_days } = req.body;
    const stmt = db.prepare(`
      UPDATE sla_profiles 
      SET name = ?, description = ?, review_days = ?, submission_days = ?, 
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, description, review_days, submission_days, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'SLA profile not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'sla_profiles', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'SLA profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== HOLIDAYS =====
router.get('/holidays', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM holidays WHERE is_active = 1 ORDER BY date ASC');
    const holidays = stmt.all();
    res.json(holidays);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/holidays', (req, res) => {
  try {
    const { id, name, date, is_recurring } = req.body;
    const stmt = db.prepare(`
      INSERT INTO holidays (id, name, date, is_recurring) VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, name, date, is_recurring ? 1 : 0);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'holidays', id, JSON.stringify(req.body));
    
    res.status(201).json({ id, message: 'Holiday created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/holidays/:id', (req, res) => {
  try {
    const { name, date, is_recurring } = req.body;
    const stmt = db.prepare(`
      UPDATE holidays 
      SET name = ?, date = ?, is_recurring = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, date, is_recurring ? 1 : 0, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Holiday not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'holidays', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'Holiday updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== NOTIFICATION RULES =====
router.get('/notification-rules', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM notification_rules WHERE is_active = 1 ORDER BY name ASC');
    const rules = stmt.all();
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/notification-rules', (req, res) => {
  try {
    const { id, name, event_type, recipients, enabled } = req.body;
    const stmt = db.prepare(`
      INSERT INTO notification_rules (id, name, event_type, recipients, enabled)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(id, name, event_type, recipients, enabled ? 1 : 0);
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'notification_rules', id, JSON.stringify(req.body));
    
    res.status(201).json({ id, message: 'Notification rule created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/notification-rules/:id', (req, res) => {
  try {
    const { name, event_type, recipients, enabled } = req.body;
    const stmt = db.prepare(`
      UPDATE notification_rules 
      SET name = ?, event_type = ?, recipients = ?, enabled = ?, 
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);
    const result = stmt.run(name, event_type, recipients, enabled ? 1 : 0, req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Notification rule not found' });
    }
    
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'notification_rules', req.params.id, JSON.stringify(req.body));
    
    res.json({ message: 'Notification rule updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
