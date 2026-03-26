import { describe, expect, it } from 'vitest';
import {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asSlaStatus,
  asString,
  asStringArray,
} from '@/app/lib/rrlms-models/valueCoercion';

describe('asRecord', () => {
  it('returns a plain object unchanged', () => {
    const obj = { a: 1 };
    expect(asRecord(obj)).toBe(obj);
  });

  it('returns undefined for null', () => {
    expect(asRecord(null)).toBeUndefined();
  });

  it('returns undefined for arrays', () => {
    expect(asRecord([1, 2])).toBeUndefined();
  });

  it('returns undefined for primitives', () => {
    expect(asRecord('str')).toBeUndefined();
    expect(asRecord(42)).toBeUndefined();
    expect(asRecord(undefined)).toBeUndefined();
  });
});

describe('asRecordArray', () => {
  it('filters non-object items from an array', () => {
    const input = [{ a: 1 }, 'nope', null, { b: 2 }, [1]];
    const result = asRecordArray(input);
    expect(result).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('returns empty array for non-array input', () => {
    expect(asRecordArray('hello')).toEqual([]);
    expect(asRecordArray(null)).toEqual([]);
    expect(asRecordArray(undefined)).toEqual([]);
  });
});

describe('asString', () => {
  it('returns string values unchanged', () => {
    expect(asString('hello')).toBe('hello');
  });

  it('converts numbers to string', () => {
    expect(asString(42)).toBe('42');
  });

  it('converts booleans to string', () => {
    expect(asString(true)).toBe('true');
    expect(asString(false)).toBe('false');
  });

  it('returns fallback for null / undefined / objects', () => {
    expect(asString(null)).toBe('');
    expect(asString(undefined)).toBe('');
    expect(asString({})).toBe('');
    expect(asString(null, 'N/A')).toBe('N/A');
  });
});

describe('asNullableString', () => {
  it('returns the string when non-empty', () => {
    expect(asNullableString('abc')).toBe('abc');
  });

  it('returns null for empty or non-string', () => {
    expect(asNullableString('')).toBeNull();
    expect(asNullableString(null)).toBeNull();
    expect(asNullableString(undefined)).toBeNull();
  });
});

describe('asBoolean', () => {
  it('returns true for true, 1, and "1"', () => {
    expect(asBoolean(true)).toBe(true);
    expect(asBoolean(1)).toBe(true);
    expect(asBoolean('1')).toBe(true);
  });

  it('returns false for everything else', () => {
    expect(asBoolean(false)).toBe(false);
    expect(asBoolean(0)).toBe(false);
    expect(asBoolean('')).toBe(false);
    expect(asBoolean('true')).toBe(false);
    expect(asBoolean(null)).toBe(false);
  });
});

describe('asNumber', () => {
  it('returns finite numbers unchanged', () => {
    expect(asNumber(42)).toBe(42);
    expect(asNumber(0)).toBe(0);
    expect(asNumber(-3.14)).toBe(-3.14);
  });

  it('parses numeric strings', () => {
    expect(asNumber('99')).toBe(99);
    expect(asNumber('3.5')).toBe(3.5);
  });

  it('returns fallback for non-numeric values', () => {
    expect(asNumber('abc')).toBe(0);
    expect(asNumber(null)).toBe(0);
    expect(asNumber(undefined, 10)).toBe(10);
    expect(asNumber(NaN)).toBe(0);
    expect(asNumber(Infinity)).toBe(0);
  });
});

describe('asNullableNumber', () => {
  it('returns number for valid input', () => {
    expect(asNullableNumber(42)).toBe(42);
    expect(asNullableNumber('7')).toBe(7);
  });

  it('returns null for empty / null / undefined', () => {
    expect(asNullableNumber(null)).toBeNull();
    expect(asNullableNumber(undefined)).toBeNull();
    expect(asNullableNumber('')).toBeNull();
  });

  it('returns null for non-numeric strings', () => {
    expect(asNullableNumber('nope')).toBeNull();
  });
});

describe('asStringArray', () => {
  it('filters and trims string items', () => {
    expect(asStringArray(['a', ' b ', '', 'c'])).toEqual(['a', 'b', 'c']);
  });

  it('returns empty array for non-array input', () => {
    expect(asStringArray(null)).toEqual([]);
    expect(asStringArray(42)).toEqual([]);
  });
});

describe('asSlaStatus', () => {
  it('accepts valid SLA status values (case-insensitive)', () => {
    expect(asSlaStatus('NORMAL')).toBe('NORMAL');
    expect(asSlaStatus('at_risk')).toBe('AT_RISK');
    expect(asSlaStatus('overdue')).toBe('OVERDUE');
    expect(asSlaStatus('Completed')).toBe('COMPLETED');
    expect(asSlaStatus('rejected')).toBe('REJECTED');
  });

  it('returns fallback for unrecognized values', () => {
    expect(asSlaStatus('UNKNOWN')).toBe('NORMAL');
    expect(asSlaStatus('UNKNOWN', 'AT_RISK')).toBe('AT_RISK');
    expect(asSlaStatus(null)).toBe('NORMAL');
    expect(asSlaStatus(undefined)).toBe('NORMAL');
  });
});
