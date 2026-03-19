import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'rrlms.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK(role IN ('ADMIN', 'MANAGER', 'ANALYST', 'REVIEWER')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Payor table (slowly changing dimension)
  db.exec(`
    CREATE TABLE IF NOT EXISTS payors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // States table (slowly changing dimension)
  db.exec(`
    CREATE TABLE IF NOT EXISTS states (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Line of Business table (slowly changing dimension)
  db.exec(`
    CREATE TABLE IF NOT EXISTS lobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Regulatory Bodies table (slowly changing dimension)
  db.exec(`
    CREATE TABLE IF NOT EXISTS regulatory_bodies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // SLA Profiles table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sla_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      review_days INTEGER NOT NULL,
      submission_days INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Holiday Calendar table
  db.exec(`
    CREATE TABLE IF NOT EXISTS holidays (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      is_recurring INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Notification Rules table
  db.exec(`
    CREATE TABLE IF NOT EXISTS notification_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      event_type TEXT NOT NULL,
      recipients TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Report Catalog table
  db.exec(`
    CREATE TABLE IF NOT EXISTS report_catalog (
      id TEXT PRIMARY KEY,
      report_name TEXT NOT NULL,
      payor TEXT NOT NULL,
      state TEXT NOT NULL,
      lob TEXT NOT NULL,
      regulatory_body TEXT NOT NULL,
      frequency TEXT NOT NULL CHECK(frequency IN ('Monthly', 'Quarterly', 'Annually', 'Ad-Hoc')),
      due_day INTEGER,
      sla_profile_id TEXT,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sla_profile_id) REFERENCES sla_profiles(id)
    )
  `);

  // Submission Queue table
  db.exec(`
    CREATE TABLE IF NOT EXISTS submission_queue (
      id TEXT PRIMARY KEY,
      catalog_id TEXT NOT NULL,
      period TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Upcoming Due', 'Overdue', 'Open', 'Completed')),
      assigned_to TEXT,
      priority TEXT CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (catalog_id) REFERENCES report_catalog(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )
  `);

  // Workflows table
  db.exec(`
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL,
      workflow_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Not Started', 'In Progress', 'Completed', 'Blocked')),
      started_at TEXT,
      completed_at TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (submission_id) REFERENCES submission_queue(id)
    )
  `);

  // Tasks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      workflow_id TEXT NOT NULL,
      task_name TEXT NOT NULL,
      assigned_to TEXT,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Open', 'In Progress', 'Completed', 'Blocked')),
      priority TEXT CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
      description TEXT,
      completed_at TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (workflow_id) REFERENCES workflows(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )
  `);

  // Artifacts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS artifacts (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL,
      artifact_name TEXT NOT NULL,
      artifact_type TEXT NOT NULL,
      version TEXT NOT NULL,
      uploaded_by TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (submission_id) REFERENCES submission_queue(id),
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    )
  `);

  // Reviews table
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL,
      reviewer_id TEXT NOT NULL,
      review_type TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Pending', 'Approved', 'Rejected', 'Needs Revision')),
      comments TEXT,
      reviewed_at TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (submission_id) REFERENCES submission_queue(id),
      FOREIGN KEY (reviewer_id) REFERENCES users(id)
    )
  `);

  // Audit Log table
  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      changes TEXT,
      ip_address TEXT,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  console.log('Database schema initialized successfully');
}

export function seedDatabase() {
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, role) VALUES (?, ?, ?, ?)
  `);

  const users = [
    ['admin-1', 'Admin User', 'admin@rrlms.com', 'ADMIN'],
    ['manager-1', 'Sarah Johnson', 'sarah.j@rrlms.com', 'MANAGER'],
    ['analyst-1', 'Mike Chen', 'mike.c@rrlms.com', 'ANALYST'],
    ['analyst-2', 'Emily Davis', 'emily.d@rrlms.com', 'ANALYST'],
    ['reviewer-1', 'John Smith', 'john.s@rrlms.com', 'REVIEWER'],
  ];

  users.forEach(user => insertUser.run(...user));

  const insertPayor = db.prepare(`
    INSERT OR IGNORE INTO payors (name, start_date) VALUES (?, ?)
  `);

  ['Medicaid', 'Medicare', 'Exchange'].forEach(name => {
    insertPayor.run(name, '2024-01-01');
  });

  const insertState = db.prepare(`
    INSERT OR IGNORE INTO states (code, name, start_date) VALUES (?, ?, ?)
  `);

  const states = [
    ['MN', 'Minnesota', '2024-01-01'],
    ['TX', 'Texas', '2024-01-01'],
    ['CA', 'California', '2024-01-01'],
    ['NY', 'New York', '2024-01-01'],
    ['FL', 'Florida', '2024-01-01'],
  ];

  states.forEach(state => insertState.run(...state));

  const insertLob = db.prepare(`
    INSERT OR IGNORE INTO lobs (name, start_date) VALUES (?, ?)
  `);

  ['Individual', 'Group', 'Large Group'].forEach(name => {
    insertLob.run(name, '2024-01-01');
  });

  const insertRegBody = db.prepare(`
    INSERT OR IGNORE INTO regulatory_bodies (name, start_date) VALUES (?, ?)
  `);

  ['SEC', 'FINRA', 'CFTC', 'OCC', 'FDIC'].forEach(name => {
    insertRegBody.run(name, '2024-01-01');
  });

  const insertSLA = db.prepare(`
    INSERT OR IGNORE INTO sla_profiles (id, name, description, review_days, submission_days) VALUES (?, ?, ?, ?, ?)
  `);

  const slaProfiles = [
    ['sla-1', 'Standard SLA', '15 days review, 30 days submission', 15, 30],
    ['sla-2', 'Express SLA', '7 days review, 15 days submission', 7, 15],
    ['sla-3', 'Extended SLA', '30 days review, 60 days submission', 30, 60],
  ];

  slaProfiles.forEach(sla => insertSLA.run(...sla));

  console.log('Database seeded successfully');
}

export default db;
