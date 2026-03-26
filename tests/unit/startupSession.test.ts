import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import {
  clearStartupSnapshot,
  loadStartupSnapshot,
  saveStartupSnapshot,
  STARTUP_SESSION_STORAGE_KEY,
  STARTUP_SESSION_TTL_MS,
} from '@/app/lib/startupSession';
import type { StartupData } from '@/app/lib/startupData';

const STARTUP_DATA_FIXTURE: StartupData = {
  access: {
    actor: {
      actorName: 'Analyst User',
      actorEmail: 'analyst@example.com',
      actorRole: 'ANALYST',
      authMode: 'user',
      hasAccess: true,
      directoryGroups: [],
    },
    pendingAgreements: [],
    accessRequests: [],
  },
  dashboard: {
    auth: {
      actor_name: 'Analyst User',
      actor_role: 'ANALYST',
      actor_email: 'analyst@example.com',
      auth_mode: 'user',
    },
    metrics: {
      my_pending_approvals: 1,
      overdue_approvals: 0,
      overdue_tasks: 0,
      overdue_submissions: 0,
      upcoming_deadlines: 2,
    },
    workload_by_state: [],
    task_backlog_by_state: [],
    pending_approvals: [],
    upcoming_deadlines: [],
  },
};

describe('startupSession', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  it('round-trips a recent startup snapshot', () => {
    saveStartupSnapshot(STARTUP_DATA_FIXTURE);

    expect(loadStartupSnapshot()).toEqual(STARTUP_DATA_FIXTURE);
  });

  it('drops expired startup snapshots', () => {
    window.sessionStorage.setItem(
      STARTUP_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: Date.now() - STARTUP_SESSION_TTL_MS - 1,
        data: STARTUP_DATA_FIXTURE,
      }),
    );

    expect(loadStartupSnapshot()).toBeNull();
    expect(window.sessionStorage.getItem(STARTUP_SESSION_STORAGE_KEY)).toBeNull();
  });

  it('clears the stored snapshot explicitly', () => {
    saveStartupSnapshot(STARTUP_DATA_FIXTURE);

    clearStartupSnapshot();

    expect(loadStartupSnapshot()).toBeNull();
  });
});
