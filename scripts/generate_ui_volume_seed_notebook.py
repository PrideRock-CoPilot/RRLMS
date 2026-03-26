"""
Breadcrumbs: scripts > generate ui volume seed notebook
Purpose: Generate the Databricks notebook artifact that seeds large-list UI-volume data one table cell at a time.
Public contract: Run this script locally when the operator notebook needs to be refreshed after seed-table or payload changes.
"""
from __future__ import annotations

import json
from pathlib import Path
import sys
from textwrap import dedent
from typing import Any

if "__file__" not in globals():
    raise RuntimeError(
        "This is a local generator script, not a Databricks notebook. "
        "Open databricks/notebooks/ui_volume_seed.ipynb in Databricks instead."
    )

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.ops.runtime_seed import SEED_TABLE_MAP


OUTPUT_PATH = REPO_ROOT / "databricks" / "notebooks" / "ui_volume_seed.ipynb"
DEFAULT_REPO_ROOT = "/Workspace/Users/<your-email>/regreport"


def _markdown_cell(body: str) -> dict[str, Any]:
    normalized = dedent(body).strip("\n")
    return {
        "cell_type": "markdown",
        "metadata": {},
        "source": normalized.splitlines(keepends=True),
    }


def _code_cell(body: str) -> dict[str, Any]:
    normalized = dedent(body).strip("\n")
    return {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": normalized.splitlines(keepends=True),
    }


