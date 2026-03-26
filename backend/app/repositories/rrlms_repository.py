# Breadcrumbs: backend > app > repositories > rrlms repository
# Purpose: Own the rrlms repository persistence behavior for the backend data layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from .approval_runtime import ApprovalRuntimeRepositoryMixin
from .access_control import AccessControlRepositoryMixin
from .admin import AdminRepositoryMixin
from .base import RrlmsRepositoryBase
from .requests import RequestRepositoryMixin
from .reports import ReportRepositoryMixin
from .submissions import SubmissionRepositoryMixin


class RrlmsRepository(
    ApprovalRuntimeRepositoryMixin,
    ReportRepositoryMixin,
    SubmissionRepositoryMixin,
    AccessControlRepositoryMixin,
    AdminRepositoryMixin,
    RequestRepositoryMixin,
    RrlmsRepositoryBase,
):
    """Composed repository facade for the RRLMS backend."""


__all__ = ["RrlmsRepository"]
