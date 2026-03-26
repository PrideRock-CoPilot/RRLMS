# Breadcrumbs: backend > tests > test config cache
"""Tests for ConfigDataCache: TTL-based in-process config data cache."""
from __future__ import annotations

from unittest import TestCase
from unittest.mock import MagicMock

from backend.app.lib.config_cache import ConfigDataCache


class ConfigDataCacheGetOrLoadTests(TestCase):
    """Verify get_or_load caching behavior."""

    def test_first_call_invokes_loader(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        loader = MagicMock(return_value={"key": "value"})

        result = cache.get_or_load("config", loader)

        self.assertEqual(result, {"key": "value"})
        loader.assert_called_once()

    def test_second_call_returns_cached_value_without_loader(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        loader = MagicMock(return_value=[1, 2, 3])

        first = cache.get_or_load("items", loader)
        second = cache.get_or_load("items", loader)

        self.assertEqual(first, second)
        loader.assert_called_once()

    def test_different_keys_use_separate_entries(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        loader_a = MagicMock(return_value="A")
        loader_b = MagicMock(return_value="B")

        result_a = cache.get_or_load("key_a", loader_a)
        result_b = cache.get_or_load("key_b", loader_b)

        self.assertEqual(result_a, "A")
        self.assertEqual(result_b, "B")
        loader_a.assert_called_once()
        loader_b.assert_called_once()

    def test_size_reflects_cached_entries(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        self.assertEqual(cache.size, 0)

        cache.get_or_load("a", lambda: 1)
        self.assertEqual(cache.size, 1)

        cache.get_or_load("b", lambda: 2)
        self.assertEqual(cache.size, 2)


class ConfigDataCacheInvalidateTests(TestCase):
    """Verify invalidation behavior."""

    def test_invalidate_single_key_forces_reload(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        call_count = 0

        def loader():
            nonlocal call_count
            call_count += 1
            return f"v{call_count}"

        first = cache.get_or_load("cfg", loader)
        self.assertEqual(first, "v1")

        cache.invalidate("cfg")

        second = cache.get_or_load("cfg", loader)
        self.assertEqual(second, "v2")
        self.assertEqual(call_count, 2)

    def test_invalidate_all_clears_every_entry(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        cache.get_or_load("a", lambda: 1)
        cache.get_or_load("b", lambda: 2)
        self.assertEqual(cache.size, 2)

        cache.invalidate()

        self.assertEqual(cache.size, 0)

    def test_invalidate_nonexistent_key_is_safe(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        cache.invalidate("does_not_exist")  # should not raise


class ConfigDataCacheTTLTests(TestCase):
    """Verify TTL expiration behavior."""

    def test_zero_ttl_always_calls_loader(self) -> None:
        cache = ConfigDataCache(ttl_seconds=0)
        loader = MagicMock(return_value="fresh")

        cache.get_or_load("k", loader)
        cache.get_or_load("k", loader)
        cache.get_or_load("k", loader)

        self.assertEqual(loader.call_count, 3)

    def test_negative_ttl_treated_as_zero(self) -> None:
        cache = ConfigDataCache(ttl_seconds=-10)
        loader = MagicMock(return_value="fresh")

        cache.get_or_load("k", loader)
        cache.get_or_load("k", loader)

        self.assertEqual(loader.call_count, 2)

    def test_expired_entry_triggers_reload(self) -> None:
        """Simulate expiration by directly manipulating the internal entries."""
        cache = ConfigDataCache(ttl_seconds=60)
        call_count = 0

        def loader():
            nonlocal call_count
            call_count += 1
            return f"v{call_count}"

        cache.get_or_load("k", loader)
        self.assertEqual(call_count, 1)

        # Manually expire the entry by setting expiry to the past.
        with cache._lock:
            cache._entries["k"] = (0.0, "stale")

        result = cache.get_or_load("k", loader)
        self.assertEqual(result, "v2")
        self.assertEqual(call_count, 2)


class ConfigDataCacheReturnTypeTests(TestCase):
    """Verify the cache works with various data types."""

    def test_caches_list(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        result = cache.get_or_load("list", lambda: [1, 2, 3])
        self.assertEqual(result, [1, 2, 3])

    def test_caches_dict(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        result = cache.get_or_load("dict", lambda: {"a": 1})
        self.assertEqual(result, {"a": 1})

    def test_caches_none(self) -> None:
        cache = ConfigDataCache(ttl_seconds=60)
        loader = MagicMock(return_value=None)

        first = cache.get_or_load("empty", loader)
        second = cache.get_or_load("empty", loader)

        self.assertIsNone(first)
        self.assertIsNone(second)
        loader.assert_called_once()
