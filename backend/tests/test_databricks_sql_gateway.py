from __future__ import annotations

from dataclasses import dataclass
from unittest import TestCase

from backend.app.lib.databricks_sql_gateway import (
    DatabricksSqlConnectionSpec,
    DatabricksSqlGateway,
)


@dataclass
class _FakeConnection:
    identifier: str
    closed: bool = False

    def close(self) -> None:
        self.closed = True


class DatabricksSqlGatewayTests(TestCase):
    def test_reuses_connection_for_same_auth_key_within_ttl(self) -> None:
        created_connections: list[_FakeConnection] = []
        clock = [100.0]

        def factory(spec: DatabricksSqlConnectionSpec) -> _FakeConnection:
            connection = _FakeConnection(f"conn-{len(created_connections) + 1}")
            created_connections.append(connection)
            return connection

        gateway = DatabricksSqlGateway(
            idle_ttl_seconds=60,
            max_idle_per_key=1,
            connection_factory=factory,
            clock=lambda: clock[0],
        )
        spec = DatabricksSqlConnectionSpec(
            host="https://workspace.example.databricks.com",
            http_path="/sql/1.0/warehouses/warehouse-123",
            access_token="token-a",
        )

        with gateway.connection(spec) as first_connection:
            self.assertEqual(first_connection.identifier, "conn-1")

        clock[0] += 5

        with gateway.connection(spec) as second_connection:
            self.assertIs(second_connection, first_connection)

        self.assertEqual(len(created_connections), 1)

    def test_expires_idle_connection_after_ttl(self) -> None:
        created_connections: list[_FakeConnection] = []
        clock = [50.0]

        def factory(spec: DatabricksSqlConnectionSpec) -> _FakeConnection:
            connection = _FakeConnection(f"conn-{len(created_connections) + 1}")
            created_connections.append(connection)
            return connection

        gateway = DatabricksSqlGateway(
            idle_ttl_seconds=10,
            max_idle_per_key=1,
            connection_factory=factory,
            clock=lambda: clock[0],
        )
        spec = DatabricksSqlConnectionSpec(
            host="https://workspace.example.databricks.com",
            http_path="/sql/1.0/warehouses/warehouse-123",
            access_token="token-a",
        )

        with gateway.connection(spec) as first_connection:
            self.assertEqual(first_connection.identifier, "conn-1")

        clock[0] += 11

        with gateway.connection(spec) as second_connection:
            self.assertEqual(second_connection.identifier, "conn-2")

        self.assertTrue(created_connections[0].closed)
        self.assertEqual(len(created_connections), 2)

    def test_separates_connections_by_auth_key(self) -> None:
        created_connections: list[_FakeConnection] = []

        def factory(spec: DatabricksSqlConnectionSpec) -> _FakeConnection:
            connection = _FakeConnection(f"conn-{len(created_connections) + 1}")
            created_connections.append(connection)
            return connection

        gateway = DatabricksSqlGateway(
            idle_ttl_seconds=60,
            max_idle_per_key=1,
            connection_factory=factory,
        )
        user_one = DatabricksSqlConnectionSpec(
            host="https://workspace.example.databricks.com",
            http_path="/sql/1.0/warehouses/warehouse-123",
            access_token="token-a",
        )
        user_two = DatabricksSqlConnectionSpec(
            host="https://workspace.example.databricks.com",
            http_path="/sql/1.0/warehouses/warehouse-123",
            access_token="token-b",
        )

        with gateway.connection(user_one) as connection_one:
            self.assertEqual(connection_one.identifier, "conn-1")

        with gateway.connection(user_two) as connection_two:
            self.assertEqual(connection_two.identifier, "conn-2")

        self.assertNotEqual(connection_one.identifier, connection_two.identifier)
        self.assertEqual(len(created_connections), 2)

    def test_discards_connection_after_failed_use(self) -> None:
        created_connections: list[_FakeConnection] = []

        def factory(spec: DatabricksSqlConnectionSpec) -> _FakeConnection:
            connection = _FakeConnection(f"conn-{len(created_connections) + 1}")
            created_connections.append(connection)
            return connection

        gateway = DatabricksSqlGateway(
            idle_ttl_seconds=60,
            max_idle_per_key=1,
            connection_factory=factory,
        )
        spec = DatabricksSqlConnectionSpec(
            host="https://workspace.example.databricks.com",
            http_path="/sql/1.0/warehouses/warehouse-123",
            access_token="token-a",
        )

        with self.assertRaisesRegex(RuntimeError, "boom"):
            with gateway.connection(spec):
                raise RuntimeError("boom")

        with gateway.connection(spec) as replacement_connection:
            self.assertEqual(replacement_connection.identifier, "conn-2")

        self.assertTrue(created_connections[0].closed)
        self.assertEqual(len(created_connections), 2)
