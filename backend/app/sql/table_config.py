# Breadcrumbs: backend > app > sql > table config
# Purpose: Centralize RRLMS table metadata without keeping the entire table catalog inline in one file.
# Public contract: Exports table metadata lookups and storage-group helpers for backend SQL configuration.
from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from .table_config_entries import LAKEBASE_TABLE_ENTRIES, LAKEHOUSE_TABLE_ENTRIES

StorageType = Literal["lakebase", "lakehouse"]


@dataclass(frozen=True)
class TableConfig:
    logical_name: str
    physical_name: str
    storage_type: StorageType
    description: str


TABLE_PREFIX = "RRLMS_"


# Section: table metadata assembly and lookup

def _table_configs(
    entries: list[tuple[str, str, str]],
    storage_type: StorageType,
) -> list[TableConfig]:
    return [
        TableConfig(
            logical_name=logical_name,
            physical_name=f"{TABLE_PREFIX}{physical_suffix}",
            storage_type=storage_type,
            description=description,
        )
        for logical_name, physical_suffix, description in entries
    ]


LAKEBASE_TABLES = _table_configs(LAKEBASE_TABLE_ENTRIES, "lakebase")
LAKEHOUSE_TABLES = _table_configs(LAKEHOUSE_TABLE_ENTRIES, "lakehouse")
ALL_TABLES = LAKEBASE_TABLES + LAKEHOUSE_TABLES
TABLES_BY_LOGICAL_NAME = {table.logical_name: table for table in ALL_TABLES}
TABLES_BY_PHYSICAL_NAME = {table.physical_name: table for table in ALL_TABLES}


def get_table_config(name: str) -> TableConfig | None:
    return TABLES_BY_LOGICAL_NAME.get(name) or TABLES_BY_PHYSICAL_NAME.get(name)


def get_tables_by_storage_type(storage_type: StorageType) -> list[TableConfig]:
    return [table for table in ALL_TABLES if table.storage_type == storage_type]
