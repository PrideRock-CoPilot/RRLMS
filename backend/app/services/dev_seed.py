# Breadcrumbs: backend > app > services > dev seed
# Purpose: Compose the local development seed payload from focused domain-specific builders.
# Public contract: Exports dev-seed builders consumed by explicit ops commands that prepare local development data.
from __future__ import annotations

from ..config import Settings
from .dev_seed_access_payloads import build_access_seed_payload
from .dev_seed_reporting_payloads import build_reporting_seed_payload
from .dev_seed_submission_payloads import build_submission_seed_payload
from .dev_seed_support import (
    build_local_dev_admin_role_assignment_record,
    build_local_dev_admin_user_record,
)


# Section: seed payload composition

def build_seed_payload(settings: Settings | None = None) -> dict[str, list[dict[str, object]]]:
    return {
        **build_access_seed_payload(settings),
        **build_reporting_seed_payload(),
        **build_submission_seed_payload(),
    }