def build_notebook_payload() -> dict[str, Any]:
    cells: list[dict[str, Any]] = [
        _markdown_cell(
            f"""
            # RRLMS UI-Volume Seed

            Run this notebook only after the RRLMS schema already exists.

            - One cell seeds one table or one runtime backfill step.
            - `repo_root` auto-detects from the notebook path when this notebook stays under `.../regreport/databricks/notebooks/`.
            - Use the `repo_root` widget only when you need to override that path manually, for example `{DEFAULT_REPO_ROOT}`.
            - This notebook is operator-only and separate from app startup.
            """
        ),
        _code_cell(
            f"""
            dbutils.widgets.text("repo_root", "")
            dbutils.widgets.text("catalog", "workspace")
            dbutils.widgets.text("schema", "rrlms")
            dbutils.widgets.text("list_count", "100")
            dbutils.widgets.text("detail_count", "100")
            dbutils.widgets.text("workspace_user_email", "")
            dbutils.widgets.text("workspace_user_name", "")
            """
        ),
        _code_cell(
            """
            import os
            import sys
            from pathlib import Path, PurePosixPath
            from pyspark.sql.types import StructType

            def detect_repo_root() -> tuple[str | None, list[str]]:
                checked_candidates = []
                try:
                    notebook_path = (
                        dbutils.notebook.entry_point.getDbutils()
                        .notebook()
                        .getContext()
                        .notebookPath()
                        .get()
                    )
                except Exception:
                    return None, checked_candidates

                if not notebook_path:
                    return None, checked_candidates

                resolved_path = PurePosixPath(str(notebook_path))
                if len(resolved_path.parts) >= 3 and resolved_path.parts[-3:-1] == ("databricks", "notebooks"):
                    workspace_relative_root = str(resolved_path.parents[2])
                else:
                    workspace_relative_root = str(resolved_path.parent)

                raw_candidates = [workspace_relative_root]
                if workspace_relative_root.startswith("/Workspace/"):
                    raw_candidates.append(workspace_relative_root.removeprefix("/Workspace"))
                elif workspace_relative_root.startswith("/"):
                    raw_candidates.append(f"/Workspace{workspace_relative_root}")
                else:
                    raw_candidates.append(f"/Workspace/{workspace_relative_root.lstrip('/')}")

                for candidate in raw_candidates:
                    normalized_candidate = candidate.rstrip("/")
                    if normalized_candidate in checked_candidates:
                        continue
                    checked_candidates.append(normalized_candidate)
                    if (Path(normalized_candidate) / "backend").exists():
                        return normalized_candidate, checked_candidates

                return None, checked_candidates

            configured_repo_root = dbutils.widgets.get("repo_root").strip()
            repo_root = configured_repo_root
            checked_repo_roots = []
            if not repo_root or "<your-email>" in repo_root:
                detected_repo_root, checked_repo_roots = detect_repo_root()
                repo_root = detected_repo_root or repo_root
            if not repo_root or "<your-email>" in repo_root:
                raise ValueError(
                    "repo_root could not be auto-detected. "
                    "Set it to the synced workspace folder, for example __DEFAULT_REPO_ROOT__."
                )
            if not (Path(repo_root) / "backend").exists():
                checked_repo_roots.append(repo_root)
                raise ValueError(
                    "repo_root does not point at the synced RRLMS repo. "
                    f"Checked: {checked_repo_roots}"
                )

            catalog_name = dbutils.widgets.get("catalog").strip() or "workspace"
            schema_name = dbutils.widgets.get("schema").strip() or "rrlms"
            list_count = int(dbutils.widgets.get("list_count").strip() or "100")
            detail_count = int(dbutils.widgets.get("detail_count").strip() or "100")
            workspace_user_email = dbutils.widgets.get("workspace_user_email").strip().lower()
            workspace_user_name = dbutils.widgets.get("workspace_user_name").strip()
            if not workspace_user_name:
                workspace_user_name = workspace_user_email or "UI Volume Notebook"

            if repo_root not in sys.path:
                sys.path.insert(0, repo_root)

            os.environ["RRLMS_DATA_BACKEND"] = "databricks"
            os.environ["RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS"] = "false"
            os.environ["RRLMS_SQL_AUTH_MODE"] = "app"
            os.environ["RRLMS_CATALOG"] = catalog_name
            os.environ["RRLMS_SCHEMA"] = schema_name
            os.environ["RRLMS_ENABLE_DEV_SEED"] = "true"
            os.environ["RRLMS_NOTIFICATION_SINK"] = "disabled"
            os.environ["RRLMS_LOCAL_DEV_USER_EMAIL"] = workspace_user_email or "ui-volume.notebook@rrlms.local"
            os.environ["RRLMS_LOCAL_DEV_USER_NAME"] = workspace_user_name
            os.environ["RRLMS_SLOW_REQUEST_THRESHOLD_MS"] = "600000"
            os.environ["RRLMS_SLOW_SQL_THRESHOLD_MS"] = "600000"
            os.environ["RRLMS_SLOW_SQL_GATEWAY_WAIT_THRESHOLD_MS"] = "600000"

            from backend.app.config import get_settings
            from backend.app.ops.runtime_seed import (
                SEED_TABLE_MAP,
                build_local_dev_backfill_actor,
                ensure_local_dev_access_records,
            )
            from backend.app.ops.runtime_ui_volume_seed import (
                UiVolumeApprovalRuntimeFacade,
                UiVolumeSeedOptions,
                instantiate_submission_runtime,
                seed_deep_approval_actions,
            )
            from backend.app.repositories.base_records import normalize_value
            from backend.app.repositories.rrlms_repository import RrlmsRepository
            from backend.app.services.approval_runtime_backfill import backfill_report_definitions
            from backend.app.services.dev_seed import build_seed_payload
            from backend.app.services.dev_seed_ui_volume_payloads import (
                UI_VOLUME_DEEP_ADHOC_REQUEST_ID,
                UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID,
                UI_VOLUME_DEEP_REPORT_ID,
                UI_VOLUME_DEEP_SUBMISSION_ID,
                build_ui_volume_seed_payload,
            )
            from backend.app.sql import table_names as tables

            def merge_payloads(*payloads):
                merged = {}
                for payload in payloads:
                    for payload_key, records in payload.items():
                        merged.setdefault(payload_key, []).extend(records)
                return merged

            SETTINGS = get_settings()
            REPOSITORY = RrlmsRepository(SETTINGS)
            missing_tables = REPOSITORY.list_missing_tables(tables.ALL_TABLES)
            if missing_tables:
                preview = ", ".join(missing_tables[:5])
                if len(missing_tables) > 5:
                    preview = f"{preview}, ..."
                raise RuntimeError(
                    "UI-volume notebook requires an existing schema. "
                    f"Missing tables: {preview}. Run schema bootstrap first."
                )

            OPTIONS = UiVolumeSeedOptions(list_count=list_count, detail_count=detail_count)
            PAYLOAD = merge_payloads(
                build_seed_payload(SETTINGS),
                build_ui_volume_seed_payload(SETTINGS, OPTIONS),
            )
            ACTOR = build_local_dev_backfill_actor(REPOSITORY)
            APPROVAL_RUNTIME_FACADE = UiVolumeApprovalRuntimeFacade(REPOSITORY)
            ensure_local_dev_access_records(REPOSITORY)

            def _full_table_name(table_name: str) -> str:
                return f"{catalog_name}.{schema_name}.{table_name}"

            def _source_schema(full_table_name: str, columns: list[str]) -> StructType:
                field_lookup = {field.name: field for field in spark.table(full_table_name).schema.fields}
                missing_columns = [column for column in columns if column not in field_lookup]
                if missing_columns:
                    raise RuntimeError(
                        f"{full_table_name} is missing expected columns: {', '.join(missing_columns)}"
                    )
                return StructType([field_lookup[column] for column in columns])

            def seed_payload_table(payload_key: str) -> None:
                table_name = SEED_TABLE_MAP[payload_key]
                full_table_name = _full_table_name(table_name)
                records = PAYLOAD.get(payload_key, [])
                if not records:
                    print(f"{table_name}: no configured UI-volume records; skipped.")
                    return

                before = spark.table(full_table_name).count()
                columns = list(records[0].keys())
                normalized_records = [
                    {column: normalize_value(record.get(column)) for column in columns}
                    for record in records
                ]
                source_df = spark.createDataFrame(
                    normalized_records,
                    schema=_source_schema(full_table_name, columns),
                )
                temp_view = f"rrlms_seed_{payload_key}"
                source_df.createOrReplaceTempView(temp_view)

                insert_columns = ", ".join(f"`{column}`" for column in columns)
                source_columns = ", ".join(f"source.`{column}`" for column in columns)
                spark.sql(
                    f\"\"\"
                    MERGE INTO {full_table_name} AS target
                    USING {temp_view} AS source
                    ON target.id = source.id
                    WHEN NOT MATCHED THEN
                      INSERT ({insert_columns})
                      VALUES ({source_columns})
                    \"\"\"
                )

                after = spark.table(full_table_name).count()
                print(f"{table_name}: source={len(records)} inserted={max(after - before, 0)} total={after}")

            def print_table_count(table_name: str) -> None:
                full_table_name = _full_table_name(table_name)
                total = spark.table(full_table_name).count()
                print(f"{table_name}: total={total}")

            print(f"Workspace target: {catalog_name}.{schema_name}")
            print(f"Repository root: {repo_root}")
            if checked_repo_roots:
                print(f"Detected repo candidates: {checked_repo_roots}")
            print(f"List count: {OPTIONS.list_count}")
            print(f"Detail count: {OPTIONS.detail_count}")
            """
            .replace("__DEFAULT_REPO_ROOT__", DEFAULT_REPO_ROOT)
        ),
    ]

    for payload_key, table_name in SEED_TABLE_MAP.items():
        cells.append(build_table_cell(payload_key, table_name))

    cells.append(
        _code_cell(
            """
            print("Deep anchor records")
            print(f"report: {UI_VOLUME_DEEP_REPORT_ID}")
            print(f"submission: {UI_VOLUME_DEEP_SUBMISSION_ID}")
            print(f"adhoc request: {UI_VOLUME_DEEP_ADHOC_REQUEST_ID}")
            print(f"report change request: {UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID}")
            """
        )
    )

    return {
        "cells": cells,
        "metadata": {
            "kernelspec": {
                "display_name": "Python 3",
                "language": "python",
                "name": "python3",
            },
            "language_info": {
                "name": "python",
            },
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


def build_table_cell(payload_key: str, table_name: str) -> dict[str, Any]:
    if payload_key == "submission_approval_groups":
        body = f"""
        # {table_name}
        backfill_report_definitions(APPROVAL_RUNTIME_FACADE, ACTOR, apply=True)
        APPROVAL_RUNTIME_FACADE.approval_runtime.ensure_default_policy(ACTOR)
        instantiate_submission_runtime(APPROVAL_RUNTIME_FACADE, ACTOR)
        print_table_count(tables.SUBMISSION_APPROVAL_GROUPS)
        """
    elif payload_key == "submission_approval_assignments":
        body = f"""
        # {table_name}
        instantiate_submission_runtime(APPROVAL_RUNTIME_FACADE, ACTOR)
        print_table_count(tables.SUBMISSION_APPROVAL_ASSIGNMENTS)
        """
    elif payload_key == "submission_approval_actions":
        body = f"""
        # {table_name}
        instantiate_submission_runtime(APPROVAL_RUNTIME_FACADE, ACTOR)
        seed_deep_approval_actions(REPOSITORY, ACTOR, OPTIONS.detail_count)
        print_table_count(tables.SUBMISSION_APPROVAL_ACTIONS)
        """
    else:
        body = f"""
        # {table_name}
        seed_payload_table("{payload_key}")
        """
    return _code_cell(dedent(body))


def main() -> int:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(
        json.dumps(build_notebook_payload(), indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"Generated {OUTPUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
