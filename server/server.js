import express from 'express';
import cors from 'cors';
import { initializeDatabase, seedDatabase } from './database/schema.js';

// Import routes
import catalogRoutes from './routes/catalog.js';
import submissionsRoutes from './routes/submissions.js';
import workflowsRoutes from './routes/workflows.js';
import tasksRoutes from './routes/tasks.js';
import configRoutes from './routes/config.js';
import auditRoutes from './routes/audit.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();
seedDatabase();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RRLMS API is running' });
});

// API routes
app.use('/api/catalog', catalogRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/workflows', workflowsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/config', configRoutes);
app.use('/api/audit', auditRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`RRLMS API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;
