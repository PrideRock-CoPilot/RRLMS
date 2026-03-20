# Breadcrumbs: backend > app > schemas > request_base
# Purpose: Define the strict request base model shared by backend request payload schemas.
# Public contract: Exports StrictModel for the grouped request schema modules.

from __future__ import annotations

from pydantic import BaseModel, ConfigDict


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")
