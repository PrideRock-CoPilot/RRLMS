from __future__ import annotations

from .access_control import AccessControlRepositoryMixin
from .admin import AdminRepositoryMixin
from .base import RrlmsRepositoryBase
from .reports import ReportRepositoryMixin
from .submissions import SubmissionRepositoryMixin


class RrlmsRepository(
    ReportRepositoryMixin,
    SubmissionRepositoryMixin,
    AccessControlRepositoryMixin,
    AdminRepositoryMixin,
    RrlmsRepositoryBase,
):
    """Composed repository facade for the RRLMS backend."""


__all__ = ["RrlmsRepository"]