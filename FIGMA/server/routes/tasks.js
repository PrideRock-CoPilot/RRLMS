import express from 'express';
import db from '../database/schema.js';

const router = express.Router();

// GET all tasks for a workflow
router.get('/workflow/:workflowId', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT * FROM tasks 
      WHERE workflow_id = ? AND is_active = 1
      ORDER BY due_date ASC
    `);
    const tasks = stmt.all(req.params.workflowId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET tasks assigned to a user
router.get('/user/:userId', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT * FROM tasks 
      WHERE assigned_to = ? AND is_active = 1
      ORDER BY due_date ASC
    `);
    const tasks = stmt.all(req.params.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single task
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM tasks WHERE id = ? AND is_active = 1');
    const task = stmt.get(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create task
router.post('/', (req, res) => {
  try {
    const {
      id,
      workflow_id,
      task_name,
      assigned_to,
      due_date,
      status,
      priority,
      description,
      completed_at
    } = req.body;

    const stmt = db.prepare(`
      INSERT INTO tasks (
        id, workflow_id, task_name, assigned_to, due_date, 
        status, priority, description, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      workflow_id,
      task_name,
      assigned_to,
      due_date,
      status,
      priority,
      description,
      completed_at
    );

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'CREATE', 'tasks', id, JSON.stringify(req.body));

    res.status(201).json({ id, message: 'Task created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update task
router.put('/:id', (req, res) => {
  try {
    const {
      task_name,
      assigned_to,
      due_date,
      status,
      priority,
      description,
      completed_at
    } = req.body;

    const stmt = db.prepare(`
      UPDATE tasks 
      SET task_name = ?, assigned_to = ?, due_date = ?, status = ?, 
          priority = ?, description = ?, completed_at = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(
      task_name,
      assigned_to,
      due_date,
      status,
      priority,
      description,
      completed_at,
      req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'UPDATE', 'tasks', req.params.id, JSON.stringify(req.body));

    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT deactivate task
router.put('/:id/deactivate', (req, res) => {
  try {
    const stmt = db.prepare(`
      UPDATE tasks 
      SET is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND is_active = 1
    `);

    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Log audit trail
    const auditStmt = db.prepare(`
      INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
      VALUES (?, ?, ?, ?, ?)
    `);
    auditStmt.run('admin-1', 'DEACTIVATE', 'tasks', req.params.id, '{}');

    res.json({ message: 'Task deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
