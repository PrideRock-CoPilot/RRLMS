# Breadcrumbs: backend > app > repositories > repositories
# Purpose: Mark the repositories package boundary and keep imports explicit.
# Public contract: Provides package-level imports only and should stay thin.
"""Persistence layer for the RRLMS backend."""

from .rrlms_repository import RrlmsRepository


__all__ = ["RrlmsRepository"]
