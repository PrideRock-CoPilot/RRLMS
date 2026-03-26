/**
 * testing/security/suites/_shared.mjs
 * Shared helpers used by all security test suites.
 */

export const DEFAULT_TIMEOUT = 12000;

/**
 * Fetch with a hard timeout. Returns { res, body, elapsed, error }.
 */
export async function safeFetch(url, options = {}, timeoutMs = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    let body = null;
    try {
      const text = await res.text();
      try { body = JSON.parse(text); } catch { body = text; }
    } catch { /* ignore body read error */ }
    return { res, body, elapsed: Date.now() - start, error: null };
  } catch (err) {
    return { res: null, body: null, elapsed: Date.now() - start, error: err };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Check that a response status is within an expected set.
 */
export function expectStatus(res, ...expected) {
  if (!res) return false;
  return expected.includes(res.status);
}

/**
 * Check that body text does NOT contain any of the given strings.
 */
export function bodyHasNone(body, ...patterns) {
  const text = typeof body === 'string' ? body : JSON.stringify(body ?? '');
  return !patterns.some(p => text.toLowerCase().includes(p.toLowerCase()));
}

/**
 * Check that a response header is present and optionally matches a value/regex.
 */
export function hasHeader(res, name, matchValue = null) {
  if (!res) return false;
  const val = res.headers.get(name);
  if (!val) return false;
  if (matchValue === null) return true;
  if (matchValue instanceof RegExp) return matchValue.test(val);
  return val.toLowerCase().includes(matchValue.toLowerCase());
}

/**
 * Returns a test result object.
 */
export function pass(message, evidence = null) {
  return { pass: true, warning: false, message, evidence };
}

export function warn(message, evidence = null, remediation = null) {
  return { pass: true, warning: true, message, evidence, remediation };
}

export function fail(message, evidence = null, remediation = null) {
  return { pass: false, warning: false, message, evidence, remediation };
}

export function skip(message) {
  return { pass: true, warning: false, skipped: true, message };
}
