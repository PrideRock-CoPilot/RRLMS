# Breadcrumbs: backend > app > repositories > submissions
# Purpose: Own the submissions persistence facade for the backend data layer.
# Public contract: Exports stable submission repository methods used by backend services.
from __future__ import annotations

from .submission_repository_backfill import SubmissionRepositoryBackfillMixin
from .submission_repository_governance import SubmissionRepositoryGovernanceMixin
from .submission_repository_workflow import SubmissionRepositoryWorkflowMixin


# Section: submission repository facade

class SubmissionRepositoryMixin(
    SubmissionRepositoryWorkflowMixin,
    SubmissionRepositoryGovernanceMixin,
    SubmissionRepositoryBackfillMixin,
):
    """Composed submission repository facade."""
